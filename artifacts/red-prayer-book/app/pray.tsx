import { useEffect, useRef, useState } from "react";
import { Text, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import Animated, {
  cancelAnimation,
  runOnJS,
  runOnUI,
  scrollTo,
  useAnimatedReaction,
  useAnimatedRef,
  useAnimatedStyle,
  useScrollOffset,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { CapsuleButton, Pill } from "@/components/ui/capsule";
import { Card, EmptyCard, Eyebrow } from "@/components/ui/cards";
import { Icon } from "@/components/ui/Icon";
import { PressableScale } from "@/components/ui/PressableScale";
import { TextSizeSheet, useReadingSize } from "@/components/ui/TextSizeSheet";
import { ScreenScroll, TopBar, VellumScreen, useHomeInset } from "@/components/ui/VellumScreen";
import { usePalette } from "@/hooks/usePalette";
import { usePresence } from "@/hooks/usePresence";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useToday } from "@/hooks/useToday";
import { announce } from "@/lib/announce";
import { recordActivity, recordPrayerRead } from "@/lib/db";
import { VISIT_MS, prayerVisit, recordVisit } from "@/lib/history";
import { goBackOr } from "@/lib/navigation";
import { localYmd, usePrefs } from "@/lib/prefs";
import { RULE_LABELS, isRuleId, laterRule, ruleForHour, rulePrayers, type RuleId } from "@/lib/rules";
import type { Prayer } from "@/lib/prayers";
import { EASE_OUT, motion } from "@/theme/motion";
import { hitTarget, rounded } from "@/theme/spacing";
import { face } from "@/theme/typography";

const SIDE = 22;
const GAP = 10;
const BAR = 44;

export default function PrayScreen() {
  const params = useLocalSearchParams<{ rule?: string }>();
  const [current] = useState(() => ruleForHour(new Date().getHours()));
  const rule = isRuleId(params.rule) ? params.rule : current;
  const slugs = usePrefs((state) => state.rules[rule]);
  const [marked, setMarked] = useState(false);
  const bottom = useHomeInset();
  const goBack = () => goBackOr(`/rule?rule=${rule}`);

  if (marked) return <Marked rule={rule} onDone={goBack} />;
  if (slugs.length === 0) {
    return (
      <VellumScreen bottom={bottom} side={SIDE} gap={GAP}>
        <TopBar back="My prayer rule" onBack={goBack} />
        <EmptyCard
          icon="cross"
          title="This rule has no prayers yet"
          body="Choose prayers for it from the Prayer Book."
          action={{ label: "Choose prayers", onPress: () => router.dismissTo(`/rule?rule=${rule}` as never) }}
        />
      </VellumScreen>
    );
  }
  return <Reading rule={rule} prayers={rulePrayers(slugs)} onBack={goBack} onMarked={() => setMarked(true)} />;
}

/** Where things sit in the scrolled column, measured as they are laid out. */
type Measures = { view: number; content: number; tops: number[]; end: number };

/**
 * The prayer being read. The line it is judged by sits near the top of the page, and slides
 * to the foot over the last screenful, so short prayers at the end are each reached in turn.
 */
function prayerAt(offset: number, { view, content, tops }: Measures): number {
  "worklet";
  const left = Math.max(0, content - view - offset);
  const line = offset + view * (0.3 + 0.7 * Math.max(0, 1 - left / view));
  let at = 0;
  for (let index = 1; index < tops.length; index += 1) if (tops[index] <= line) at = index;
  return at;
}

function Reading({ rule, prayers, onBack, onMarked }: { rule: RuleId; prayers: Prayer[]; onBack: () => void; onMarked: () => void }) {
  const C = usePalette();
  const reduced = useReducedMotion();
  const bottom = useHomeInset();
  const [index, setIndex] = useState(0);
  const [atEnd, setAtEnd] = useState(false);
  const [sizing, setSizing] = useState(false);
  const last = index >= prayers.length - 1;

  const scrollRef = useAnimatedRef<Animated.ScrollView>();
  const offset = useScrollOffset(scrollRef);
  const laidOut = useRef<Measures>({ view: 0, content: 0, tops: [], end: Infinity });
  const measures = useSharedValue<Measures>({ view: 0, content: 0, tops: [], end: Infinity });
  const glide = useSharedValue(0);
  const gliding = useSharedValue(false);
  /** The prayer chosen with Next prayer. It stays current until the page is scrolled away from it. */
  const chosen = useSharedValue<{ index: number; offset: number } | null>(null);

  const measure = (change: Partial<Measures>) => {
    laidOut.current = { ...laidOut.current, ...change };
    measures.value = laidOut.current;
  };

  useAnimatedReaction(
    () => (gliding.value ? glide.value : null),
    (y) => {
      if (y !== null) scrollTo(scrollRef, 0, y, false);
    },
  );

  useAnimatedReaction(
    () => {
      const now = measures.value;
      if (now.view === 0 || now.content === 0) return null;
      const pick = chosen.value;
      const held = pick !== null && (gliding.value || Math.abs(offset.value - pick.offset) < 48);
      return {
        index: held ? pick.index : prayerAt(offset.value, now),
        atEnd: offset.value + now.view - BAR - bottom > now.end + 24,
        left: pick !== null && !held,
      };
    },
    (now, was) => {
      if (now === null) return;
      if (now.left) chosen.value = null;
      if (now.index !== was?.index) runOnJS(setIndex)(now.index);
      if (now.atEnd !== was?.atEnd) runOnJS(setAtEnd)(now.atEnd);
    },
    [bottom],
  );

  const goOn = () => {
    const next = last ? null : index + 1;
    announce(next === null ? `The end of the ${name} rule` : `${prayers[next].title}, prayer ${next + 1} of ${prayers.length}`);
    runOnUI((to: number | null, still: boolean) => {
      "worklet";
      const now = measures.value;
      const target = Math.max(0, Math.min(to === null ? now.end : now.tops[to], now.content - now.view));
      if (to !== null) chosen.value = { index: to, offset: target };
      if (still) {
        scrollTo(scrollRef, 0, target, false);
        return;
      }
      glide.value = offset.value;
      gliding.value = true;
      glide.value = withTiming(target, { duration: 300, easing: EASE_OUT }, () => {
        gliding.value = false;
      });
    })(next, reduced);
  };

  const reading = prayers[index] ?? prayers[0];
  useEffect(() => {
    const timer = setTimeout(() => recordVisit(prayerVisit(reading)), VISIT_MS);
    return () => clearTimeout(timer);
  }, [reading]);

  const name = RULE_LABELS[rule].toLowerCase();
  const bar = usePresence(!atEnd, motion.fade, motion.fade);
  const barFade = useAnimatedStyle(() => ({ opacity: bar.progress.value }));
  return (
    <VellumScreen bottom={0} side={SIDE} gap={GAP}>
      <TopBar back="My prayer rule" onBack={onBack}>
        <Pill label="Aa" tone="plain" accessibilityLabel="Text size" onPress={() => setSizing(true)} />
      </TopBar>
      <View style={{ gap: 8 }}>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
          <Eyebrow>{`${name} rule`}</Eyebrow>
          <Text style={face("medium", 14, C.ink2)}>
            Prayer {index + 1} of {prayers.length}
          </Text>
        </View>
        <View aria-hidden importantForAccessibility="no-hide-descendants" accessibilityElementsHidden style={{ flexDirection: "row", gap: prayers.length > 12 ? 2 : 4 }}>
          {prayers.map((prayer, at) => (
            <Segment key={prayer.slug} filled={at <= index} />
          ))}
        </View>
      </View>
      <View style={{ flex: 1 }}>
        <ScreenScroll
          ref={scrollRef}
          side={SIDE}
          contentContainerStyle={{ gap: GAP, paddingBottom: bottom }}
          onLayout={(event) => measure({ view: event.nativeEvent.layout.height })}
          onContentSizeChange={(_width, content) => measure({ content })}
          onScrollBeginDrag={() => {
            cancelAnimation(glide);
            gliding.value = false;
          }}
        >
          {prayers.map((prayer, at) => (
            <View
              key={prayer.slug}
              onLayout={(event) => {
                const tops = [...laidOut.current.tops];
                tops[at] = event.nativeEvent.layout.y;
                measure({ tops });
              }}
              style={{ gap: GAP }}
            >
              <PrayerText prayer={prayer} number={at + 1} />
              <Divider />
            </View>
          ))}
          <View onLayout={(event) => measure({ end: event.nativeEvent.layout.y })}>
            <EndCard rule={rule} prayers={prayers} onMarked={onMarked} onDone={onBack} />
          </View>
        </ScreenScroll>
        {bar.mounted ? (
          <Animated.View
            pointerEvents={atEnd ? "none" : "auto"}
            style={[{ position: "absolute", left: 0, right: 0, bottom: 0, paddingTop: GAP, paddingBottom: bottom, backgroundColor: C.paper }, barFade]}
          >
            <View
              style={{
                minHeight: BAR,
                flexDirection: "row",
                alignItems: "center",
                gap: 8,
                paddingLeft: 14,
                paddingRight: 4,
                borderRadius: rounded.capsule,
                backgroundColor: C.paper2,
              }}
            >
              <Text style={[face("italic", 14, C.ink2), { flex: 1 }]}>{last ? "This is the last prayer" : "The rule continues in your order"}</Text>
              <Pill label={last ? "To the end" : "Next prayer"} icon="down" iconSize={15} onPress={goOn} />
            </View>
          </Animated.View>
        ) : null}
      </View>
      <TextSizeSheet open={sizing} onClose={() => setSizing(false)} sample={paragraphs(reading)[0] ?? reading.title} />
    </VellumScreen>
  );
}

function Segment({ filled }: { filled: boolean }) {
  const C = usePalette();
  const reduced = useReducedMotion();
  const shown = useSharedValue(filled ? 1 : 0);
  useEffect(() => {
    shown.value = withTiming(filled ? 1 : 0, { duration: reduced ? 0 : motion.fade, easing: EASE_OUT });
  }, [filled, reduced, shown]);
  const fill = useAnimatedStyle(() => ({ opacity: shown.value }));
  return (
    <View style={{ flex: 1, height: 5, borderRadius: rounded.capsule, backgroundColor: C.progressTrack, overflow: "hidden" }}>
      <Animated.View style={[{ flex: 1, backgroundColor: C.rubric }, fill]} />
    </View>
  );
}

function splitParagraphs(text: string | undefined): string[] {
  return (text ?? "").split(/\n\n+/).map((part) => part.trim()).filter(Boolean);
}

function paragraphs(prayer: Prayer): string[] {
  if (prayer.kind === "list" && prayer.items) return prayer.items.map((item, index) => `${index + 1}. ${item}`);
  return splitParagraphs(prayer.text);
}

function PrayerText({ prayer, number }: { prayer: Prayer; number: number }) {
  const C = usePalette();
  const size = useReadingSize(18);
  const rubricSize = useReadingSize(16);
  return (
    <>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
        <View style={{ minWidth: 28, minHeight: 28, alignItems: "center", justifyContent: "center", borderRadius: rounded.capsule, backgroundColor: C.rubric }}>
          <Text maxFontSizeMultiplier={1.5} style={face("semibold", 14, C.onRubric)}>
            {number}
          </Text>
        </View>
        <View style={{ flex: 1, gap: 1 }}>
          <Text accessibilityRole="header" style={face("medium", 22, C.ink, 1.15)}>
            {prayer.title}
          </Text>
          {prayer.subtitle ? <Text style={face("italic", 14, C.ink2)}>{prayer.subtitle}</Text> : null}
        </View>
        {prayer.bookPage ? (
          <View style={{ minHeight: 28, justifyContent: "center", paddingHorizontal: 10, borderRadius: rounded.capsule, backgroundColor: C.paper2 }}>
            <Text accessibilityLabel={`Page ${prayer.bookPage}`} style={face("mediumItalic", 13, C.ink2)}>
              p. {prayer.bookPage}
            </Text>
          </View>
        ) : null}
      </View>
      {splitParagraphs(prayer.rubric).map((paragraph, index) => (
        <Text key={`rubric-${index}`} style={face("mediumItalic", rubricSize, C.rubric, 1.35)}>
          {paragraph}
        </Text>
      ))}
      {paragraphs(prayer).map((paragraph, index) => (
        <Text key={index} style={face("regular", size, C.ink, 1.42)}>
          {paragraph}
        </Text>
      ))}
    </>
  );
}

function Divider() {
  const C = usePalette();
  return (
    <View aria-hidden style={{ flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 2 }}>
      <View style={{ flex: 1, height: 1, backgroundColor: C.rule }} />
      <Text style={face("regular", 13, C.rubric)}>✠</Text>
      <View style={{ flex: 1, height: 1, backgroundColor: C.rule }} />
    </View>
  );
}

function EndCard({ rule, prayers, onMarked, onDone }: { rule: RuleId; prayers: Prayer[]; onMarked: () => void; onDone: () => void }) {
  const C = usePalette();
  const today = localYmd(useToday());
  const already = usePrefs((state) => (state.prayedRules[today] ?? []).includes(rule));
  const markRulePrayed = usePrefs((state) => state.markRulePrayed);
  const name = `${RULE_LABELS[rule].toLowerCase()} rule`;

  const mark = async () => {
    markRulePrayed(localYmd(new Date()), rule);
    onMarked();
    announce(`${RULE_LABELS[rule]} rule marked as prayed`);
    // One line in the record for the whole rule, while each prayer still counts as read.
    for (const prayer of prayers) await recordPrayerRead(prayer.slug);
    await recordActivity("prayer", `Prayed the ${name}`);
  };

  return (
    <Card style={{ gap: GAP, padding: 13 }}>
      <Text accessibilityRole="header" style={[face("medium", 20, C.ink), { textAlign: "center" }]}>
        The end of the {name}
      </Text>
      <Text style={[face("italic", 14, C.ink2), { textAlign: "center" }]}>
        {already ? "You marked it as prayed today." : "Mark it as prayed when you have finished."}
      </Text>
      {already ? (
        <CapsuleButton label="Done" onPress={onDone} />
      ) : (
        <CapsuleButton label="Mark the rule as prayed" icon="check" haptic onPress={() => void mark()} />
      )}
      <LaterToday rule={rule} />
    </Card>
  );
}

function LaterToday({ rule }: { rule: RuleId }) {
  const C = usePalette();
  const rules = usePrefs((state) => state.rules);
  const today = localYmd(useToday());
  const prayed = usePrefs((state) => state.prayedRules[today]);
  const later = laterRule(rule, rules, prayed ?? []);
  if (!later) return null;
  return (
    <PressableScale
      accessibilityLabel={`Later today: ${later.label}`}
      accessibilityHint="Opens that rule"
      onPress={() => router.dismissTo(`/rule?rule=${later.id}` as never)}
      style={{
        alignSelf: "stretch",
        minHeight: hitTarget,
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        paddingVertical: 4,
        paddingHorizontal: 13,
        borderRadius: rounded.capsule,
        borderWidth: 1,
        borderColor: C.rule2,
        backgroundColor: C.paper,
      }}
    >
      <Icon name={later.id === "midday" ? "noon" : "moon"} color={C.ink2} stroke={1.5} />
      <Text style={[face("medium", 15, C.ink2), { flex: 1 }]}>Later today: {later.label}</Text>
      <Icon name="chevronRight" size={16} color={C.ink2} />
    </PressableScale>
  );
}

function Marked({ rule, onDone }: { rule: RuleId; onDone: () => void }) {
  const C = usePalette();
  const bottom = useHomeInset();
  const { progress } = usePresence(true, motion.fade, motion.fade);
  const fade = useAnimatedStyle(() => ({ opacity: progress.value }));
  return (
    <VellumScreen bottom={bottom} side={SIDE} gap={GAP}>
      <TopBar back="My prayer rule" onBack={onDone} />
      <Animated.View style={[{ flex: 1, justifyContent: "center" }, fade]}>
        <Card style={{ alignItems: "center", gap: 12, paddingTop: 23, paddingHorizontal: 15, paddingBottom: 15 }}>
          <View style={{ width: 56, height: 56, borderRadius: 28, backgroundColor: C.rubric, alignItems: "center", justifyContent: "center" }}>
            <Icon name="check" size={26} color={C.onRubric} />
          </View>
          <Text accessibilityRole="header" style={[face("medium", 24, C.ink, 1.15), { textAlign: "center" }]}>
            {RULE_LABELS[rule]} rule marked as prayed
          </Text>
          <Text style={[face("italic", 16, C.ink2), { textAlign: "center" }]}>Glory to God.</Text>
          <CapsuleButton label="Done" onPress={onDone} style={{ alignSelf: "stretch" }} />
          <LaterToday rule={rule} />
        </Card>
      </Animated.View>
    </VellumScreen>
  );
}
