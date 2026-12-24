import { describe, expect, it } from "vitest";

import {
  duration,
  EASING,
  FAN_MAX_STAGGERED,
  FAN_STAGGER_MS,
  MOTION_MAX_MS,
  MOTION_MIN_MS,
  fanStart,
  motionDuration,
  pressFeedback,
  selectPulse,
  staggerDelay,
} from "../src/shared/ui/motion/motion-tokens";

describe("motion tokens (the CLAUDE.md motion rules)", () => {
  it("every beat lasts 120 to 220 ms", () => {
    for (const ms of Object.values(duration)) {
      expect(ms).toBeGreaterThanOrEqual(MOTION_MIN_MS);
      expect(ms).toBeLessThanOrEqual(MOTION_MAX_MS);
    }
  });

  it("leaving is not slower than arriving", () => {
    expect(duration.exit).toBeLessThanOrEqual(duration.enter);
  });

  it("the one easing is an ease-out with no overshoot (bounce)", () => {
    const [x1, y1, x2, y2] = EASING;
    expect(x1).toBeGreaterThanOrEqual(0);
    expect(x2).toBeLessThanOrEqual(1);
    // A control point above 1 on y would push the value past its target and bounce back.
    expect(y1).toBeLessThanOrEqual(1);
    expect(y2).toBeLessThanOrEqual(1);
  });

  it("Reduce Motion makes every beat instant, and normal mode keeps the length", () => {
    expect(motionDuration(160, true)).toBe(0);
    expect(motionDuration(160, false)).toBe(160);
  });

  it("press and select effects stay small", () => {
    expect(pressFeedback.scale).toBeGreaterThanOrEqual(0.95);
    expect(pressFeedback.opacity).toBeGreaterThanOrEqual(0.7);
    expect(selectPulse.peak).toBeLessThanOrEqual(1.15);
    expect(selectPulse.dip).toBeGreaterThanOrEqual(0.9);
  });
});

describe("the card fan", () => {
  it("the whole fan never makes anyone wait more than the cap", () => {
    expect(staggerDelay(0)).toBe(0);
    expect(staggerDelay(1)).toBe(FAN_STAGGER_MS);
    expect(staggerDelay(50)).toBe(FAN_MAX_STAGGERED * FAN_STAGGER_MS);
    expect(staggerDelay(50) + duration.enter).toBeLessThanOrEqual(400);
  });

  it("bad indexes do not break the delay", () => {
    expect(staggerDelay(-3)).toBe(0);
    expect(staggerDelay(Number.NaN)).toBe(0);
  });

  it("the first card does not move; later cards start over the first, tilted", () => {
    expect(fanStart(0, 38)).toEqual({ translateX: 0, rotateDeg: 0 });
    const second = fanStart(1, 38);
    expect(second.translateX).toBe(-38);
    expect(second.rotateDeg).toBeLessThan(0);
    expect(fanStart(2, 38).translateX).toBe(-76);
  });
});
