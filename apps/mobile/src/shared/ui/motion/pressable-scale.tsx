import { useRef } from "react";
import {
  Animated,
  Pressable,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from "react-native";

import { EASE, NATIVE_DRIVER } from "./animate";
import { duration, motionDuration, pressFeedback } from "./motion-tokens";
import { useReduceMotion } from "./use-reduce-motion";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

type Props = Omit<PressableProps, "style"> & {
  /** Layout and look. Only opacity and transform are animated, on top of this. */
  style?: StyleProp<ViewStyle>;
  /** How small it gets while pressed. Use 1 for full-width rows, where shrinking looks wrong. */
  scaleTo?: number;
};

/** A Pressable whose press is acknowledged by a quick fade and a tiny shrink (120 ms). */
export function PressableScale({
  style,
  scaleTo = pressFeedback.scale,
  onPressIn,
  onPressOut,
  ...rest
}: Props) {
  const reduce = useReduceMotion();
  const progress = useRef(new Animated.Value(0)).current; // 0 resting, 1 pressed

  const run = (toValue: 0 | 1) =>
    Animated.timing(progress, {
      toValue,
      duration: motionDuration(toValue === 1 ? duration.press : duration.exit, reduce),
      easing: EASE,
      useNativeDriver: NATIVE_DRIVER,
    }).start();

  return (
    <AnimatedPressable
      {...rest}
      onPressIn={(event) => {
        run(1);
        onPressIn?.(event);
      }}
      onPressOut={(event) => {
        run(0);
        onPressOut?.(event);
      }}
      style={[
        style,
        {
          opacity: progress.interpolate({
            inputRange: [0, 1],
            outputRange: [1, pressFeedback.opacity],
          }),
          // Under Reduce Motion nothing shrinks; the fade still says "pressed".
          transform: [
            {
              scale: progress.interpolate({
                inputRange: [0, 1],
                outputRange: [1, reduce ? 1 : scaleTo],
              }),
            },
          ],
        },
      ]}
    />
  );
}
