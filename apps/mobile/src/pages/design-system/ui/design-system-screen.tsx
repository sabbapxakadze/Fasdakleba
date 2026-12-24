import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ScrollView, StyleSheet, View } from "react-native";

import { pickLanguage, setLanguage, type Language } from "@/shared/i18n";
import {
  BenefitChip,
  Button,
  ErrorBanner,
  GroupedList,
  Icon,
  icons,
  ListRow,
  SampleTag,
  SegmentedControl,
  space,
  Surface,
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

export function DesignSystemScreen() {
  const { theme, name, preference, setPreference } = useTheme();
  const { i18n } = useTranslation();
  const language = pickLanguage(i18n.language);
  const sample = SAMPLES[language];
  const [scope, setScope] = useState<"mine" | "all">("mine");
  const [chosen, setChosen] = useState<number | null>(1);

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
  container: { padding: space.lg, gap: space.xl },
  section: { gap: space.md },
  stack: { gap: space.xs },
  grow: { flex: 1 },
  iconRow: { flexDirection: "row", flexWrap: "wrap", gap: space.lg },
});
