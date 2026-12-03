import { jest } from '@jest/globals';
import { ServiceUnavailableException } from '@nestjs/common';
import { retryDelay, retryRead } from './retry-read.js';

function failure(status: number, header?: string) {
  return { isAxiosError: true, response: { status, headers: { 'retry-after': header } } };
}

describe('read-only provider retries', () => {
  it('honors seconds and HTTP dates', () => {
    const now = Date.parse('2026-12-01T12:00:00Z');
    expect(retryDelay('3', now, 0)).toBe(3000);
    expect(retryDelay('Tue, 01 Dec 2026 12:00:05 GMT', now, 0)).toBe(5000);
    expect(retryDelay(undefined, now, 1)).toBe(2000);
  });

  it('retries 429 and 503 with the requested delays', async () => {
    const request = jest.fn<() => Promise<string>>()
      .mockRejectedValueOnce(failure(429, '2'))
      .mockRejectedValueOnce(failure(503, '3'))
      .mockResolvedValueOnce('ok');
    const sleep = jest.fn<(ms: number) => Promise<void>>().mockResolvedValue(undefined);
    await expect(retryRead(request, sleep)).resolves.toBe('ok');
    expect(request).toHaveBeenCalledTimes(3);
    expect(sleep.mock.calls).toEqual([[2000], [3000]]);
  });

  it('does not retry authentication errors', async () => {
    const error = failure(401);
    const request = jest.fn<() => Promise<string>>().mockRejectedValue(error);
    const sleep = jest.fn<(ms: number) => Promise<void>>();
    await expect(retryRead(request, sleep)).rejects.toBe(error);
    expect(request).toHaveBeenCalledTimes(1);
    expect(sleep).not.toHaveBeenCalled();
  });

  it('aborts instead of ignoring a long Retry-After', async () => {
    const request = jest.fn<() => Promise<string>>().mockRejectedValue(failure(429, '60'));
    const sleep = jest.fn<(ms: number) => Promise<void>>();
    await expect(retryRead(request, sleep)).rejects.toBeInstanceOf(ServiceUnavailableException);
    expect(request).toHaveBeenCalledTimes(1);
    expect(sleep).not.toHaveBeenCalled();
  });

  it('stops after two retries', async () => {
    const request = jest.fn<() => Promise<string>>().mockRejectedValue(failure(503));
    const sleep = jest.fn<(ms: number) => Promise<void>>().mockResolvedValue(undefined);
    await expect(retryRead(request, sleep)).rejects.toBeInstanceOf(ServiceUnavailableException);
    expect(request).toHaveBeenCalledTimes(3);
    expect(sleep.mock.calls).toEqual([[1000], [2000]]);
  });
});
