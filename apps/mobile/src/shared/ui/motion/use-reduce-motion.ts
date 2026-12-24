import { useSyncExternalStore } from "react";
import { AccessibilityInfo } from "react-native";

// One shared listener for the whole app (not one per button). The phone's Reduce Motion setting
// is read once, then followed live while the app is open.
let current = false;
let started = false;
const listeners = new Set<() => void>();

function set(value: boolean) {
  if (value === current) return;
  current = value;
  listeners.forEach((listener) => listener());
}

function start() {
  if (started) return;
  started = true;
  void AccessibilityInfo.isReduceMotionEnabled().then(set);
  AccessibilityInfo.addEventListener("reduceMotionChanged", set);
}

function subscribe(listener: () => void) {
  start();
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** True when the user asked the phone to reduce motion. Components then skip movement. */
export function useReduceMotion(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => current,
    () => false,
  );
}
