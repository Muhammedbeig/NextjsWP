import { describe, expect, it } from "vitest";
import { createRateLimiter } from "./rate-limit";

describe("rate limiter", () => {
  it("blocks after 5 failures and resets after the window", () => {
    let time = 0;
    const limiter = createRateLimiter({ max: 5, windowMs: 1000, now: () => time });

    for (let i = 0; i < 5; i++) {
      expect(limiter.isBlocked("a")).toBe(false);
      limiter.recordFailure("a");
    }
    expect(limiter.isBlocked("a")).toBe(true);
    expect(limiter.isBlocked("b")).toBe(false);

    time = 1000;
    expect(limiter.isBlocked("a")).toBe(false);
  });

  it("reset clears the count", () => {
    const limiter = createRateLimiter({ max: 2, windowMs: 1000, now: () => 0 });
    limiter.recordFailure("a");
    limiter.recordFailure("a");
    expect(limiter.isBlocked("a")).toBe(true);
    limiter.reset("a");
    expect(limiter.isBlocked("a")).toBe(false);
  });
});
