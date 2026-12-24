import { useEffect, useRef, type ReactNode } from "react";
import { Animated } from "react-native";

import { EASE, NATIVE_DRIVER } from "./animate";
import { duration, fanStart, staggerDelay } from "./motion-tokens";
import { useReduceMotion } from "./use-reduce-motion";

/**
 * One card of a fan. It starts on top of the first card, tilted, and spreads to its place
 * (220 ms, each card 40 ms after the one before, at most three waits). `step` is the distance
 * from one card's left edge to the next. Plays once, when it first appears, and only when
 * `animate` is true: a screen decides that, so a list never replays while scrolling.
 */
export function FanIn({
  index,
  step,
  animate,
  children,
}: {
  index: number;
  step: number;
  animate: boolean;
  children: ReactNode;
}) {
  const reduce = useReduceMotion();
  const enabled = animate && !reduce;
  const progress = useRef(new Animated.Value(enabled ? 0 : 1)).current;

  useEffect(() => {
    if (!enabled) return;
    const animation = Animated.timing(progress, {
      toValue: 1,
      duration: duration.enter,
      delay: staggerDelay(index),
      easing: EASE,
      useNativeDriver: NATIVE_DRIVER,
    });
    animation.start();
    return () => animation.stop();
    // Runs once, when the card first appears.
  }, []);

  const start = fanStart(index, step);
  return (
    <Animated.View
      style={{
        opacity: progress.interpolate({ inputRange: [0, 1], outputRange: [0.4, 1] }),
        transform: [
          {
            translateX: progress.interpolate({
              inputRange: [0, 1],
              outputRange: [start.translateX, 0],
            }),
          },
          {
            rotate: progress.interpolate({
              inputRange: [0, 1],
              outputRange: [`${start.rotateDeg}deg`, "0deg"],
            }),
          },
        ],
      }}
    >
      {children}
    </Animated.View>
  );
}
