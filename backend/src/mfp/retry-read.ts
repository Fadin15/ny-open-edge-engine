import { ServiceUnavailableException } from '@nestjs/common';
import axios from 'axios';

const MAX_RETRIES = 2;
const MAX_WAIT_MS = 30_000;

export function retryDelay(value: unknown, now: number, attempt: number): number {
  if (typeof value === 'string' && value.trim()) {
    const header = value.trim();
    if (/^\d+$/.test(header)) return Number(header) * 1000;
    const date = Date.parse(header);
    if (Number.isFinite(date)) return Math.max(0, date - now);
  }
  if (typeof value === 'number' && Number.isInteger(value) && value >= 0) return value * 1000;
  return 1000 * 2 ** attempt;
}

/** Only for read-only requests. Never apply this to order submission. */
export async function retryRead<T>(
  request: () => Promise<T>,
  sleep: (ms: number) => Promise<void> = ms => new Promise(resolve => setTimeout(resolve, ms)),
  now: () => number = Date.now,
): Promise<T> {
  for (let attempt = 0; ; attempt++) {
    try {
      return await request();
    } catch (error: unknown) {
      if (!axios.isAxiosError(error)) throw error;
      const status = error.response?.status;
      if (status !== 429 && status !== 503) throw error;
      const delay = retryDelay(error.response?.headers?.['retry-after'], now(), attempt);
      // Abort rather than retry earlier than the provider permits.
      if (attempt >= MAX_RETRIES || !Number.isFinite(delay) || delay > MAX_WAIT_MS) {
        throw new ServiceUnavailableException('Provider temporarily unavailable; retry later');
      }
      await sleep(delay);
    }
  }
}
