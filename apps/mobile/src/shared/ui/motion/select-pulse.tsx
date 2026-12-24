import { useEffect, useRef, type ReactNode } from "react";
import { Animated } from "react-native";

import { EASE, NATIVE_DRIVER } from "./animate";
import { duration, selectPulse } from "./motion-tokens";
import { useReduceMotion } from "./use-reduce-motion";

/**
 * The card-pick moment. When `active` turns on, the child grows to 1.1 and settles back (120 ms
 * up, 160 ms down), like a card lifted from a stack. When it turns off it dips instead. It does
 * nothing on the first render, so a list that opens with cards already chosen stays still.
 */
export function SelectPulse({
  active,
  children,
}: {
  active: boolean;
  children: ReactNode;
}) {
  const reduce = useReduceMotion();
  const reduceRef = useRef(reduce);
  reduceRef.current = reduce;
  const scale = useRef(new Animated.Value(1)).current;
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (reduceRef.current) return;
    const animation = Animated.sequence([
      Animated.timing(scale, {
        toValue: active ? selectPulse.peak : selectPulse.dip,
        duration: duration.press,
        easing: EASE,
        useNativeDriver: NATIVE_DRIVER,
      }),
      Animated.timing(scale, {
        toValue: 1,
        duration: duration.state,
        easing: EASE,
        useNativeDriver: NATIVE_DRIVER,
      }),
    ]);
    animation.start();
    return () => animation.stop();
  }, [active, scale]);

  return <Animated.View style={{ transform: [{ scale }] }}>{children}</Animated.View>;
}
