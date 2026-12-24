import { Easing, Platform } from "react-native";

import { EASING } from "./motion-tokens";

/** The one easing curve, ready for React Native's Animated. */
export const EASE = Easing.bezier(...EASING);

/** The native driver moves opacity and transform off the JS thread. The web preview has none. */
export const NATIVE_DRIVER = Platform.OS !== "web";
