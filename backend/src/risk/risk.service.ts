
import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service.js';
import { InitializeRiskDto } from './dto/initialize-risk.dto.js';

@Injectable()
export class RiskService {
  constructor(private readonly prisma: PrismaService) {}

  private today() {
    const now = new Date();

    return new Date(Date.UTC(
      now.getUTCFullYear(),
      now.getUTCMonth(),
      now.getUTCDate(),
    ));
  }

  async initialize(dto: InitializeRiskDto) {
    const account = await this.prisma.db.orm.public.TradingAccount
      .where({ id: dto.accountId })
      .first();

    if (!account) throw new NotFoundException('Account not found');

    const tradingDate = this.today();

    const existing = await this.prisma.db.orm.public.RiskState
      .where({ accountId: dto.accountId })
      .all();

    if (existing.some(
      (state) => state.tradingDate.getTime() === tradingDate.getTime(),
    )) {
      throw new ConflictException('Risk state already initialized today');
    }

    return this.prisma.db.orm.public.RiskState.create({
      accountId: dto.accountId,
      tradingDate,
      startingBalance: dto.startingBalance,
      currentBalance: dto.startingBalance,
      dailyPnL: 0,
      dailyLossLimit: dto.dailyLossLimit,
      maxDrawdown: dto.maxDrawdown,
      isLocked: false,
    });
  }

  async getToday(accountId: number) {
    const states = await this.prisma.db.orm.public.RiskState
      .where({ accountId })
      .all();

    const date = this.today();

    const state = states.find(
      (item) => item.tradingDate.getTime() === date.getTime(),
    );

    if (!state) {
      throw new NotFoundException('Risk state not initialized for today');
    }

    return state;
  }

  async checkAccount(accountId: number) {
    const state = await this.getToday(accountId);

    let reason: string | null = null;

    if (state.isLocked) {
      reason = 'Account is locked';
    } else if (state.dailyPnL <= -state.dailyLossLimit) {
      reason = 'Daily loss limit breached';
    } else if (
      state.currentBalance <= state.startingBalance - state.maxDrawdown
    ) {
      reason = 'Maximum drawdown breached';
    }

    if (reason && !state.isLocked) {
      await this.prisma.db.orm.public.RiskState
        .where({ id: state.id })
        .update({ isLocked: true });
    }

    return {
      approved: reason === null,
      reason,
      state,
    };
  }

  async applyRealizedPnl(accountId: number, pnl: number) {
    const state = await this.getToday(accountId);

    const dailyPnL = state.dailyPnL + pnl;
    const currentBalance = state.currentBalance + pnl;

    const breached =
      dailyPnL <= -state.dailyLossLimit ||
      currentBalance <= state.startingBalance - state.maxDrawdown;

    return this.prisma.db.orm.public.RiskState
      .where({ id: state.id })
      .update({
        dailyPnL,
        currentBalance,
        isLocked: state.isLocked || breached,
      });
  }
}