import { calculatePnl, getMarketSpec, isValidTick, validateTradePrices } from './market-specs.js';
import { getTradingDate } from './trading-date.js';

describe('Trading utilities', () => {
  it('calculates NQ and MNQ gross dollar PnL', () => {
    expect(calculatePnl('LONG', 25000, 25010, 1, getMarketSpec('NQ').pointValue)).toBe(200);
    expect(calculatePnl('SHORT', 25000, 24990, 1, getMarketSpec('MNQ').pointValue)).toBe(20);
    expect(calculatePnl('LONG', 25000, 24990, 2, 20)).toBe(-400);
  });
  it('rejects invalid instruments and prices', () => {
    expect(() => getMarketSpec('INVALID')).toThrow();
    expect(isValidTick(25000.1, 0.25)).toBe(false);
    expect(isValidTick(25000.25, 0.25)).toBe(true);
    expect(() => validateTradePrices('LONG', 100, 101, 110)).toThrow();
  });
  it('handles winter and summer session boundaries', () => {
    expect(getTradingDate(new Date('2026-01-05T23:00:00Z')).toISOString()).toBe('2026-01-06T00:00:00.000Z');
    expect(getTradingDate(new Date('2026-07-06T22:00:00Z')).toISOString()).toBe('2026-07-07T00:00:00.000Z');
  });
});
