import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { OpenTradeDto } from './dto/open-trade.dto.js';
import { CloseTradeDto } from './dto/close-trade.dto.js';
import { getMarketSpec, validateTradePrices, calculatePnl } from '../common/market-specs.js';
import { InstrumentsService } from '../instruments/instruments.service.js';
import { simulationSpec, aligned, validateSize } from '../instruments/simulation-spec.js';
import { simulationFloor } from '../risk/account-floor.js';
import { getTradingDate } from '../common/trading-date.js';

@Injectable()
export class TradesService {
  constructor(private readonly prisma: PrismaService, private readonly instruments: InstrumentsService) {}

  async findAll() { return this.prisma.db.orm.public.Trade.where({}).all(); }
  async findByAccount(accountId: number) {
    return this.prisma.db.orm.public.Trade.where({ accountId }).all();
  }

  async openFromSignal(dto: OpenTradeDto) {
    const initial = await this.prisma.db.orm.public.Signal.where({id:dto.signalId}).first();
    if (!initial) throw new NotFoundException('Signal not found');
    const market = initial.marketId ? await this.instruments.findOne(initial.marketId) : null;
    const result = await this.prisma.db.transaction(async tx => {
      const orm = tx.orm.public;
      const signal = await orm.Signal.where({ id: dto.signalId }).first();
      if (!signal) throw new NotFoundException('Signal not found');
      if (signal.status !== 'APPROVED' || signal.accountId == null || signal.entryPrice == null || signal.stopLoss == null)
        throw new BadRequestException('Signal is not executable');
      const account = await orm.TradingAccount.where({ id: signal.accountId }).first();
      if (!account || account.status !== 'ACTIVE') throw new BadRequestException('Account is not active');
      if (signal.marketId !== initial.marketId) throw new BadRequestException('Signal market changed');
      const spec = simulationSpec(signal.symbol, market);
      validateSize(dto.quantity,signal.entryPrice,spec);
      validateTradePrices(signal.direction, signal.entryPrice, signal.stopLoss, signal.takeProfit);
      if (![signal.entryPrice, signal.stopLoss, ...(signal.takeProfit == null ? [] : [signal.takeProfit])].every(p => aligned(p, spec.tickSize)))
        throw new BadRequestException('Invalid tick price');
      const risk = await orm.RiskState.where({ accountId: signal.accountId, tradingDate: getTradingDate() }).first();
      if (!risk) throw new BadRequestException('Risk state not initialized');
      const history = await orm.RiskState.where({ accountId: signal.accountId }).all();
      const floor = risk.accountEquityFloor ?? simulationFloor(history, risk.startingBalance, risk.maxDrawdown);
      const remaining = Math.min(risk.dailyLossLimit + risk.dailyPnL, risk.currentBalance - floor);
      if (risk.isLocked || remaining <= 0) {
        await orm.RiskState.where({ id: risk.id }).update({ isLocked: true });
        return { blocked: true as const };
      }
      const open = await orm.Trade.where({ accountId: signal.accountId, status: 'OPEN' }).all();
      let exposure = 0;
      for (const t of open) {
        if (t.stopLoss == null) throw new BadRequestException('Existing trade lacks stop loss');
        exposure += Math.abs(t.entryPrice - t.stopLoss) * t.quantity * t.pointValue;
      }
      const proposed = Math.abs(signal.entryPrice - signal.stopLoss) * dto.quantity * spec.pointValue;
      if (exposure + proposed >= remaining) throw new BadRequestException('Insufficient risk allowance');
      const trade = await orm.Trade.create({
        accountId: signal.accountId, signalId: signal.id, symbol: signal.symbol,
        direction: signal.direction, entryPrice: signal.entryPrice, quantity: dto.quantity,
        marketId: spec.marketId, executionMode: 'SIMULATION', contractSize: spec.pointValue, tickSize: spec.tickSize, sizeStep: spec.sizeStep,
        pointValue: spec.pointValue, stopLoss: signal.stopLoss, takeProfit: signal.takeProfit, status: 'OPEN',
      });
      await orm.Signal.where({ id: signal.id }).update({ status: 'EXECUTED' });
      return { blocked: false as const, trade };
    }, { isolationLevel: 'Serializable' });
    if (result.blocked) throw new BadRequestException('Risk limit breached');
    return result.trade;
  }

  async close(id: number, dto: CloseTradeDto) {
    return this.prisma.db.transaction(async tx => {
      const orm = tx.orm.public;
      const trade = await orm.Trade.where({ id }).first();
      if (!trade) throw new NotFoundException('Trade not found');
      if (trade.status !== 'OPEN') throw new BadRequestException('Trade is already closed');
      if (trade.executionMode !== 'SIMULATION') throw new BadRequestException('Only simulated trades can be closed here');
      const tick = trade.tickSize ?? (trade.marketId ? null : getMarketSpec(trade.symbol).tickSize);
      if (tick == null || !aligned(dto.exitPrice, tick))
        throw new BadRequestException('Invalid exit price');
      const risk = await orm.RiskState.where({ accountId: trade.accountId, tradingDate: getTradingDate() }).first();
      if (!risk) throw new BadRequestException('Risk state not initialized');
      const history = await orm.RiskState.where({ accountId: trade.accountId }).all();
      const floor = risk.accountEquityFloor ?? simulationFloor(history, risk.startingBalance, risk.maxDrawdown);
      const pnl = calculatePnl(trade.direction, trade.entryPrice, dto.exitPrice, trade.quantity, trade.pointValue);
      const dailyPnL = risk.dailyPnL + pnl;
      const currentBalance = risk.currentBalance + pnl;
      const closed = await orm.Trade.where({ id }).update({ exitPrice: dto.exitPrice, pnl, status: 'CLOSED', exitTime: new Date() });
      await orm.RiskState.where({ id: risk.id }).update({
        dailyPnL, currentBalance, accountEquityFloor: floor,
        isLocked: risk.isLocked || dailyPnL <= -risk.dailyLossLimit || currentBalance <= floor,
      });
      return closed;
    }, { isolationLevel: 'Serializable' });
  }
}
