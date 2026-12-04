export interface Instrument {
  marketId: string;
  symbol: string;
  provider: string;
  contractSize: number;
  tickSize: number;
  minSize: number;
  sizeStep: number;
  minNotional: number;
  maxLeverage: number;
  sizeDecimals: number;
}

export function normalizeMarkets(payload: unknown): Instrument[] {
  const envelope = payload as Record<string, unknown> | null;
  const rows = Array.isArray(payload) ? payload : envelope?.markets ?? envelope?.data;
  if (!Array.isArray(rows)) throw new Error('Unexpected market response');
  const seen = new Set<string>();
  return rows.map((row: unknown) => {
    if (!row || typeof row !== 'object') throw new Error('Invalid market row');
    const r = row as Record<string, unknown>;
    const str = (key: string): string => {
      const v = r[key];
      if (typeof v !== 'string' || !v.trim()) throw new Error('Invalid ' + key);
      return v;
    };
    const num = (key: string, zero = false): number => {
      const v = r[key];
      if (typeof v !== 'number' || !Number.isFinite(v) || (zero ? v < 0 : v <= 0)) throw new Error('Invalid ' + key);
      return v;
    };
    const marketId = str('market_id');
    if (seen.has(marketId)) throw new Error('Duplicate market ID');
    seen.add(marketId);
    const sizeDecimals = num('size_decimals', true);
    if (!Number.isInteger(sizeDecimals)) throw new Error('Invalid size decimals');
    return { marketId, symbol: str('symbol'), provider: str('provider'),
      contractSize: num('contract_size'), tickSize: num('tick_size'),
      minSize: num('min_size'), sizeStep: num('size_step'),
      minNotional: num('min_notional', true), maxLeverage: num('max_leverage'), sizeDecimals };
  });
}
