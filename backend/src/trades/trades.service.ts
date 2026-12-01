
import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service.js';
import { RiskService } from '../risk/risk.service.js';
import { OpenTradeDto } from './dto/open-trade.dto.js';
import { CloseTradeDto } from './dto/close-trade.dto.js';

@Injectable()
export class TradesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly riskService: RiskService,
  ) {}

  async findAll() {
    return this.prisma.db.orm.public.Trade.where({}).all();
  }

  async findByAccount(accountId: number) {
    return this.prisma.db.orm.public.Trade
      .where({ accountId })
      .all();
  }

  async openFromSignal(dto: OpenTradeDto) {
    const signal = await this.prisma.db.orm.public.Signal
      .where({ id: dto.signalId })
      .first();

    if (!signal) throw new NotFoundException('Signal not found');

    if (signal.status !== 'APPROVED') {
      throw new BadRequestException('Signal is not approved');
    }

    if (!signal.accountId || signal.entryPrice === null) {
      throw new BadRequestException('Signal is missing account or entry price');
    }

    const risk = await this.riskService.checkAccount(signal.accountId);

    if (!risk.approved) {
      throw new BadRequestException(risk.reason);
    }

    const trade = await this.prisma.db.orm.public.Trade.create({
      accountId: signal.accountId,
      symbol: signal.symbol,
      direction: signal.direction,
      entryPrice: signal.entryPrice,
      quantity: dto.quantity,
      stopLoss: signal.stopLoss,
      takeProfit: signal.takeProfit,
      status: 'OPEN',
    });

    await this.prisma.db.orm.public.Signal
      .where({ id: signal.id })
      .update({ status: 'EXECUTED' });

    return trade;
  }

  async close(id: number, dto: CloseTradeDto) {
    const trade = await this.prisma.db.orm.public.Trade
      .where({ id })
      .first();

    if (!trade) throw new NotFoundException('Trade not found');

    if (trade.status !== 'OPEN') {
      throw new BadRequestException('Trade is already closed');
    }

    const isLong = trade.direction === 'LONG';

    const pnl = (
      dto.exitPrice - trade.entryPrice
    ) * trade.quantity * (isLong ? 1 : -1);

    const closed = await this.prisma.db.orm.public.Trade
      .where({ id })
      .update({
        exitPrice: dto.exitPrice,
        pnl,
        status: 'CLOSED',
        exitTime: new Date(),
      });

    await this.riskService.applyRealizedPnl(trade.accountId, pnl);

    return closed;
  }
}