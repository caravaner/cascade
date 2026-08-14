import { beforeEach, describe, expect, it } from 'vitest';
import { checkRateLimit, clientKey, resetRateLimits } from '@/lib/http/rate-limit';

beforeEach(() => {
  resetRateLimits();
});

describe('rate limiting', () => {
  it('allows requests up to the limit and rejects the next one', () => {
    for (let i = 0; i < 3; i += 1) {
      expect(checkRateLimit('1.2.3.4', 3).allowed).toBe(true);
    }
    expect(checkRateLimit('1.2.3.4', 3).allowed).toBe(false);
  });

  it('counts each caller separately', () => {
    expect(checkRateLimit('a', 1).allowed).toBe(true);
    expect(checkRateLimit('a', 1).allowed).toBe(false);
    expect(checkRateLimit('b', 1).allowed).toBe(true);
  });

  it('reports remaining quota and a reset window', () => {
    const first = checkRateLimit('c', 5);
    expect(first.remaining).toBe(4);
    expect(first.resetInSeconds).toBeGreaterThan(0);
    expect(first.resetInSeconds).toBeLessThanOrEqual(60);
  });
});

describe('clientKey', () => {
  it('prefers the first x-forwarded-for entry', () => {
    const request = new Request('https://example.test', {
      headers: { 'x-forwarded-for': '203.0.113.5, 70.41.3.18' },
    });
    expect(clientKey(request)).toBe('203.0.113.5');
  });

  it('falls back to x-real-ip', () => {
    const request = new Request('https://example.test', {
      headers: { 'x-real-ip': '198.51.100.7' },
    });
    expect(clientKey(request)).toBe('198.51.100.7');
  });

  it('uses a shared bucket when no client address is available', () => {
    expect(clientKey(new Request('https://example.test'))).toBe('unknown');
  });
});
