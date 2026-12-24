import type { CardProduct } from "@fasdakleba/contracts";
import { useTranslation } from "react-i18next";
import { StyleSheet, View } from "react-native";

import { localized, pickLanguage } from "@/shared/i18n";
import { CardArt, ListRow, SelectionMark, Text } from "@/shared/ui";

import { cardNetworkName } from "../model/card-text";

/**
 * One card product as a row of a grouped list: the card picture, its name, "Visa, debit", and a
 * select mark. The whole row is the button. Place several inside a `GroupedList`.
 */
export function CardRow({
  card,
  selected,
  onPress,
}: {
  card: CardProduct;
  selected: boolean;
  onPress: () => void;
}) {
  const { t, i18n } = useTranslation();
  const language = pickLanguage(i18n.language);
  const name = localized(card.nameKa, card.nameEn, language);
  const network = cardNetworkName(card.network);
  const kind = t(card.kind === "debit" ? "myCards.kind.debit" : "myCards.kind.credit");
  const detail = network ? `${network}, ${kind}` : kind;

  return (
    <ListRow
      selected={selected}
      onPress={onPress}
      accessibilityLabel={`${name}, ${detail}`}
    >
      <CardArt tierRank={card.tierRank} network={card.network} />
      <View style={styles.text}>
        <Text weight="semibold">{name}</Text>
        <Text variant="subhead" tone="muted">
          {detail}
        </Text>
      </View>
      <SelectionMark selected={selected} />
    </ListRow>
  );
}

const styles = StyleSheet.create({
  text: { flex: 1 },
});
