import { normalizeMarkets } from './instrument.mapper.js';

const row = { market_id: 'composite|XYZ100', symbol: 'XYZ100', provider: 'composite',
  contract_size: 1, tick_size: 1e-8, min_size: 0.0001, size_step: 0.0001,
  min_notional: 10, max_leverage: 12, size_decimals: 4 };

describe('normalizeMarkets', () => {
  it('preserves provider identity and fractional size', () => {
    expect(normalizeMarkets({ markets: [row] })[0]).toMatchObject({
      marketId: 'composite|XYZ100', sizeStep: 0.0001, tickSize: 1e-8,
    });
  });
  it('accepts arrays', () => expect(normalizeMarkets([row])).toHaveLength(1));
  it('rejects malformed payloads', () => expect(() => normalizeMarkets({})).toThrow());
  it('rejects invalid size steps', () => expect(() => normalizeMarkets([{ ...row, size_step: 0 }])).toThrow());
  it('rejects duplicate market IDs', () => expect(() => normalizeMarkets([row, row])).toThrow());
});
