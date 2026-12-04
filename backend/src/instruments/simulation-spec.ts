import { BadRequestException } from '@nestjs/common';
import { getMarketSpec } from '../common/market-specs.js';
import type { Instrument } from './instrument.mapper.js';
export function simulationSpec(symbol: string, market: Instrument | null) {
  if (!market) { const s=getMarketSpec(symbol); return {pointValue:s.pointValue,tickSize:s.tickSize,sizeStep:1,minSize:1,minNotional:0,marketId:null}; }
  if (market.symbol !== symbol) throw new BadRequestException('Market symbol mismatch');
  return {pointValue:market.contractSize,tickSize:market.tickSize,sizeStep:market.sizeStep,minSize:market.minSize,minNotional:market.minNotional,marketId:market.marketId};
}
export function aligned(value:number,step:number) {
  const units=value/step;
  return Number.isFinite(value)&&value>0&&Number.isFinite(step)&&step>0&&Number.isSafeInteger(Math.round(units))&&Math.abs(units-Math.round(units))<=Math.min(0.001,Number.EPSILON*Math.max(1,Math.abs(units))*4);
}
export function validateSize(quantity:number,entry:number,spec:ReturnType<typeof simulationSpec>) {
  const notional=quantity*entry*spec.pointValue;
  if (!aligned(quantity,spec.sizeStep)||quantity<spec.minSize||!Number.isFinite(notional)||notional<spec.minNotional) throw new BadRequestException('Invalid quantity or minimum notional');
}
