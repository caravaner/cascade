/**
 * A fixed-window, in-memory rate limiter.
 *
 * Adequate for a single-instance deployment and honest about being nothing
 * more: it does not survive a restart and it does not coordinate across
 * instances. Behind several serverless instances the effective limit is the
 * configured limit times the instance count. For real enforcement this wants a
 * shared counter, which is exactly the kind of thing to add when the app has a
 * reason to have a datastore.
 */

interface Window {
  count: number;
  resetAt: number;
}

const WINDOW_MS = 60_000;

const globalForLimiter = globalThis as typeof globalThis & {
  __platformguardRateLimit?: Map<string, Window>;
};

const windows: Map<string, Window> =
  globalForLimiter.__platformguardRateLimit ?? new Map<string, Window>();

if (process.env.NODE_ENV !== 'production') {
  globalForLimiter.__platformguardRateLimit = windows;
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetInSeconds: number;
}

export function checkRateLimit(key: string, limitPerMinute: number): RateLimitResult {
  const now = Date.now();
  const existing = windows.get(key);

  if (!existing || existing.resetAt <= now) {
    windows.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return {
      allowed: true,
      remaining: limitPerMinute - 1,
      resetInSeconds: WINDOW_MS / 1000,
    };
  }

  existing.count += 1;
  const resetInSeconds = Math.ceil((existing.resetAt - now) / 1000);

  return {
    allowed: existing.count <= limitPerMinute,
    remaining: Math.max(0, limitPerMinute - existing.count),
    resetInSeconds,
  };
}

/** Identifies the caller for rate-limiting. Falls back to a shared bucket. */
export function clientKey(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim();
    if (first) return first;
  }
  return request.headers.get('x-real-ip') ?? 'unknown';
}

/** Test seam — resets all windows. */
export function resetRateLimits(): void {
  windows.clear();
}
