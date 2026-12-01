import { BadRequestException } from '@nestjs/common';

export const MARKET_SPECS = {
  NQ: { pointValue: 20, tickSize: 0.25 },
  MNQ: { pointValue: 2, tickSize: 0.25 },
} as const;

export function getMarketSpec(symbol: string) {
  const key = symbol.toUpperCase();
  if (!Object.prototype.hasOwnProperty.call(MARKET_SPECS, key))
    throw new BadRequestException('Unsupported instrument');
  return MARKET_SPECS[key as keyof typeof MARKET_SPECS];
}

export function isValidTick(price: number, tickSize: number) {
  return Number.isFinite(price) && price > 0 &&
    Math.abs(price / tickSize - Math.round(price / tickSize)) < 1e-8;
}

export function validateTradePrices(direction: string, entry: number, stop: number, target: number | null) {
  if (![entry, stop, ...(target === null ? [] : [target])].every(p => Number.isFinite(p) && p > 0))
    throw new BadRequestException('Invalid prices');
  if (direction === 'LONG' && stop < entry && (target === null || target > entry)) return;
  if (direction === 'SHORT' && stop > entry && (target === null || target < entry)) return;
  throw new BadRequestException('Invalid direction or stop/target placement');
}

export function calculatePnl(direction: string, entry: number, exit: number, quantity: number, pointValue: number) {
  if (direction !== 'LONG' && direction !== 'SHORT') throw new BadRequestException('Invalid direction');
  return (exit - entry) * quantity * pointValue * (direction === 'LONG' ? 1 : -1);
}
