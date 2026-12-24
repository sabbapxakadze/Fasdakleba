// Motion rules (CLAUDE.md "Design system rules"): every beat lasts 120 to 220 ms, there is ONE
// easing, only opacity and transform move, nothing delays an action, and everything is off
// under Reduce Motion. The thesis (slice 4.5): cards behave like physical cards in a wallet.
// They lift when picked and fan out where they apply. Pure values, so tests need no phone.

/** Milliseconds. Each value is one beat; tests/motion.test.ts keeps them inside 120 to 220. */
export const duration = {
  press: 120, // an instant-feeling acknowledgement
  exit: 120, // leaving is faster than arriving
  state: 160, // a routine state change (a block sliding, a mark appearing)
  enter: 220, // something arriving
} as const;

export const MOTION_MIN_MS = 120;
export const MOTION_MAX_MS = 220;

/** The one easing: a confident ease-out (fast start, long soft stop), no bounce. */
export const EASING = [0.16, 1, 0.3, 1] as const;

export const pressFeedback = { opacity: 0.85, scale: 0.98 } as const;

/** Choosing a card: the picture grows to `peak` then settles at 1; choosing away dips to `dip`. */
export const selectPulse = { peak: 1.1, dip: 0.94, markStart: 0.6 } as const;

/** How far an arriving element rises, in points. */
export const enterRise = 6;

/** Under Reduce Motion every beat has no length, so a state change is instant. */
export function motionDuration(ms: number, reduceMotion: boolean): number {
  return reduceMotion ? 0 : ms;
}

// The fan: matched cards start stacked on the first one and slightly rotated, then spread out.
export const FAN_ROTATION_DEG = 8;
export const FAN_STAGGER_MS = 40;
export const FAN_MAX_STAGGERED = 3;

/** Wait before card `index` starts moving. Capped, so a long row never makes anyone wait. */
export function staggerDelay(index: number): number {
  const whole = Number.isFinite(index) ? Math.floor(index) : 0;
  const steps = Math.min(Math.max(0, whole), FAN_MAX_STAGGERED);
  return steps * FAN_STAGGER_MS;
}

/** Where card `index` starts: sitting on top of the first card, tilted. The first does not move. */
export function fanStart(
  index: number,
  step: number,
): { translateX: number; rotateDeg: number } {
  if (index <= 0) return { translateX: 0, rotateDeg: 0 };
  return { translateX: -index * step, rotateDeg: -index * FAN_ROTATION_DEG };
}
