
import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';

import { validateTradePrices } from '../common/market-specs.js';
import { InstrumentsService } from '../instruments/instruments.service.js';
import { simulationSpec, aligned } from '../instruments/simulation-spec.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { RiskService } from '../risk/risk.service.js';
import { CreateSignalDto } from './dto/create-signal.dto.js';

@Injectable()
export class SignalsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly riskService: RiskService,
    private readonly instruments: InstrumentsService,
  ) {}

  async create(dto: CreateSignalDto) {
    const account = await this.prisma.db.orm.public.TradingAccount
      .where({ id: dto.accountId })
      .first();

    if (!account) throw new NotFoundException('Account not found');

    if (account.status !== 'ACTIVE') {
      throw new BadRequestException('Account is not active');
    }

    const market = dto.marketId ? await this.instruments.findOne(dto.marketId) : null;
    const spec = simulationSpec(dto.symbol, market);
    if (dto.entryPrice == null || dto.stopLoss == null)
      throw new BadRequestException('Entry and stop loss are required');
    validateTradePrices(dto.direction, dto.entryPrice, dto.stopLoss, dto.takeProfit ?? null);
    if (![dto.entryPrice, dto.stopLoss, ...(dto.takeProfit == null ? [] : [dto.takeProfit])].every(p => aligned(p, spec.tickSize)))
      throw new BadRequestException('Invalid tick price');

    return this.prisma.db.orm.public.Signal.create({
      accountId: dto.accountId,
      symbol: market?.symbol ?? dto.symbol.toUpperCase(),
      marketId: market?.marketId ?? null,
      direction: dto.direction,
      setup: dto.setup,
      entryPrice: dto.entryPrice ?? null,
      stopLoss: dto.stopLoss ?? null,
      takeProfit: dto.takeProfit ?? null,
      status: 'PENDING',
      rejectionReason: null,
    });
  }

  async findAll() {
    return this.prisma.db.orm.public.Signal.where({}).all();
  }

  async approve(id: number) {
    const signal = await this.prisma.db.orm.public.Signal
      .where({ id })
      .first();

    if (!signal) throw new NotFoundException('Signal not found');

    if (signal.status !== 'PENDING') {
      throw new BadRequestException('Only pending signals can be approved');
    }

    if (!signal.accountId) {
      throw new BadRequestException('Signal has no trading account');
    }

    const result = await this.riskService.checkAccount(signal.accountId);

    if (!result.approved) {
      return this.prisma.db.orm.public.Signal
        .where({ id })
        .update({
          status: 'REJECTED',
          rejectionReason: result.reason,
        });
    }

    return this.prisma.db.orm.public.Signal
      .where({ id })
      .update({
        status: 'APPROVED',
        rejectionReason: null,
      });
  }

  async reject(id: number, reason: string) {
    const signal = await this.prisma.db.orm.public.Signal
      .where({ id })
      .first();

    if (!signal) throw new NotFoundException('Signal not found');

    if (signal.status !== 'PENDING') {
      throw new BadRequestException('Only pending signals can be rejected');
    }

    return this.prisma.db.orm.public.Signal
      .where({ id })
      .update({
        status: 'REJECTED',
        rejectionReason: reason,
      });
  }
}