// In-memory fixed-window limiter. Per process: running more than one instance needs a shared store.

type Window = { count: number; resetAt: number };

export function createRateLimiter({
  max,
  windowMs,
  now = Date.now,
}: {
  max: number;
  windowMs: number;
  now?: () => number;
}) {
  const windows = new Map<string, Window>();

  function current(key: string): Window | undefined {
    const w = windows.get(key);
    if (w && w.resetAt <= now()) {
      windows.delete(key);
      return undefined;
    }
    return w;
  }

  return {
    isBlocked(key: string): boolean {
      return (current(key)?.count ?? 0) >= max;
    },
    recordFailure(key: string): void {
      const w = current(key);
      if (w) w.count += 1;
      else windows.set(key, { count: 1, resetAt: now() + windowMs });
    },
    reset(key: string): void {
      windows.delete(key);
    },
  };
}

// 5 failed logins per email + IP per 15 minutes.
export const loginLimiter = createRateLimiter({ max: 5, windowMs: 15 * 60 * 1000 });
