import type { CardProduct, Offer } from "@fasdakleba/contracts";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ScrollView, StyleSheet, View } from "react-native";

import { CardRow } from "@/entities/bank";
import { OfferCard } from "@/entities/offer";
import { pickLanguage, setLanguage, type Language } from "@/shared/i18n";
import {
  BenefitChip,
  Button,
  CardArt,
  ErrorBanner,
  FilterChip,
  FanIn,
  GroupedList,
  Icon,
  IconTile,
  icons,
  ListRow,
  SampleTag,
  SearchField,
  SegmentedControl,
  space,
  Surface,
  TabBar,
  Text,
  typeScale,
  useTheme,
  type TextTone,
  type ThemePreference,
} from "@/shared/ui";

// Developer-only screen (the route redirects away in release builds). It shows every component
// in every state, in whichever theme and language are active, so a change can be judged by eye
// and nothing is documented only in code. All data here is made up. Labels on this screen are
// not translated (like the other developer pages); the sample content follows the language.
const SAMPLES: Record<
  Language,
  {
    text: string;
    chip: string;
    scopes: [string, string];
    rows: string[];
    error: string;
    retry: string;
  }
> = {
  ka: {
    text: "აირჩიეთ თქვენი ბარათები · 5% ქეშბექი",
    chip: "5% ქეშბექი",
    scopes: ["ჩემი ბარათები", "ყველა შეთავაზება"],
    rows: ["ნიმუში: ბაზისური ბარათი", "ნიმუში: პრემიუმ ბარათი", "ნიმუში: ოქროს ბარათი"],
    error: "ბანკების ჩატვირთვა ვერ მოხერხდა. სცადეთ ხელახლა.",
    retry: "სცადეთ ხელახლა",
  },
  en: {
    text: "Choose your cards · 5% cashback",
    chip: "5% cashback",
    scopes: ["My cards", "All offers"],
    rows: ["Sample: Basic card", "Sample: Premium card", "Sample: Gold card"],
    error: "Could not load the banks. Please try again.",
    retry: "Try again",
  },
};

// Made-up data for the cards and offers below. Names say "sample" or "test" on purpose.
const SAMPLE_CARDS: CardProduct[] = [
  {
    slug: "s-basic",
    nameKa: "ნიმუში: ბაზისური ბარათი",
    nameEn: "Sample: Basic card",
    network: "visa",
    kind: "debit",
    tierRank: 1,
    isSample: true,
  },
  {
    slug: "s-premium",
    nameKa: "ნიმუში: პრემიუმ ბარათი",
    nameEn: "Sample: Premium card",
    network: "visa",
    kind: "credit",
    tierRank: 2,
    isSample: true,
  },
  {
    slug: "s-gold",
    nameKa: "ნიმუში: ოქროს ბარათი",
    nameEn: "Sample: Gold card",
    network: "mastercard",
    kind: "credit",
    tierRank: 3,
    isSample: true,
  },
  {
    slug: "s-other",
    nameKa: "ნიმუში: სხვა ქსელი",
    nameEn: "Sample: Other network",
    network: "other",
    kind: "debit",
    tierRank: 1,
    isSample: true,
  },
];

function sampleOffer(overrides: Partial<Offer>): Offer {
  return {
    slug: "sample-offer",
    titleKa: "5% ქეშბექი სატესტო აფთიაქში",
    titleEn: "5% cashback at Test Pharmacy",
    conditionsKa: null,
    conditionsEn: null,
    bank: { slug: "sample-bank", nameKa: "სატესტო ბანკი", nameEn: "Sample Bank" },
    merchant: {
      slug: "test-pharmacy",
      nameKa: "სატესტო აფთიაქი",
      nameEn: "Test Pharmacy",
      categorySlug: "pharmacy",
    },
    benefitType: "cashback_percent",
    benefitValue: 5,
    maxBenefitGel: null,
    minSpendGel: null,
    channel: "in_store",
    startsOn: null,
    endsOn: "2026-12-31",
    sourceUrl: "https://example.com/sample-offer",
    lastVerifiedAt: "2026-12-23T10:00:00.000Z",
    eligibility: [],
    matchedCards: [],
    isSample: true,
    ...overrides,
  };
}

const TABS = [
  { key: "offers", label: "Offers", icon: icons.Tag },
  { key: "cards", label: "My cards", icon: icons.CreditCard },
] as const;
const CATEGORIES = [
  "pharmacy",
  "supermarket",
  "restaurants",
  "fuel",
  "electronics",
  "clothing",
  "travel",
];

const TONES: TextTone[] = ["primary", "muted", "accent", "link", "danger", "sample"];
const THEME_OPTIONS = [
  { value: "system", label: "System" },
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
] as const satisfies readonly { value: ThemePreference; label: string }[];
const LANGUAGE_OPTIONS = [
  { value: "ka", label: "ქართული" },
  { value: "en", label: "English" },
] as const satisfies readonly { value: Language; label: string }[];

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={styles.section}>
      <Text variant="title" weight="semibold" accessibilityRole="header">
        {title}
      </Text>
      {children}
    </View>
  );
}

// Sample text only; the real labels come from the translation files on the Offers screen.
function SearchSample() {
  const [text, setText] = useState("");
  const [picked, setPicked] = useState<string | null>(null);
  return (
    <>
      <SearchField
        value={text}
        onChangeText={setText}
        placeholder="Shop, offer or category"
        accessibilityLabel="Search offers"
        clearLabel="Clear search"
        maxLength={60}
      />
      <View accessibilityRole="radiogroup" style={styles.chipRow}>
        {["All", "Pharmacy", "Fuel"].map((label) => (
          <FilterChip
            key={label}
            label={label}
            selected={(picked ?? "All") === label}
            onPress={() => setPicked(label === "All" ? null : label)}
          />
        ))}
      </View>
    </>
  );
}

export function DesignSystemScreen() {
  const { theme, name, preference, setPreference } = useTheme();
  const { i18n } = useTranslation();
  const language = pickLanguage(i18n.language);
  const sample = SAMPLES[language];
  const [scope, setScope] = useState<"mine" | "all">("mine");
  const [chosen, setChosen] = useState<number | null>(1);
  const [replay, setReplay] = useState(0);
  const [tab, setTab] = useState<(typeof TABS)[number]["key"]>("offers");
  const [pickedCards, setPickedCards] = useState<string[]>(["s-premium"]);

  return (
    <ScrollView
      style={{ backgroundColor: theme.color.bg.page }}
      contentContainerStyle={styles.container}
    >
      <SampleTag>Sample data only. Nothing here is a real offer.</SampleTag>

      <Section title={`Theme: ${name}`}>
        <SegmentedControl
          options={THEME_OPTIONS}
          value={preference}
          onChange={setPreference}
          accessibilityLabel="Theme"
        />
        <SegmentedControl
          options={LANGUAGE_OPTIONS}
          value={language}
          onChange={(next) => void setLanguage(next)}
          accessibilityLabel="Language"
        />
      </Section>

      <Section title="Text">
        {(Object.keys(typeScale) as (keyof typeof typeScale)[]).map((variant) => (
          <View key={variant} style={styles.stack}>
            <Text variant="caption" tone="muted">
              {variant} {typeScale[variant].fontSize}/{typeScale[variant].lineHeight},
              regular and semibold
            </Text>
            <Text variant={variant}>{sample.text}</Text>
            <Text variant={variant} weight="semibold">
              {sample.text}
            </Text>
          </View>
        ))}
        {TONES.map((tone) => (
          <Text key={tone} tone={tone}>
            tone: {tone}
          </Text>
        ))}
      </Section>

      <Section title="Button">
        <Button label={sample.retry} onPress={() => undefined} />
        <Button label={sample.retry} kind="secondary" onPress={() => undefined} />
        <Button label={sample.retry} disabled onPress={() => undefined} />
      </Section>

      <Section title="Segmented control">
        <SegmentedControl
          options={[
            { value: "mine", label: sample.scopes[0] },
            { value: "all", label: sample.scopes[1] },
          ]}
          value={scope}
          onChange={setScope}
          accessibilityLabel="Which offers to show"
        />
      </Section>

      <Section title="Search field and filter chips">
        <SearchSample />
      </Section>

      <Section title="Benefit chip and sample tag">
        <BenefitChip>{sample.chip}</BenefitChip>
        <SampleTag>{sample.text}</SampleTag>
      </Section>

      <Section title="Surface">
        <Surface>
          <Text weight="semibold">{sample.rows[0]}</Text>
          <Text variant="subhead" tone="muted">
            {sample.text}
          </Text>
        </Surface>
      </Section>

      <Section title="Grouped list (tap a row to select it)">
        <GroupedList title={sample.scopes[0]}>
          {sample.rows.map((label, index) => (
            <ListRow
              key={label}
              selected={chosen === index}
              onPress={() => setChosen(chosen === index ? null : index)}
            >
              <View style={styles.grow}>
                <Text>{label}</Text>
              </View>
              {chosen === index ? <Icon icon={icons.Check} tone="accent" /> : null}
            </ListRow>
          ))}
        </GroupedList>
      </Section>

      <Section title="Error banner">
        <ErrorBanner message={sample.error} />
        <ErrorBanner
          message={sample.error}
          retry={{ label: sample.retry, onPress: () => undefined }}
        />
      </Section>

      <Section title="Tab bar">
        <TabBar tabs={TABS} active={tab} onChange={setTab} />
      </Section>

      <Section title="Card art (rank 1, 2, 3, and another network; mini below)">
        <View style={styles.iconRow}>
          {SAMPLE_CARDS.map((card) => (
            <CardArt key={card.slug} tierRank={card.tierRank} network={card.network} />
          ))}
        </View>
        <View style={styles.iconRow}>
          {SAMPLE_CARDS.map((card) => (
            <CardArt
              key={card.slug}
              tierRank={card.tierRank}
              network={card.network}
              size="mini"
            />
          ))}
        </View>
      </Section>

      <Section title="Icon tile (categories; the last one is unknown)">
        <View style={styles.iconRow}>
          {CATEGORIES.map((slug) => (
            <View key={slug} style={styles.stack}>
              <IconTile
                icon={
                  {
                    pharmacy: icons.Pill,
                    supermarket: icons.ShoppingCart,
                    restaurants: icons.Utensils,
                    fuel: icons.Fuel,
                    electronics: icons.Smartphone,
                    clothing: icons.Shirt,
                  }[slug] ?? icons.Tag
                }
              />
            </View>
          ))}
        </View>
      </Section>

      <Section title="Card rows (tap to select)">
        <GroupedList title="Sample Bank">
          {SAMPLE_CARDS.map((card) => (
            <CardRow
              key={card.slug}
              card={card}
              selected={pickedCards.includes(card.slug)}
              onPress={() =>
                setPickedCards((now) =>
                  now.includes(card.slug)
                    ? now.filter((slug) => slug !== card.slug)
                    : [...now, card.slug],
                )
              }
            />
          ))}
        </GroupedList>
      </Section>

      <Section title="Offer card">
        <OfferCard
          offer={sampleOffer({})}
          matchedCards={[{ name: SAMPLE_CARDS[1]!.nameEn, tierRank: 2, network: "visa" }]}
        />
        <OfferCard
          offer={sampleOffer({
            titleKa: "სპეციალური შეთავაზება სატესტო ავტოგასამართში",
            titleEn: "Special offer at Test Fuel Station",
            merchant: {
              slug: "test-fuel",
              nameKa: "სატესტო ავტოგასამართი",
              nameEn: "Test Fuel Station",
              categorySlug: "fuel",
            },
            benefitType: "other",
            benefitValue: null,
            endsOn: null,
          })}
        />
        <OfferCard
          offer={sampleOffer({
            titleKa: "10% ფასდაკლება სატესტო სამოგზაურო სააგენტოში",
            titleEn: "10% off at Test Travel Agency",
            merchant: {
              slug: "test-travel",
              nameKa: "სატესტო სააგენტო",
              nameEn: "Test Travel Agency",
              categorySlug: "travel",
            },
            benefitType: "discount_percent",
            benefitValue: 10,
            sourceUrl: "http://example.com/not-https",
          })}
          matchedCards={[
            { name: SAMPLE_CARDS[0]!.nameEn, tierRank: 1, network: "visa" },
            { name: SAMPLE_CARDS[2]!.nameEn, tierRank: 3, network: "mastercard" },
          ]}
        />
      </Section>

      <Section title="Motion (the fan replays when you tap Replay)">
        <Button kind="secondary" label="Replay" onPress={() => setReplay((n) => n + 1)} />
        <View key={replay} style={{ flexDirection: "row", gap: space.sm }}>
          {[1, 2, 3].map((rank, index) => (
            <FanIn key={rank} index={index} step={60 + space.sm} animate>
              <CardArt tierRank={rank} network="visa" />
            </FanIn>
          ))}
        </View>
      </Section>

      <Section title="Icons">
        <View style={styles.iconRow}>
          {Object.values(icons).map((Glyph, index) => (
            <Icon key={index} icon={Glyph} tone="accent" />
          ))}
        </View>
        <View style={styles.iconRow}>
          {Object.values(icons).map((Glyph, index) => (
            <Icon key={index} icon={Glyph} tone="muted" />
          ))}
        </View>
      </Section>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  chipRow: { flexDirection: "row", gap: space.sm, flexWrap: "wrap" },
  container: { padding: space.lg, gap: space.xl },
  section: { gap: space.md },
  stack: { gap: space.xs },
  grow: { flex: 1 },
  iconRow: { flexDirection: "row", flexWrap: "wrap", gap: space.lg },
});
