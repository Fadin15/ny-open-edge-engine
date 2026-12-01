import { BadRequestException } from '@nestjs/common';
import type { Instrument } from './instrument.mapper.js';

export interface PositionInput {
  direction: 'LONG' | 'SHORT';
  entryPrice: number;
  stopLoss: number;
  riskBudget: number;
  leverage: number;
  availableMargin: number;
  takeProfit?: number;
}
function positive(n: number) { return Number.isFinite(n) && n > 0; }
function aligned(n: number, step: number) {
  const units = n / step;
  return Number.isSafeInteger(Math.round(units)) &&
    Math.abs(units - Math.round(units)) <= Math.min(1e-3, Number.EPSILON * Math.max(1, Math.abs(units)) * 4);
}
export function estimateLinearPosition(m: Instrument, p: PositionInput) {
  if (![p.entryPrice,p.stopLoss,p.riskBudget,p.leverage,p.availableMargin,m.contractSize,m.tickSize,m.sizeStep,m.minSize,m.maxLeverage].every(positive)
      || !Number.isFinite(m.minNotional) || m.minNotional < 0 || !Number.isInteger(m.sizeDecimals) || m.sizeDecimals < 0 || m.sizeDecimals > 12)
    throw new BadRequestException('Invalid calculation inputs');
  if (p.leverage < 1 || p.leverage > m.maxLeverage) throw new BadRequestException('Invalid leverage');
  if (p.direction !== 'LONG' && p.direction !== 'SHORT') throw new BadRequestException('Invalid direction');
  const sign = p.direction === 'LONG' ? 1 : -1;
  if ((p.entryPrice-p.stopLoss)*sign <= 0 || (p.takeProfit !== undefined && (!positive(p.takeProfit) || (p.takeProfit-p.entryPrice)*sign <= 0)))
    throw new BadRequestException('Invalid stop or target');
  if (![p.entryPrice,p.stopLoss,...(p.takeProfit === undefined ? [] : [p.takeProfit])].every(n=>aligned(n,m.tickSize)))
    throw new BadRequestException('Price is not tick aligned');
  const riskPerUnit = Math.abs(p.entryPrice-p.stopLoss)*m.contractSize;
  const notionalPerUnit = p.entryPrice*m.contractSize;
  const raw = Math.min(p.riskBudget/riskPerUnit,p.availableMargin*p.leverage/notionalPerUnit);
  let steps = Math.floor(raw/m.sizeStep);
  if (!Number.isSafeInteger(steps) || steps <= 0) throw new BadRequestException('Quantity outside supported range');
  let quantity = Number((steps*m.sizeStep).toFixed(m.sizeDecimals));
  if (quantity*riskPerUnit > p.riskBudget || quantity*notionalPerUnit/p.leverage > p.availableMargin) {
    quantity = Number((--steps*m.sizeStep).toFixed(m.sizeDecimals));
  }
  const notional = quantity*notionalPerUnit;
  const estimatedMargin = notional/p.leverage;
  const estimatedRisk = quantity*riskPerUnit;
  if (![quantity,notional,estimatedMargin,estimatedRisk].every(positive) || quantity < m.minSize || notional < m.minNotional || !aligned(quantity,m.sizeStep) || estimatedRisk > p.riskBudget || estimatedMargin > p.availableMargin)
    throw new BadRequestException('Position cannot satisfy market and budget limits');
  const estimatedTargetPnl = p.takeProfit === undefined ? null : (p.takeProfit-p.entryPrice)*sign*quantity*m.contractSize;
  if (estimatedTargetPnl !== null && !positive(estimatedTargetPnl)) throw new BadRequestException('Invalid target estimate');
  return {marketId:m.marketId, calculationModel:'UNVERIFIED_LINEAR_ESTIMATE', quantity,notional,estimatedMargin,estimatedRisk,estimatedTargetPnl, leverage:p.leverage, executable:false};
}
