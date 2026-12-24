import { Redirect } from "expo-router";

import { DesignSystemScreen } from "@/pages/design-system";

// Developer screen: in a release build (where __DEV__ is false) this route sends everyone to the
// first screen, so it is not reachable by a link either.
export default function DesignSystemRoute() {
  if (!__DEV__) return <Redirect href="/" />;
  return <DesignSystemScreen />;
}
