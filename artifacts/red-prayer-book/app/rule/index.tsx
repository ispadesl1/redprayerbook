import { useState } from "react";
import { Text, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, { useAnimatedRef } from "react-native-reanimated";
import { AddCard } from "@/components/rule/AddCard";
import { ReminderRow } from "@/components/rule/ReminderRow";
import { RuleList } from "@/components/rule/RuleList";
import { CapsuleButton, Pill, Segmented } from "@/components/ui/capsule";
import { EmptyCard, Eyebrow, SavedNote } from "@/components/ui/cards";
import { PressableScale } from "@/components/ui/PressableScale";
import { ScreenScroll, ScreenTitle, TopBar, VellumScreen, useHomeInset, useRoomForFixedHeader } from "@/components/ui/VellumScreen";
import { usePalette } from "@/hooks/usePalette";
import { announce } from "@/lib/announce";
import { goBackOr, placeFrom } from "@/lib/navigation";
import { usePrefs } from "@/lib/prefs";
import { RULE_IDS, RULE_LABELS, bookOrder, isRuleId, ruleForHour, suggestedPrayers, type RuleId } from "@/lib/rules";
import type { Prayer } from "@/lib/prayers";
import { hitTarget, rounded } from "@/theme/spacing";
import { face } from "@/theme/typography";

const RULE_OPTIONS = RULE_IDS.map((value) => ({ value, label: RULE_LABELS[value] }));

export default function RuleScreen() {
  const C = usePalette();
  const params = useLocalSearchParams<{ rule?: string; from?: string }>();
  const [current] = useState(() => ruleForHour(new Date().getHours()));
  const rule = isRuleId(params.rule) ? params.rule : current;
  const slugs = usePrefs((state) => state.rules[rule]);
  const setRule = usePrefs((state) => state.setRule);
  const [reorderingRule, setReorderingRule] = useState<RuleId | null>(null);
  const reordering = reorderingRule === rule && slugs.length > 1;
  const back = placeFrom(params.from, "prayers");
  const goBack = () => goBackOr(back.href);
  const bottom = useHomeInset();
  const fixedHeader = useRoomForFixedHeader();
  const scrollRef = useAnimatedRef<Animated.ScrollView>();
  const scrollGesture = Gesture.Native();
  const name = RULE_LABELS[rule].toLowerCase();

  const add = (prayer: Prayer) => {
    setRule(rule, [...slugs, prayer.slug]);
    announce(`${prayer.title} added to the ${name} rule`);
  };
  const remove = (prayer: Prayer) => {
    setRule(rule, slugs.filter((slug) => slug !== prayer.slug));
    announce(`${prayer.title} removed from the ${name} rule`);
  };

  const header = (
    <View style={{ gap: 8, marginBottom: 8 }}>
      <View style={{ gap: 4 }}>
        <ScreenTitle eyebrow="The Prayer Book" title="My prayer rule" />
        <SavedNote>Changes save as you make them.</SavedNote>
      </View>
      <Segmented options={RULE_OPTIONS} value={rule} onChange={(next) => router.setParams({ rule: next })} label="Which rule" />
      <ReminderRow rule={rule} />
      {reordering ? <Text style={face("italic", 14, C.ink2)}>Drag a grip, or use Move up and Move down.</Text> : null}
    </View>
  );

  return (
    <VellumScreen bottom={bottom}>
      <TopBar back={back.label} onBack={goBack}>
        {reordering ? null : <Pill label="Done" tone="filled" onPress={goBack} />}
      </TopBar>
      <View style={{ height: 8 }} />
      {fixedHeader ? header : null}
      <GestureDetector gesture={scrollGesture}>
        <ScreenScroll ref={scrollRef} contentContainerStyle={{ gap: 6, paddingBottom: 8 }}>
          {fixedHeader ? null : header}
          <View style={{ minHeight: slugs.length > 1 ? hitTarget : 0, flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
            <Eyebrow>In this rule</Eyebrow>
            {slugs.length > 1 ? (
              <Pill
                label={reordering ? "Done" : "Reorder"}
                tone={reordering ? "filled" : "outlined"}
                height={34}
                accessibilityLabel={reordering ? "Done reordering" : `Reorder the ${name} rule`}
                onPress={() => setReorderingRule(reordering ? null : rule)}
              />
            ) : null}
          </View>
          {slugs.length > 0 ? (
            <RuleList
              key={rule}
              slugs={slugs}
              reordering={reordering}
              onReorder={(next) => setRule(rule, next)}
              onRemove={remove}
              scrollRef={scrollRef}
              scrollGesture={scrollGesture}
            />
          ) : (
            <EmptyCard
              icon="cross"
              title="This rule has no prayers yet"
              body={`Add prayers from the Prayer Book, or start again from the book’s ${name} order.`}
              action={{ label: "Use the book’s order", onPress: () => setRule(rule, bookOrder(rule)) }}
            />
          )}
          {reordering ? null : (
            <>
              <View style={{ minHeight: hitTarget, flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
                <Eyebrow style={{ flexShrink: 1 }}>Add from the Prayer Book</Eyebrow>
                <PressableScale
                  onPress={() => router.push(`/rule/add?rule=${rule}` as never)}
                  accessibilityLabel="All sections of the Prayer Book"
                  style={{ minHeight: hitTarget, justifyContent: "center", paddingLeft: 8, paddingRight: 4, borderRadius: rounded.capsule }}
                >
                  <Text style={face("semibold", 14, C.rubric)}>All sections ›</Text>
                </PressableScale>
              </View>
              <AddCard prayers={suggestedPrayers(rule, slugs)} onAdd={add} />
            </>
          )}
        </ScreenScroll>
      </GestureDetector>
      <View style={{ height: 8 }} />
      <CapsuleButton
        label="Pray this rule"
        tone={slugs.length > 0 ? "filled" : "quiet"}
        disabled={slugs.length === 0}
        accessibilityHint={slugs.length > 0 ? undefined : "Add a prayer to this rule first."}
        haptic
        onPress={() => router.push(`/pray?rule=${rule}` as never)}
      />
    </VellumScreen>
  );
}
