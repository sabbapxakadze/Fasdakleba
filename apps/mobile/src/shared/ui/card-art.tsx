import { StyleSheet, View } from "react-native";

import { artTier, networkLabel, type CardArtNetwork } from "./card-art-tier";
import { Text } from "./text";
import { CARD_ART } from "./theme/card-art-colors";

// A flat, generic card picture (ADR 0006, decision 6). It is NOT a bank's real card image: real
// images wait for the banks' answer (ADR 0003). It carries no meaning a screen reader needs; the
// card's name is always written next to it, so it is hidden from them.
const SIZES = {
  normal: {
    width: 52,
    height: 33,
    radius: 6,
    chipLeft: 6,
    chipTop: 8,
    chipW: 9,
    chipH: 7,
  },
  mini: { width: 30, height: 19, radius: 4, chipLeft: 4, chipTop: 5, chipW: 6, chipH: 4 },
} as const;

export function CardArt({
  tierRank,
  network,
  size = "normal",
}: {
  /** 1 is a bank's most basic card, higher is more premium (the API's `tierRank`). */
  tierRank: number;
  network: CardArtNetwork;
  size?: keyof typeof SIZES;
}) {
  const s = SIZES[size];
  const label = networkLabel(network);
  return (
    <View
      aria-hidden
      style={[
        styles.card,
        {
          width: s.width,
          height: s.height,
          borderRadius: s.radius,
          backgroundColor: CARD_ART[artTier(tierRank)],
        },
      ]}
    >
      <View
        style={{
          position: "absolute",
          left: s.chipLeft,
          top: s.chipTop,
          width: s.chipW,
          height: s.chipH,
          borderRadius: 2,
          backgroundColor: CARD_ART.chip,
        }}
      />
      {size === "normal" && label ? (
        <Text weight="semibold" allowFontScaling={false} style={styles.label}>
          {label}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: 1, borderColor: CARD_ART.edge },
  label: {
    position: "absolute",
    right: 5,
    bottom: 2,
    fontSize: 8,
    lineHeight: 10,
    letterSpacing: 0.4,
    color: CARD_ART.label,
  },
});
