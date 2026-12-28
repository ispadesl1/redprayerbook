import { useState } from "react";
import { View } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { AddCard } from "@/components/rule/AddCard";
import { EmptyCard, Eyebrow } from "@/components/ui/cards";
import { SearchField } from "@/components/ui/SearchField";
import { ScreenScroll, ScreenTitle, TopBar, VellumScreen, useHomeInset } from "@/components/ui/VellumScreen";
import { announce } from "@/lib/announce";
import { goBackOr } from "@/lib/navigation";
import { PRAYER_SECTIONS } from "@/lib/prayers";
import { usePrefs } from "@/lib/prefs";
import { RULE_LABELS, isRuleId, ruleForHour } from "@/lib/rules";

/** Every prayer in the book, by section, to choose from. */
export default function AddToRuleScreen() {
  const params = useLocalSearchParams<{ rule?: string }>();
  const [current] = useState(() => ruleForHour(new Date().getHours()));
  const rule = isRuleId(params.rule) ? params.rule : current;
  const slugs = usePrefs((state) => state.rules[rule]);
  const setRule = usePrefs((state) => state.setRule);
  const [query, setQuery] = useState("");
  const bottom = useHomeInset();
  const name = `${RULE_LABELS[rule].toLowerCase()} rule`;

  const needle = query.trim().toLowerCase();
  const sections = PRAYER_SECTIONS.map((section) => ({
    ...section,
    prayers: section.prayers.filter((prayer) => `${prayer.title} ${prayer.subtitle ?? ""}`.toLowerCase().includes(needle)),
  })).filter((section) => section.prayers.length > 0);

  return (
    <VellumScreen bottom={0} gap={8}>
      <TopBar back="My prayer rule" onBack={() => goBackOr(`/rule?rule=${rule}`)} />
      <ScreenTitle eyebrow="The Prayer Book" title={`Add to the ${name}`} />
      <SearchField value={query} onChange={setQuery} label="Search the prayers" />
      <ScreenScroll keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" contentContainerStyle={{ gap: 14, paddingTop: 6, paddingBottom: bottom }}>
        {sections.length === 0 ? (
          <EmptyCard
            icon="search"
            title="No prayer matches"
            body={`Nothing in the book matches “${query.trim()}”.`}
            action={{ label: "Clear search", onPress: () => setQuery("") }}
          />
        ) : null}
        {sections.map((section) => (
          <View key={section.id} style={{ gap: 6 }}>
            <Eyebrow>{section.title}</Eyebrow>
            <AddCard
              prayers={section.prayers}
              added={slugs}
              onAdd={(prayer) => {
                setRule(rule, [...slugs, prayer.slug]);
                announce(`${prayer.title} added to the ${name}`);
              }}
              onRemove={(prayer) => {
                setRule(rule, slugs.filter((slug) => slug !== prayer.slug));
                announce(`${prayer.title} removed from the ${name}`);
              }}
            />
          </View>
        ))}
      </ScreenScroll>
    </VellumScreen>
  );
}
