import { useEffect, useRef, useState, type ReactNode } from "react";
import { BackHandler, Image, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import * as Haptics from "expo-haptics";
import Animated, {
  Easing,
  ReduceMotion,
  runOnJS,
  useAnimatedStyle,
  useFrameCallback,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Path } from "react-native-svg";
import { PressableScale } from "@/components/ui/PressableScale";
import { ReminderRefused } from "@/components/rule/ReminderRow";
import { useKeyboardHeight } from "@/hooks/useKeyboardHeight";
import { usePalette } from "@/hooks/usePalette";
import { DEFAULT_SETTINGS, fmt12 } from "@/lib/notifications";
import {
  activeOnboardingSteps,
  nextStep,
  prevStep,
  resolveStep,
  skipTarget,
  stepIndex,
  type OnboardingStep,
} from "@/lib/onboarding";
import { usePrefs } from "@/lib/prefs";
import { reminderTime, useReminders } from "@/lib/reminders";
import type { RuleId } from "@/lib/rules";
import { EASE_OUT } from "@/theme/motion";
import { DISPLAY_SCALE, fonts, headlineScript } from "@/theme/typography";

const SHEET_EASE = Easing.bezier(0.32, 0.72, 0, 1);
/** Opacity fades still run when the system asks for less motion. Movement does not use this. */
const FADE = { easing: EASE_OUT, reduceMotion: ReduceMotion.Never };
const GOLD = "#C9A45C";
const STAR =
  "M12 0c.9 6.6 3.4 10.6 12 12-8.6 1.4-11.1 5.4-12 12-.9-6.6-3.4-10.6-12-12C8.6 10.6 11.1 6.6 12 0z";
const STAR8 =
  "M12 0l2 7.2 5-2.2-2.2 5L24 12l-7.2 2 2.2 5-5-2.2L12 24l-2-7.2-5 2.2 2.2-5L0 12l7.2-2-2.2-5 5 2.2z";
const STARS: readonly [number, number, number][] = [
  [-70, -96, 16],
  [-118, -50, 24],
  [-100, 4, 12],
  [-130, 40, 18],
  [-86, 78, 14],
  [66, -100, 20],
  [112, -56, 14],
  [128, -4, 24],
  [96, 40, 12],
  [100, 80, 18],
];
const STAR_DELAY = [0, 0, 40, 40, 70, 90, 90, 110, 120, 120];

const MASCOT = {
  wave: require("@/assets/onboarding/mascot/mascot-main.png"),
  rest: require("@/assets/onboarding/mascot/r2c4-resting.png"),
  restNight: require("@/assets/onboarding/mascot/r2c4-resting-night.png"),
  guide: require("@/assets/onboarding/mascot/r2c1-guiding.png"),
  guideNight: require("@/assets/onboarding/mascot/r2c1-guiding-night.png"),
  excited: require("@/assets/onboarding/mascot/r2c3-excited.png"),
  excitedNight: require("@/assets/onboarding/mascot/r2c3-excited-night.png"),
  book: require("@/assets/onboarding/mascot/r1c1-book-waving.png"),
  bookNight: require("@/assets/onboarding/mascot/r1c1-book-waving-night.png"),
} as const;

const PREVIEWS = {
  hours: {
    light: require("@/assets/onboarding/preview-hours-light.png"),
    night: require("@/assets/onboarding/preview-hours-night.png"),
  },
  prayers: {
    light: require("@/assets/onboarding/preview-prayers-light.png"),
    night: require("@/assets/onboarding/preview-prayers-night.png"),
  },
  calendar: {
    light: require("@/assets/onboarding/preview-calendar-light.png"),
    night: require("@/assets/onboarding/preview-calendar-night.png"),
  },
} as const;

type Pose = "wave" | "rest" | "guide" | "excited" | "book";
type PreviewId = keyof typeof PREVIEWS;

function successHaptic() {
  if (Platform.OS === "web") return;
  void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
}

function selectionHaptic() {
  if (Platform.OS === "web") return;
  void Haptics.selectionAsync();
}

function Title({ text, size }: { text: string; size: number }) {
  const C = usePalette();
  const script = headlineScript(text);
  const fontSize = script === "latin" ? Math.round(size * DISPLAY_SCALE) : size;
  const family =
    script === "latin" ? fonts.display : script === "slavonic" ? fonts.slavonic : script === "civil" ? fonts.civil : fonts.medium;
  const parts = text.split(/(hours of prayer|Generosity)/g);
  return (
    <Text
      accessibilityRole="header"
      maxFontSizeMultiplier={1.5}
      style={{
        fontFamily: family,
        fontSize,
        lineHeight: Math.round(fontSize * 1.22),
        letterSpacing: script === "latin" ? fontSize * -0.012 : 0,
        color: C.ink,
        textAlign: "center",
      }}
    >
      {parts.map((part, index) =>
        part === "hours of prayer" || part === "Generosity" ? (
          <Text key={index} style={{ fontFamily: fonts.mediumItalic, color: C.rubric, fontSize: Math.round(fontSize * 1.14) }}>
            {part}
          </Text>
        ) : (
          part
        ),
      )}
    </Text>
  );
}

function Italic({ children, size = 16 }: { children: string; size?: number }) {
  const C = usePalette();
  return (
    <Text maxFontSizeMultiplier={1.6} style={{ fontFamily: fonts.italic, fontSize: size, lineHeight: Math.round(size * 1.42), color: C.ink2, textAlign: "center" }}>
      {children}
    </Text>
  );
}

function PrimaryButton({ label, onPress }: { label: string; onPress: () => void }) {
  const C = usePalette();
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={{ minHeight: 52, borderRadius: 999, backgroundColor: C.rubric, alignItems: "center", justifyContent: "center", paddingHorizontal: 20 }}
    >
      <Text maxFontSizeMultiplier={1.4} style={{ color: C.onRubric, fontFamily: fonts.semibold, fontSize: 18, textAlign: "center" }}>
        {label}
      </Text>
    </PressableScale>
  );
}

function QuietButton({ label, onPress }: { label: string; onPress: () => void }) {
  const C = usePalette();
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={{
        minHeight: 52,
        borderRadius: 999,
        backgroundColor: C.paper2,
        borderWidth: 1,
        borderColor: C.rule2,
        alignItems: "center",
        justifyContent: "center",
        paddingHorizontal: 20,
      }}
    >
      <Text maxFontSizeMultiplier={1.4} style={{ color: C.ink, fontFamily: fonts.semibold, fontSize: 17, textAlign: "center" }}>
        {label}
      </Text>
    </PressableScale>
  );
}

function TextButton({ label, onPress }: { label: string; onPress: () => void }) {
  const C = usePalette();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} hitSlop={8} style={{ minHeight: 44, justifyContent: "center", alignItems: "center", paddingHorizontal: 12 }}>
      <Text maxFontSizeMultiplier={1.4} style={{ color: C.ink2, fontFamily: fonts.italic, fontSize: 15, textAlign: "center" }}>
        {label}
      </Text>
    </Pressable>
  );
}

function Mascot({ pose, width, height, intro, cheer, still }: { pose: Pose; width: number; height: number; intro?: boolean; cheer?: boolean; still: boolean }) {
  const night = usePrefs((state) => state.appearance) === "night";
  const reduced = useReducedMotion();
  const quiet = still || reduced;
  const source =
    pose === "wave"
      ? MASCOT.wave
      : pose === "rest"
        ? night
          ? MASCOT.restNight
          : MASCOT.rest
        : pose === "guide"
          ? night
            ? MASCOT.guideNight
            : MASCOT.guide
          : pose === "excited"
            ? night
              ? MASCOT.excitedNight
              : MASCOT.excited
            : night
              ? MASCOT.bookNight
              : MASCOT.book;
  const y = useSharedValue(0);
  const r = useSharedValue(0);
  const s = useSharedValue(1);
  const oy = useSharedValue(intro && !quiet ? 20 : cheer && !quiet ? 24 : 0);
  const os = useSharedValue(intro && !quiet ? 0.9 : cheer && !quiet ? 0.9 : 1);
  const oo = useSharedValue(intro ? 0 : 1);
  const idle = useFrameCallback((frame) => {
    const t = frame.timeSinceFirstFrame - 400;
    if (t < 0) return;
    if (pose === "rest") {
      y.set(-1.25 + 1.25 * Math.cos((t / 3200) * Math.PI * 2));
      r.set(0);
      s.set(1);
      return;
    }
    if (t >= 5400) {
      y.set(0);
      r.set(0);
      s.set(1);
      return;
    }
    const cycle = t % 1800;
    if (cycle > 700) {
      y.set(0);
      r.set(0);
      s.set(1);
      return;
    }
    const k = cycle / 700;
    const hop = Math.sin(Math.PI * Math.min(1, k / 0.7));
    const damp = 1 - k;
    const side = Math.floor(t / 1800) % 2 ? -1 : 1;
    y.set(-12 * (k < 0.7 ? hop : 0));
    r.set(side * 6 * Math.sin(k * Math.PI * 2) * damp);
    s.set(1 + 0.03 * Math.sin(Math.PI * k));
  }, false);
  useEffect(() => {
    if (quiet) {
      idle.setActive(false);
      oy.set(0);
      os.set(1);
      oo.set(withTiming(1, { duration: intro && !still ? 200 : 0, ...FADE }));
      return;
    }
    idle.setActive(true);
    if (pose === "rest") return;
    const stop = setTimeout(() => idle.setActive(false), 5800);
    return () => clearTimeout(stop);
  }, [idle, intro, pose, quiet, still]);
  useEffect(() => {
    if (quiet) return;
    if (cheer) {
      oy.set(withSpring(0, { duration: 420, dampingRatio: 0.5 }));
      os.set(withSpring(1, { duration: 420, dampingRatio: 0.5 }));
      return;
    }
    if (!intro) return;
    oo.set(withDelay(40, withTiming(1, { duration: 220, easing: EASE_OUT })));
    oy.set(withDelay(40, withSpring(0, { duration: 260, dampingRatio: 0.5 })));
    os.set(withDelay(40, withSpring(1, { duration: 260, dampingRatio: 0.5 })));
  }, [cheer, intro, oo, os, oy, quiet]);
  const outer = useAnimatedStyle(() => ({
    opacity: oo.get(),
    transform: [{ translateY: oy.get() }, { scale: os.get() }],
  }));
  const inner = useAnimatedStyle(() => ({
    transform: [{ translateY: y.get() }, { rotate: `${r.get()}deg` }, { scale: s.get() }],
  }));
  return (
    <Animated.View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={[{ width, height, transformOrigin: "50% 100%" }, outer]}>
      <Animated.View style={[{ width, height, transformOrigin: "50% 100%" }, inner]}>
        <Image source={source} resizeMode="contain" style={{ width, height }} />
      </Animated.View>
    </Animated.View>
  );
}

function BurstStar({ x, y, size, index, still }: { x: number; y: number; size: number; index: number; still: boolean }) {
  const night = usePrefs((state) => state.appearance) === "night";
  const reduced = useReducedMotion();
  const quiet = still || reduced;
  const length = Math.hypot(x, y) || 1;
  const ox = useSharedValue(quiet ? 0 : (-x / length) * 64);
  const oy = useSharedValue(quiet ? 0 : (-y / length) * 64);
  const scale = useSharedValue(quiet ? 1 : 0.9);
  const spin = useSharedValue(quiet ? 0 : (index % 2 ? 1 : -1) * 90);
  const opacity = useSharedValue(still ? 1 : 0);
  useEffect(() => {
    if (still) return;
    const delay = STAR_DELAY[(index * 3) % 10];
    if (reduced) {
      opacity.set(withTiming(1, { duration: 150, ...FADE }));
      return;
    }
    opacity.set(withDelay(delay, withTiming(1, { duration: 120, easing: EASE_OUT })));
    const spring = { duration: 400, dampingRatio: 0.5 };
    ox.set(withDelay(delay, withSpring(0, spring)));
    oy.set(withDelay(delay, withSpring(0, spring)));
    scale.set(withDelay(delay, withSpring(1, spring)));
    spin.set(withDelay(delay, withSpring(0, spring)));
  }, [index, opacity, ox, oy, reduced, scale, spin, still]);
  const style = useAnimatedStyle(() => ({
    opacity: opacity.get(),
    transform: [{ translateX: ox.get() }, { translateY: oy.get() }, { rotate: `${spin.get()}deg` }, { scale: scale.get() }],
  }));
  const drawn = Math.max(16, size + 3);
  return (
    <Animated.View style={[{ position: "absolute", left: x - drawn / 2, top: y - drawn / 2, width: drawn, height: drawn }, style]}>
      <Svg width={drawn} height={drawn} viewBox="0 0 24 24">
        <Path d={index % 2 ? STAR8 : STAR} fill={GOLD} stroke={night ? "none" : "rgba(58,21,24,0.45)"} strokeWidth={night ? 0 : 0.8} strokeLinejoin="round" />
      </Svg>
    </Animated.View>
  );
}

function Stars({ still }: { still: boolean }) {
  return (
    <View pointerEvents="none" style={{ position: "absolute", left: "50%", top: "50%", width: 0, height: 0 }}>
      {STARS.map(([x, y, size], index) => (
        <BurstStar key={index} x={x} y={y} size={size} index={index} still={still} />
      ))}
    </View>
  );
}

function Segment({ on, wasOn }: { on: boolean; wasOn: boolean }) {
  const C = usePalette();
  const reduced = useReducedMotion();
  const sx = useSharedValue(wasOn ? 1 : 0);
  const sy = useSharedValue(1);
  const opacity = useSharedValue(wasOn ? 1 : 0);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      if (wasOn === on) return;
    }
    if (reduced) {
      sx.set(1);
      sy.set(1);
      opacity.set(withTiming(on ? 1 : 0, { duration: 150, ...FADE }));
      return;
    }
    if (on) {
      opacity.set(1);
      sx.set(0);
      sy.set(2.2);
      sx.set(withSpring(1, { duration: 280, dampingRatio: 0.62 }));
      sy.set(withSpring(1, { duration: 280, dampingRatio: 0.62 }));
    } else {
      sx.set(withTiming(0, { duration: 150, easing: EASE_OUT }));
    }
  }, [on, opacity, reduced, sx, sy]);
  const fill = useAnimatedStyle(() => ({
    opacity: opacity.get(),
    transform: [{ scaleX: sx.get() }, { scaleY: sy.get() }],
  }));
  return (
    <View style={{ flex: 1, height: 3, borderRadius: 2, backgroundColor: C.rule, overflow: "visible" }}>
      <Animated.View style={[{ position: "absolute", left: 0, right: 0, top: 0, height: 3, borderRadius: 2, backgroundColor: C.rubric, transformOrigin: "center" }, fill]} />
    </View>
  );
}

function Progress({ step, from }: { step: OnboardingStep; from?: OnboardingStep | null }) {
  const steps = activeOnboardingSteps();
  const index = stepIndex(step);
  const previous = from == null ? index : stepIndex(from);
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel="Welcome progress"
      accessibilityValue={{ min: 1, max: steps.length, now: index + 1 }}
      {...(Platform.OS === "web" ? ({ "aria-valuemin": 1, "aria-valuemax": steps.length, "aria-valuenow": index + 1 } as object) : null)}
      style={{ flexDirection: "row", gap: 4, height: 3 }}
    >
      {steps.map((item, itemIndex) => (
        <Segment key={item} on={itemIndex <= index} wasOn={itemIndex <= previous} />
      ))}
    </View>
  );
}

function StillText({ text, color, size, weight }: { text: string; color: string; size: number; weight?: "semibold" | "regular" }) {
  const reduced = useReducedMotion();
  const opacity = useSharedValue(1);
  const [shown, setShown] = useState(text);
  const current = useRef(text);
  useEffect(() => {
    if (text === current.current) return;
    current.current = text;
    if (reduced) {
      setShown(text);
      return;
    }
    opacity.set(
      withTiming(0, { duration: 150, easing: EASE_OUT }, (finished) => {
        if (finished) {
          runOnJS(setShown)(text);
          opacity.set(withTiming(1, { duration: 200, easing: EASE_OUT }));
        }
      }),
    );
  }, [opacity, reduced, text]);
  const style = useAnimatedStyle(() => ({ opacity: opacity.get() }));
  return (
    <Animated.Text
      maxFontSizeMultiplier={1.4}
      style={[{ color, fontFamily: weight === "semibold" ? fonts.semibold : fonts.regular, fontSize: size, letterSpacing: weight === "semibold" ? 1.2 : 0 }, style]}
    >
      {shown}
    </Animated.Text>
  );
}

function Ornament() {
  const C = usePalette();
  const night = usePrefs((state) => state.appearance) === "night";
  return (
    <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, marginTop: 20 }}>
      <View style={{ width: 56, height: 1, backgroundColor: C.ornamentGold }} />
      <Text style={{ color: night ? C.ornamentGold : C.oxblood, fontSize: 13, lineHeight: 16 }}>✠</Text>
      <View style={{ width: 56, height: 1, backgroundColor: C.ornamentGold }} />
    </View>
  );
}

function Opening({ intro, still, onSkip }: { intro: boolean; still: boolean; onSkip: () => void }) {
  const C = usePalette();
  const night = usePrefs((state) => state.appearance) === "night";
  const reduced = useReducedMotion();
  const quiet = still || reduced || !intro;
  const y = useSharedValue(quiet ? 0 : 72);
  const scale = useSharedValue(quiet ? 1 : 0.92);
  const opacity = useSharedValue(intro && !still ? 0 : 1);
  useEffect(() => {
    if (!intro || still) {
      opacity.set(1);
      return;
    }
    if (reduced) {
      y.set(0);
      scale.set(1);
      opacity.set(withTiming(1, { duration: 200, ...FADE }));
      return;
    }
    opacity.set(withTiming(1, { duration: 140, easing: EASE_OUT }));
    y.set(withSpring(0, { duration: 300, dampingRatio: 0.62 }));
    scale.set(withSpring(1, { duration: 300, dampingRatio: 0.62 }));
  }, [intro, opacity, reduced, scale, still, y]);
  const panel = useAnimatedStyle(() => ({
    opacity: opacity.get(),
    transform: [{ translateY: y.get() }, { scale: scale.get() }],
  }));
  const total = activeOnboardingSteps().length;
  return (
    <Animated.View style={[{ marginHorizontal: 16, marginTop: 24, marginBottom: 22 }, panel]}>
      <View
        style={{
          backgroundColor: C.paper,
          borderRadius: 24,
          paddingTop: 16,
          paddingHorizontal: 20,
          paddingBottom: 44,
          alignItems: "center",
          borderWidth: night ? 1 : 0,
          borderColor: C.overlayEdge,
          shadowColor: "#1F1A16",
          shadowOffset: { width: 0, height: 12 },
          shadowOpacity: night ? 0.5 : 0.28,
          shadowRadius: 16,
          elevation: 8,
        }}
      >
        <View style={{ alignSelf: "stretch", gap: 8 }}>
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", minHeight: 44 }}>
            <Text style={{ color: C.ink2, fontFamily: fonts.semibold, fontSize: 11, letterSpacing: 1.2 }}>STEP 1 OF {total}</Text>
            <Pressable accessibilityRole="button" accessibilityLabel="Skip" onPress={onSkip} hitSlop={10} style={{ minHeight: 44, justifyContent: "center", paddingHorizontal: 4 }}>
              <Text style={{ color: C.ink2, fontFamily: fonts.regular, fontSize: 15 }}>Skip</Text>
            </Pressable>
          </View>
          <Progress step={1} />
        </View>
        <View style={{ marginTop: 32 }}>
          <Mascot pose="wave" width={138} height={180} intro={intro} still={still} />
        </View>
        <View style={{ marginTop: 20 }}>
          <Title text={"Keep the hours of prayer,\nwherever the day leads."} size={28} />
        </View>
        <Ornament />
        <View style={{ marginTop: 20, maxWidth: 300 }}>
          <Italic size={18}>Morning and evening prayers, the Orthodox calendar, and Scripture on one quiet page.</Italic>
        </View>
        <Text style={{ marginTop: 28, color: C.ink2, fontFamily: fonts.regular, fontSize: 12, letterSpacing: 1 }}>THE RED PRAYER BOOK</Text>
      </View>
      <View
        pointerEvents="none"
        style={{
          position: "absolute",
          left: -6,
          right: -6,
          bottom: -14,
          height: 28,
          borderRadius: 14,
          backgroundColor: C.oxblood,
          borderWidth: 1,
          borderColor: night ? C.ornamentGold : C.oxblood,
          alignItems: "center",
          justifyContent: "center",
          elevation: 9,
        }}
      >
        <View style={{ position: "absolute", left: 20, right: 20, height: 1, backgroundColor: C.ornamentGold }} />
        <View style={{ width: 8, height: 8, backgroundColor: C.ornamentGold, transform: [{ rotate: "45deg" }] }} />
      </View>
    </Animated.View>
  );
}

function DevicePreview({ which }: { which: PreviewId }) {
  const night = usePrefs((state) => state.appearance) === "night";
  return (
    <View style={{ flex: 1, minHeight: 180, alignItems: "center", justifyContent: "center", marginVertical: 8 }}>
      <View
        style={{
          width: 220,
          flex: 1,
          minHeight: 180,
          maxHeight: 460,
          borderRadius: 28,
          overflow: "hidden",
          borderWidth: 5,
          borderColor: night ? "#5C4E40" : "#1F1A16",
        }}
      >
        <Image source={night ? PREVIEWS[which].night : PREVIEWS[which].light} resizeMode="cover" style={{ width: "100%", height: "100%" }} accessibilityIgnoresInvertColors />
      </View>
    </View>
  );
}

function Reminders({ still }: { still: boolean }) {
  const C = usePalette();
  const { settings, refused, load, turn } = useReminders();
  useEffect(() => {
    void load();
  }, [load]);
  const shown = settings ?? DEFAULT_SETTINGS;
  const rows: { id: RuleId; title: string; line: (time: string) => string }[] = [
    { id: "morning", title: "Morning prayers", line: (time) => `${time} · Opens your morning rule` },
    { id: "midday", title: "Midday prayer", line: (time) => `${time} · Opens your midday rule` },
    { id: "evening", title: "Evening prayers", line: (time) => `${time} · Opens your evening rule` },
  ];
  return (
    <View style={{ alignSelf: "stretch", alignItems: "center", gap: 12 }}>
      <Mascot pose="rest" width={108} height={109} still={still} />
      <Title text={"Gentle reminders\nfor the hours"} size={28} />
      <Italic size={15.5}>Optional. Each reminder opens your prayer rule. Permission is asked only if you turn one on.</Italic>
      {rows.map((row) => {
        const time = reminderTime(shown, row.id);
        const on = shown[row.id];
        return (
          <View
            key={row.id}
            style={{
              alignSelf: "stretch",
              flexDirection: "row",
              alignItems: "center",
              gap: 12,
              paddingVertical: 14,
              paddingHorizontal: 16,
              borderRadius: 24,
              backgroundColor: C.paper2,
              borderWidth: 1,
              borderColor: on ? C.rubric : C.rule,
            }}
          >
            <View style={{ flex: 1, gap: 3 }}>
              <Text maxFontSizeMultiplier={1.4} style={{ color: C.ink, fontFamily: fonts.medium, fontSize: 18 }}>
                {row.title}
              </Text>
              <Text maxFontSizeMultiplier={1.4} style={{ color: C.ink2, fontFamily: fonts.italic, fontSize: 13.5 }}>
                {row.line(fmt12(time.hour, time.minute))}
              </Text>
            </View>
            <ReminderSwitch label={row.title} value={on} disabled={!settings} onChange={(next) => void turn(row.id, next)} />
          </View>
        );
      })}
      <Text style={{ color: C.ink2, fontFamily: fonts.regular, fontSize: 13.5, textAlign: "center" }}>Times can be adjusted any time in Settings.</Text>
      {refused ? <ReminderRefused /> : null}
    </View>
  );
}

function ReminderSwitch({ label, value, disabled, onChange }: { label: string; value: boolean; disabled: boolean; onChange: (on: boolean) => void }) {
  const C = usePalette();
  const reduced = useReducedMotion();
  const x = useSharedValue(value ? 20 : 0);
  const fill = useSharedValue(value ? 1 : 0);
  useEffect(() => {
    const duration = reduced ? 0 : 160;
    x.set(withTiming(value ? 20 : 0, { duration, easing: EASE_OUT }));
    fill.set(withTiming(value ? 1 : 0, { duration, easing: EASE_OUT }));
  }, [fill, reduced, value, x]);
  const knob = useAnimatedStyle(() => ({ transform: [{ translateX: x.get() }] }));
  const track = useAnimatedStyle(() => ({ opacity: fill.get() }));
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityState={{ checked: value, disabled }}
      {...(Platform.OS === "web" ? ({ "aria-checked": value } as object) : null)}
      disabled={disabled}
      onPress={() => onChange(!value)}
      hitSlop={8}
      style={{ width: 44, height: 44, alignItems: "center", justifyContent: "center" }}
    >
      <View style={{ width: 44, height: 24, borderRadius: 12, backgroundColor: C.rule, overflow: "hidden" }}>
        <Animated.View style={[{ ...StyleSheet.absoluteFillObject, backgroundColor: C.rubric }, track]} />
        <Animated.View style={[{ position: "absolute", left: 3, top: 3, width: 18, height: 18, borderRadius: 9, backgroundColor: value ? C.onRubric : C.paper }, knob]} />
      </View>
    </Pressable>
  );
}

function Account({ onSheet, onGuest }: { onSheet: () => void; onGuest: () => void }) {
  const C = usePalette();
  return (
    <View style={{ alignSelf: "stretch", alignItems: "center", gap: 12 }}>
      <Text style={{ color: C.rubric, fontSize: 26 }}>✛</Text>
      <Title text="Save your prayer rule" size={30} />
      <Italic size={17}>Connect an account to keep your bookmarks, reminders, and settings across devices.</Italic>
      <View style={{ alignSelf: "stretch", gap: 10, padding: 16, borderRadius: 24, backgroundColor: C.paper2, borderWidth: 1, borderColor: C.rule }}>
        <Text style={{ color: C.rubric, fontFamily: fonts.semibold, fontSize: 11, letterSpacing: 1.2 }}>ACCOUNT SYNC (PROPOSED)</Text>
        <Text style={{ color: C.ink, fontFamily: fonts.regular, fontSize: 16 }}>✛  Bookmarks and favorite prayers</Text>
        <Text style={{ color: C.ink, fontFamily: fonts.regular, fontSize: 16 }}>✛  Prayer reminder times and reading progress</Text>
        <Text style={{ color: C.ink, fontFamily: fonts.regular, fontSize: 16 }}>✛  Optional: the app still works offline on this device</Text>
        <View style={{ height: 1, backgroundColor: C.rule2 }} />
        <Italic size={13}>[Placeholder: accounts and cloud sync are not yet built in the app]</Italic>
      </View>
      <View style={{ alignSelf: "stretch", gap: 10, marginTop: 8 }}>
        <PrimaryButton label="Continue with Apple" onPress={onSheet} />
        <QuietButton label="Continue with Google" onPress={onSheet} />
        <Pressable accessibilityRole="button" accessibilityLabel="Continue with Email" onPress={onSheet} style={{ minHeight: 44, alignItems: "center", justifyContent: "center" }}>
          <Text style={{ color: C.rubric, fontFamily: fonts.semibold, fontSize: 16.5 }}>Continue with Email</Text>
        </Pressable>
        <TextButton label="Continue without an account" onPress={onGuest} />
      </View>
    </View>
  );
}

function NameStep({ name, onChange, onSubmit, still }: { name: string; onChange: (value: string) => void; onSubmit: () => void; still: boolean }) {
  const C = usePalette();
  const [focused, setFocused] = useState(false);
  return (
    <View style={{ alignSelf: "stretch", alignItems: "center", gap: 14 }}>
      <Mascot pose="guide" width={130} height={163} still={still} />
      <Title text="What should we call you?" size={31} />
      <Italic size={16.5}>Optional. Your name stays on this device and appears on the You page.</Italic>
      <View
        style={{
          alignSelf: "stretch",
          gap: 6,
          paddingVertical: 14,
          paddingHorizontal: 16,
          borderRadius: 24,
          backgroundColor: C.paper,
          borderWidth: focused ? 1.5 : 1,
          borderColor: focused ? C.rubric : C.rule,
        }}
      >
        <Text style={{ color: C.rubric, fontFamily: fonts.semibold, fontSize: 11, letterSpacing: 1.1 }}>YOUR NAME</Text>
        <TextInput
          accessibilityLabel="Your name"
          value={name}
          onChangeText={onChange}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder="Your name"
          placeholderTextColor={C.ink2}
          returnKeyType="done"
          onSubmitEditing={onSubmit}
          maxLength={60}
          autoCorrect={false}
          autoCapitalize="words"
          style={{
            minHeight: 44,
            color: C.ink,
            fontFamily: fonts.regular,
            fontSize: 22,
            padding: 0,
            ...(Platform.OS === "web" ? ({ outlineStyle: "none" } as object) : null),
          }}
        />
      </View>
    </View>
  );
}

function Success({ still }: { still: boolean }) {
  return (
    <View style={{ alignSelf: "stretch", alignItems: "center", gap: 16, paddingTop: 28 }}>
      <View>
        <Stars still={still} />
        <Mascot pose="excited" width={114} height={178} cheer={!still} still={still} />
      </View>
      <Title text={"Congrats, you just took\nthe first step."} size={30} />
      <View style={{ maxWidth: 290 }}>
        <Italic size={17.5}>Your daily rule of prayer is set up and ready on this device.</Italic>
      </View>
    </View>
  );
}

function Generosity({ still }: { still: boolean }) {
  const C = usePalette();
  return (
    <View style={{ alignSelf: "stretch", alignItems: "center", gap: 18 }}>
      <Mascot pose="book" width={129} height={168} still={still} />
      <Title text={"The Red Prayer Book\nruns on Generosity"} size={31} />
      <View style={{ width: 140, height: 1, backgroundColor: C.rule }} />
      <View style={{ alignSelf: "stretch", paddingVertical: 12, paddingHorizontal: 16, borderRadius: 24, backgroundColor: C.paper2, borderWidth: 1, borderColor: C.rule }}>
        <Italic size={16}>[Placeholder: funding statement from Andy, e.g. reader-supported or donor-funded]</Italic>
      </View>
      <Text style={{ color: C.ink2, fontFamily: fonts.regular, fontSize: 12, letterSpacing: 1 }}>THE RED PRAYER BOOK</Text>
    </View>
  );
}

function Social() {
  const C = usePalette();
  return (
    <View style={{ alignSelf: "stretch", alignItems: "center", gap: 14 }}>
      <Title text="[Placeholder: donor community headline]" size={26} />
      <Italic size={14.5}>Replace with verified copy once the app has real supporters, or remove this step.</Italic>
      <View style={{ alignSelf: "stretch", gap: 8, padding: 18, borderRadius: 24, backgroundColor: C.paper2, borderWidth: 1, borderColor: C.rule2 }}>
        <Text style={{ color: C.ink, fontFamily: fonts.semibold, fontSize: 17 }}>[Placeholder: review title]</Text>
        <Text style={{ color: GOLD, fontSize: 15, letterSpacing: 2 }}>★★★★★</Text>
        <Italic size={15.5}>[Placeholder: verified reader review quote. Do not invent reviews or borrow quotes from other apps.]</Italic>
        <View style={{ height: 1, backgroundColor: C.rule }} />
        <Text style={{ color: C.ink2, fontFamily: fonts.regular, fontSize: 14 }}>[Placeholder: reader name]</Text>
      </View>
      <Text style={{ color: C.ink, fontFamily: fonts.semibold, fontSize: 21 }}>[Placeholder: rating]</Text>
      <Text style={{ color: GOLD, fontSize: 15, letterSpacing: 2 }}>★★★★★</Text>
      <Italic size={13.5}>App Store rating (once published)</Italic>
    </View>
  );
}

function Benefit({ text }: { text: string }) {
  const C = usePalette();
  return (
    <View style={{ flexDirection: "row", alignItems: "flex-start", gap: 9 }}>
      <View style={{ width: 16, height: 16, borderRadius: 8, backgroundColor: C.rubric, alignItems: "center", justifyContent: "center", marginTop: 2 }}>
        <Text style={{ color: C.onRubric, fontSize: 10, fontFamily: fonts.bold }}>✓</Text>
      </View>
      <Text style={{ flex: 1, color: C.ink, fontFamily: fonts.regular, fontSize: 14.5, lineHeight: 19 }}>{text}</Text>
    </View>
  );
}

function Group({ title, lines }: { title: string; lines: string[] }) {
  const C = usePalette();
  return (
    <View style={{ alignSelf: "stretch", gap: 6, paddingVertical: 11, paddingHorizontal: 14, borderRadius: 24, backgroundColor: C.paper2, borderWidth: 1, borderColor: C.rule }}>
      <Text style={{ color: C.rubric, fontFamily: fonts.semibold, fontSize: 10, letterSpacing: 1.2 }}>{title}</Text>
      {lines.map((line) => (
        <Benefit key={line} text={line} />
      ))}
    </View>
  );
}

function Benefits() {
  const C = usePalette();
  return (
    <View style={{ alignSelf: "stretch", alignItems: "center", gap: 10 }}>
      <Text style={{ color: C.rubric, fontSize: 22 }}>✠</Text>
      <Title text={"Everything you need for\ndaily prayer"} size={25} />
      <Text style={{ color: C.ink2, fontFamily: fonts.regular, fontSize: 13.5, textAlign: "center" }}>Donations support the Red Prayer Book</Text>
      <Group title="PRAYER & THE HOURS" lines={["All seven canonical hours, tracked daily", "Complete prayers of the book and printed pages", "Personal prayer intentions and saved bookmarks"]} />
      <Group title="CALENDAR & SCRIPTURE" lines={["Orthodox calendar, daily saints, and fasting guide", "Daily Scripture readings and full Bible reader", "Gentle reminders for morning, midday, and evening"]} />
      <Group title="YOUR SUPPORT" lines={["All prayers stay available to everyone", "Calendar and Scripture stay available to everyone", "Donations support the app"]} />
      <Text style={{ color: C.ink2, fontFamily: fonts.regular, fontSize: 13, textAlign: "center" }}>✓  [Placeholder: cancel anytime / billing terms]</Text>
      <Text style={{ color: C.ink2, fontFamily: fonts.regular, fontSize: 11.5, textAlign: "center" }}>
        Terms [placeholder]{"\u00a0|\u00a0"}Privacy [placeholder]{"\u00a0|\u00a0"}Restore [placeholder]
      </Text>
    </View>
  );
}

function PlanCard({
  selected,
  title,
  detail,
  price,
  banner,
  onPress,
}: {
  selected: boolean;
  title: string;
  detail: string;
  price: string;
  banner?: string;
  onPress: () => void;
}) {
  const C = usePalette();
  const reduced = useReducedMotion();
  const scale = useSharedValue(1);
  const fill = useSharedValue(selected ? 1 : 0);
  const check = useSharedValue(selected ? 1 : 0);
  const checkScale = useSharedValue(1);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (reduced) {
      fill.set(withTiming(selected ? 1 : 0, { duration: 150, ...FADE }));
      check.set(withTiming(selected ? 1 : 0, { duration: 120, ...FADE }));
      checkScale.set(1);
      return;
    }
    fill.set(withTiming(selected ? 1 : 0, { duration: 150, easing: EASE_OUT }));
    if (selected) {
      scale.set(0.96);
      scale.set(withSpring(1, { duration: 260, dampingRatio: 0.62 }));
      check.set(0);
      checkScale.set(0.9);
      check.set(withSpring(1, { duration: 260, dampingRatio: 0.5 }));
      checkScale.set(withSpring(1, { duration: 260, dampingRatio: 0.5 }));
    } else {
      check.set(withTiming(0, { duration: 120, easing: EASE_OUT }));
    }
  }, [check, checkScale, fill, reduced, scale, selected]);
  const card = useAnimatedStyle(() => ({ transform: [{ scale: scale.get() }] }));
  const wash = useAnimatedStyle(() => ({ opacity: fill.get() }));
  const ring = useAnimatedStyle(() => ({ opacity: fill.get() }));
  const mark = useAnimatedStyle(() => ({ opacity: check.get(), transform: [{ scale: checkScale.get() }] }));
  return (
    <Animated.View style={card}>
      <Pressable
        accessibilityRole="radio"
        accessibilityState={{ checked: selected, selected }}
        {...(Platform.OS === "web" ? ({ "aria-checked": selected } as object) : null)}
        accessibilityLabel={`${title}. ${detail}. ${price.replace("\n", " ")}`}
        onPress={onPress}
        style={{ borderRadius: 24, overflow: "hidden", backgroundColor: C.paper2, borderWidth: 1, borderColor: C.rule }}
      >
        <Animated.View pointerEvents="none" style={[{ ...StyleSheet.absoluteFillObject, backgroundColor: C.paper }, wash]} />
        <Animated.View pointerEvents="none" style={[{ ...StyleSheet.absoluteFillObject, borderRadius: 24, borderWidth: 2, borderColor: C.rubric }, ring]} />
        {banner ? (
          <View style={{ height: 26, backgroundColor: C.rubric, alignItems: "center", justifyContent: "center" }}>
            <Text style={{ color: C.onRubric, fontFamily: fonts.semibold, fontSize: 10.5, letterSpacing: 1.3 }}>{banner}</Text>
          </View>
        ) : null}
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8, paddingVertical: 14, paddingHorizontal: 14 }}>
          <View style={{ width: 22, height: 22, borderRadius: 11, borderWidth: 1.5, borderColor: C.rule2, alignItems: "center", justifyContent: "center" }}>
            <Animated.View style={[{ position: "absolute", inset: 0, borderRadius: 11, backgroundColor: C.rubric, alignItems: "center", justifyContent: "center" }, mark]}>
              <Svg width={12} height={12} viewBox="0 0 12 12">
                <Path d="M2.5 6.2l2.4 2.4 4.6-5" fill="none" stroke={C.onRubric} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
              </Svg>
            </Animated.View>
          </View>
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={{ color: C.ink, fontFamily: fonts.semibold, fontSize: 17.5 }}>{title}</Text>
            <Text style={{ color: C.ink2, fontFamily: fonts.italic, fontSize: 13.5 }}>{detail}</Text>
          </View>
          <Text style={{ color: C.ink, fontFamily: fonts.semibold, fontSize: 13.5, textAlign: "right" }}>{price}</Text>
        </View>
      </Pressable>
    </Animated.View>
  );
}

function Plans({ selected, onSelect }: { selected: 0 | 1; onSelect: (index: 0 | 1) => void }) {
  const C = usePalette();
  const choose = (index: 0 | 1) => {
    if (index === selected) return;
    selectionHaptic();
    onSelect(index);
  };
  return (
    <View style={{ alignSelf: "stretch", gap: 12 }}>
      <View style={{ alignItems: "center", gap: 4 }}>
        <Text style={{ color: C.rubric, fontSize: 18 }}>✛</Text>
        <Title text="Choose your donation gift" size={27} />
      </View>
      <View accessibilityRole="radiogroup" style={{ gap: 12 }}>
        <PlanCard
          selected={selected === 0}
          banner="MOST POPULAR"
          title="Annual donation"
          detail="[Placeholder: $XX.XX billed yearly]"
          price={"[Placeholder]\nper day"}
          onPress={() => choose(0)}
        />
        <PlanCard
          selected={selected === 1}
          title="Weekly or monthly gift"
          detail="[Placeholder: $X.XX billed weekly/monthly]"
          price={"[Placeholder]\nper day"}
          onPress={() => choose(1)}
        />
      </View>
      <View style={{ gap: 8, padding: 16, borderRadius: 24, backgroundColor: C.paper2, borderWidth: 1, borderColor: C.rule }}>
        <Text style={{ color: C.ink, fontFamily: fonts.semiboldItalic, fontSize: 19 }}>A Note from the Creator</Text>
        <Text style={{ color: C.ink2, fontFamily: fonts.regular, fontSize: 14, lineHeight: 20 }}>
          [Placeholder: personal note from Andy explaining how gifts support the Red Prayer Book and keep daily prayer accessible.]
        </Text>
        <Text style={{ color: C.ink, fontFamily: fonts.italic, fontSize: 14, lineHeight: 20 }}>
          "He which soweth sparingly shall reap also sparingly; and he which soweth bountifully shall reap also bountifully." (2 Corinthians 9:6, KJV)
        </Text>
      </View>
      <Text style={{ color: C.ink2, fontFamily: fonts.regular, fontSize: 13.5, textAlign: "center" }}>✓  [Placeholder: cancel anytime / billing terms]</Text>
    </View>
  );
}

function AccountSheet({ open, onClose, onContinue }: { open: boolean; onClose: () => void; onContinue: () => void }) {
  const C = usePalette();
  const reduced = useReducedMotion();
  const keyboard = useKeyboardHeight();
  const y = useSharedValue(780);
  const scrim = useSharedValue(0);
  useEffect(() => {
    if (!open) return;
    y.set(reduced ? 0 : 780);
    scrim.set(0);
    if (reduced) {
      scrim.set(withTiming(1, { duration: 200, ...FADE }));
      return;
    }
    scrim.set(withTiming(1, { duration: 200, easing: EASE_OUT }));
    y.set(withTiming(0, { duration: 280, easing: SHEET_EASE }));
  }, [open, reduced, scrim, y]);
  const dim = useAnimatedStyle(() => ({ opacity: scrim.get() }));
  const panel = useAnimatedStyle(() => ({ transform: [{ translateY: y.get() }] }));
  if (!open) return null;
  const dismiss = (then: () => void) => {
    if (reduced) {
      scrim.set(withTiming(0, { duration: 200, ...FADE }, (done) => done && runOnJS(then)()));
      return;
    }
    scrim.set(withTiming(0, { duration: 200, easing: EASE_OUT }));
    y.set(withTiming(780, { duration: 220, easing: EASE_OUT }, (done) => done && runOnJS(then)()));
  };
  return (
    <View style={[StyleSheet.absoluteFill, { zIndex: 8 }]}>
      <Animated.View style={[{ ...StyleSheet.absoluteFillObject, backgroundColor: C.scrim }, dim]}>
        <Pressable accessibilityLabel="Close" style={StyleSheet.absoluteFill} onPress={() => dismiss(onClose)} />
      </Animated.View>
      <Animated.View
        style={[
          {
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 0,
            top: 72,
            backgroundColor: C.paper,
            borderTopLeftRadius: 32,
            borderTopRightRadius: 32,
            borderWidth: 1,
            borderColor: C.overlayEdge,
            paddingHorizontal: 24,
            paddingTop: 20,
            paddingBottom: 34 + keyboard,
          },
          panel,
        ]}
      >
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ gap: 22, flexGrow: 1 }}>
          <Pressable accessibilityRole="button" accessibilityLabel="Close" onPress={() => dismiss(onClose)} style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: C.paper2, borderWidth: 1, borderColor: C.rule, alignItems: "center", justifyContent: "center" }}>
            <Text style={{ color: C.ink, fontSize: 18 }}>✕</Text>
          </Pressable>
          <View style={{ alignItems: "center", gap: 8 }}>
            <Title text="Create your account" size={30} />
            <Italic size={16.5}>Enter your details to get started</Italic>
          </View>
          <Field label="NAME" placeholder="Your name" />
          <Field label="EMAIL" placeholder="name@example.com" keyboard="email-address" />
          <Italic size={13.5}>[Placeholder: email sign-up and password or magic-link auth are not yet built in the app]</Italic>
          <View style={{ flex: 1 }} />
          <PrimaryButton label="Continue →" onPress={() => dismiss(onContinue)} />
        </ScrollView>
      </Animated.View>
    </View>
  );
}

function Field({ label, placeholder, keyboard }: { label: string; placeholder: string; keyboard?: "email-address" }) {
  const C = usePalette();
  return (
    <View style={{ gap: 6 }}>
      <Text style={{ color: C.rubric, fontFamily: fonts.semibold, fontSize: 11, letterSpacing: 1.1 }}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        placeholder={placeholder}
        placeholderTextColor={C.ink2}
        keyboardType={keyboard}
        autoCapitalize="none"
        style={{
          minHeight: 50,
          borderRadius: 16,
          borderWidth: 1,
          borderColor: C.rule,
          backgroundColor: C.paper,
          paddingHorizontal: 14,
          color: C.ink,
          fontFamily: fonts.regular,
          fontSize: 18,
          ...(Platform.OS === "web" ? ({ outlineStyle: "none" } as object) : null),
        }}
      />
    </View>
  );
}

function stepBody(
  step: OnboardingStep,
  still: boolean,
  name: string,
  setName: (value: string) => void,
  plan: 0 | 1,
  setPlan: (index: 0 | 1) => void,
  onSheet: () => void,
  onGuest: () => void,
  onSkip: () => void,
  onBegin: () => void,
): ReactNode {
  if (step === 1) return <Opening intro={false} still={still} onSkip={onSkip} />;
  if (step === 2)
    return (
      <View style={{ flex: 1, alignSelf: "stretch", alignItems: "center", gap: 8 }}>
        <Title text={"Pray the hours\nas the day unfolds"} size={26} />
        <Italic>Open the current hour, read slowly, and mark each one kept.</Italic>
        <DevicePreview which="hours" />
      </View>
    );
  if (step === 3)
    return (
      <View style={{ flex: 1, alignSelf: "stretch", alignItems: "center", gap: 8 }}>
        <Title text={"Every prayer of the book,\npage by page"} size={26} />
        <Italic>Read the Trisagion, Psalms, and Creed, or turn the printed pages.</Italic>
        <DevicePreview which="prayers" />
      </View>
    );
  if (step === 4)
    return (
      <View style={{ flex: 1, alignSelf: "stretch", alignItems: "center", gap: 8 }}>
        <Title text={"Today's saint, fast,\nand daily readings"} size={26} />
        <Italic>Follow the Orthodox calendar, fasting guide, and Bible in one place.</Italic>
        <DevicePreview which="calendar" />
      </View>
    );
  if (step === 5) return <Reminders still={still} />;
  if (step === 6) return <Account onSheet={onSheet} onGuest={onGuest} />;
  if (step === 7) return <NameStep name={name} onChange={setName} onSubmit={onBegin} still={still} />;
  if (step === 8) return <Success still={still} />;
  if (step === 9) return <Generosity still={still} />;
  if (step === 10) return <Social />;
  if (step === 11) return <Benefits />;
  return <Plans selected={plan} onSelect={setPlan} />;
}

/** Back row, the gap under it, and the progress bar. The scroll clears this when the header overlays it. */
const CHROME_BLOCK = 55;
const CONTINUE_BLOCK = 52;

type Pane = {
  id: number;
  step: OnboardingStep;
  direction: 1 | -1;
  intro: boolean;
  enter: boolean;
};

/**
 * One mounted step. It stays absolutely filled in the same stage, so leaving does not remount it
 * or move it. The header and the pinned Continue live outside this view.
 */
function StepPane({
  id,
  step,
  live,
  enter,
  direction,
  still,
  onDone,
  children,
}: {
  id: number;
  step: OnboardingStep;
  live: boolean;
  enter: boolean;
  direction: 1 | -1;
  still: boolean;
  onDone: (id: number) => void;
  children: ReactNode;
}) {
  const reduced = useReducedMotion();
  const quiet = still || reduced;
  const opacity = useSharedValue(enter && !still ? 0 : 1);
  const y = useSharedValue(enter && !quiet ? (direction > 0 ? 12 : -8) : 0);
  const scale = useSharedValue(enter && !quiet ? (direction > 0 ? 0.96 : 1.03) : 1);
  const leaveDir = useRef(direction);
  leaveDir.current = direction;
  const done = useRef(onDone);
  done.current = onDone;
  useEffect(() => {
    if (!enter || still) return;
    if (reduced) {
      y.set(0);
      scale.set(1);
      opacity.set(withTiming(1, { duration: 150, ...FADE }));
      return;
    }
    opacity.set(withTiming(1, { duration: 160, easing: EASE_OUT }));
    y.set(withTiming(0, { duration: 240, easing: EASE_OUT }));
    scale.set(withTiming(1, { duration: 240, easing: EASE_OUT }));
  }, [enter, opacity, reduced, scale, still, y]);
  useEffect(() => {
    if (live) return;
    const notify = () => done.current(id);
    if (still) {
      notify();
      return;
    }
    const finish = (finished?: boolean) => {
      if (finished) runOnJS(notify)();
    };
    if (reduced) {
      opacity.set(withTiming(0, { duration: 150, ...FADE }, finish));
      return;
    }
    opacity.set(withTiming(0, { duration: 180, easing: EASE_OUT }, finish));
    scale.set(withTiming(leaveDir.current > 0 ? 0.97 : 1.02, { duration: 180, easing: EASE_OUT }));
  }, [id, live, opacity, reduced, scale, still]);
  const style = useAnimatedStyle(() => ({
    opacity: opacity.get(),
    transform: [{ translateY: y.get() }, { scale: scale.get() }],
  }));
  const phase = live ? "live" : "leave";
  return (
    <Animated.View
      pointerEvents={live ? "auto" : "none"}
      testID={`onboarding-pane-${step}`}
      {...(Platform.OS === "web" ? ({ dataSet: { phase, step: String(step) } } as object) : null)}
      style={[StyleSheet.absoluteFill, { zIndex: live ? 1 : 2 }, style]}
    >
      {children}
    </Animated.View>
  );
}

function headerLabel(step: OnboardingStep): string {
  if (step === 7 || step === 8) return `STEP ${stepIndex(step) + 1} OF ${activeOnboardingSteps().length}`;
  if (step >= 11) return "Not now";
  return "Skip";
}

/** Continue sits in its own row on these steps, so it can stay put while the copy moves. */
function pinnedContinue(step: OnboardingStep): boolean {
  return step <= 4 || step >= 8;
}

function StepChrome({
  step,
  from,
  appear,
  onBack,
  onSkip,
}: {
  step: OnboardingStep;
  from: OnboardingStep | null;
  appear: boolean;
  onBack: () => void;
  onSkip: () => void;
}) {
  const C = usePalette();
  const opacity = useSharedValue(appear ? 0 : 1);
  useEffect(() => {
    if (appear) opacity.set(withTiming(1, { duration: 200, ...FADE }));
  }, [appear, opacity]);
  const style = useAnimatedStyle(() => ({ opacity: opacity.get() }));
  const right = headerLabel(step);
  return (
    <Animated.View style={[{ paddingHorizontal: 24, gap: 8 }, style]}>
      <View style={{ minHeight: 44, flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
        <Pressable accessibilityRole="button" accessibilityLabel="Back" onPress={onBack} hitSlop={8} style={{ minHeight: 44, justifyContent: "center", paddingRight: 12 }}>
          <StillText text="‹ Back" color={C.rubric} size={15} />
        </Pressable>
        {step === 7 || step === 8 ? (
          <StillText text={right} color={C.ink2} size={11} weight="semibold" />
        ) : (
          <Pressable accessibilityRole="button" accessibilityLabel={right} onPress={onSkip} hitSlop={8} style={{ minHeight: 44, justifyContent: "center", paddingLeft: 12 }}>
            <StillText text={right} color={C.ink2} size={15} />
          </Pressable>
        )}
      </View>
      <Progress step={step} from={from} />
    </Animated.View>
  );
}

export function OnboardingFlow() {
  const params = useLocalSearchParams<{ step?: string; still?: string }>();
  const still = __DEV__ && params.still === "1";
  const requested = Number(params.step);
  const initial = resolveStep(requested === 0 || Number.isNaN(requested) ? 1 : requested);
  const C = usePalette();
  const night = usePrefs((state) => state.appearance) === "night";
  const savedName = usePrefs((state) => state.displayName);
  const insets = useSafeAreaInsets();
  const keyboard = useKeyboardHeight();
  const completeOnboarding = usePrefs((state) => state.completeOnboarding);
  const [step, setStep] = useState<OnboardingStep>(initial);
  const [from, setFrom] = useState<OnboardingStep | null>(null);
  const [panes, setPanes] = useState<Pane[]>([{ id: 0, step: initial, direction: 1, intro: initial === 1, enter: false }]);
  const [name, setName] = useState(savedName);
  const [nameChosen, setNameChosen] = useState(savedName.trim().length > 0);
  const [plan, setPlan] = useState<0 | 1>(0);
  const [sheet, setSheet] = useState(false);
  const direction = useRef<1 | -1>(1);
  const generation = useRef(0);
  const intro = useRef(initial === 1);
  const celebrated = useRef<OnboardingStep | null>(null);
  const arrivedAt = useRef(Date.now());
  const fresco = useSharedValue(initial === 1 ? 1 : 0);
  const reduced = useReducedMotion();
  const playIntro = initial === 1 && !still && !reduced;
  const foot = useSharedValue(playIntro ? 16 : 0);
  const footOpacity = useSharedValue(playIntro ? 0 : 1);

  useEffect(() => {
    if (!playIntro) return;
    footOpacity.set(withDelay(60, withTiming(1, { duration: 160, ...FADE })));
    foot.set(withDelay(60, withSpring(0, { duration: 240, dampingRatio: 0.62 })));
  }, [foot, footOpacity, playIntro]);

  useEffect(() => {
    const target = step === 1 ? 1 : 0;
    if (fresco.get() === target) return;
    fresco.set(withTiming(target, { duration: reduced ? 200 : step === 1 ? 200 : 240, ...FADE }));
  }, [fresco, reduced, step]);

  useEffect(() => {
    arrivedAt.current = Date.now();
    if (step !== 8 || celebrated.current === 8 || still) return;
    celebrated.current = 8;
    successHaptic();
  }, [step, still]);

  useEffect(() => {
    router.setParams({ step: String(step) });
  }, [step]);

  const frescoStyle = useAnimatedStyle(() => ({ opacity: fresco.get() }));
  const footStyle = useAnimatedStyle(() => ({ opacity: footOpacity.get(), transform: [{ translateY: foot.get() }] }));

  const finish = (choice: string | null) => {
    completeOnboarding(choice === null ? undefined : choice);
    router.replace("/(tabs)");
  };

  const go = (next: OnboardingStep | "done", choice: string | null = nameChosen ? name.trim() : null) => {
    if (next === "done") {
      if (Date.now() - arrivedAt.current < 150) return;
      finish(choice);
      return;
    }
    const steps = activeOnboardingSteps();
    direction.current = steps.indexOf(next) >= steps.indexOf(step) ? 1 : -1;
    if (step === 1) intro.current = false;
    const id = ++generation.current;
    setFrom(step);
    setPanes((list) => {
      const current = list[list.length - 1];
      const nextPane: Pane = { id, step: next, direction: direction.current, intro: false, enter: true };
      return current ? [current, nextPane] : [nextPane];
    });
    setStep(next);
  };

  const dropPane = (id: number) => setPanes((list) => (list.length < 2 ? list : list.filter((pane) => pane.id !== id)));

  const goRef = useRef(go);
  goRef.current = go;
  const stepRef = useRef(step);
  stepRef.current = step;
  const sheetRef = useRef(sheet);
  sheetRef.current = sheet;
  useEffect(() => {
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      if (sheetRef.current) {
        setSheet(false);
        return true;
      }
      const previous = prevStep(stepRef.current);
      if (!previous) return false;
      goRef.current(previous);
      return true;
    });
    return () => sub.remove();
  }, []);

  const onSkip = () => go(skipTarget(step));
  const onContinue = () => {
    if (step === 7) setNameChosen(true);
    go(nextStep(step), step === 7 ? name.trim() : nameChosen ? name.trim() : null);
  };
  const onWithoutName = () => {
    setName("");
    setNameChosen(true);
    go(nextStep(7), "");
  };

  const bodyFor = (pane: Pane) =>
    pane.step === 1 && pane.intro ? (
      <Opening intro still={still} onSkip={onSkip} />
    ) : (
      stepBody(
        pane.step,
        still,
        name,
        setName,
        plan,
        setPlan,
        () => setSheet(true),
        () => go(resolveStep(7), nameChosen ? name.trim() : null),
        onSkip,
        onContinue,
      )
    );

  const insetPad = Math.max(insets.bottom, 16);
  const liveId = panes[panes.length - 1]?.id;

  return (
    <View style={{ flex: 1, backgroundColor: C.paper, alignItems: "center" }}>
      <View style={{ flex: 1, width: "100%", maxWidth: 480 }}>
        <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, frescoStyle]}>
          <Image source={require("@/assets/onboarding/fresco-sky.jpg")} resizeMode="cover" style={{ width: "100%", height: "100%" }} />
          {night ? <View style={[StyleSheet.absoluteFill, { backgroundColor: "rgba(20,14,10,0.58)" }]} /> : null}
        </Animated.View>
        <View style={{ flex: 1, paddingTop: Math.max(insets.top, 12), paddingBottom: keyboard }}>
          <View style={{ flex: 1 }}>
            {panes.map((pane) => {
              const live = pane.id === liveId;
              const pinned = pinnedContinue(pane.step);
              const centered = pane.step >= 5 && pane.step <= 10;
              return (
                <StepPane
                  key={pane.id}
                  id={pane.id}
                  step={pane.step}
                  live={live}
                  enter={pane.enter}
                  direction={live ? pane.direction : direction.current}
                  still={still}
                  onDone={dropPane}
                >
                  <ScrollView
                    testID="onboarding-scroll"
                    keyboardShouldPersistTaps="handled"
                    contentContainerStyle={{
                      flexGrow: 1,
                      paddingHorizontal: pane.step === 1 ? 0 : 24,
                      paddingTop: pane.step === 1 ? 8 : CHROME_BLOCK + 18,
                      paddingBottom: pinned ? 8 + CONTINUE_BLOCK + insetPad : insetPad,
                    }}
                  >
                    <View style={{ flexGrow: 1, alignSelf: "stretch", justifyContent: centered ? "center" : "flex-start" }}>
                      <View
                        testID="onboarding-mark"
                        collapsable={false}
                        {...(Platform.OS === "web" ? ({ dataSet: { mark: String(pane.step), phase: live ? "live" : "leave" } } as object) : null)}
                      >
                        {bodyFor(pane)}
                      </View>
                    </View>
                    {pane.step === 6 || pinned ? null : (
                      <View style={{ gap: 8, marginTop: 16, opacity: live ? 1 : 0 }} pointerEvents={live ? "auto" : "none"}>
                        <PrimaryButton label={pane.step === 7 ? "Begin" : "Continue"} onPress={onContinue} />
                        {pane.step === 5 ? <TextButton label="Skip for now" onPress={onContinue} /> : null}
                        {pane.step === 7 ? <TextButton label="Continue without a name" onPress={onWithoutName} /> : null}
                      </View>
                    )}
                  </ScrollView>
                </StepPane>
              );
            })}
            {step === 1 ? null : (
              <View style={{ position: "absolute", top: 0, left: 0, right: 0, zIndex: 3 }} pointerEvents="box-none" testID="onboarding-chrome">
                <StepChrome
                  step={step}
                  from={from}
                  appear={from === 1}
                  onBack={() => {
                    const previous = prevStep(step);
                    if (previous) go(previous);
                  }}
                  onSkip={onSkip}
                />
              </View>
            )}
            {pinnedContinue(step) ? (
              <Animated.View
                testID="onboarding-continue"
                pointerEvents="box-none"
                style={[{ position: "absolute", left: 0, right: 0, bottom: 0, zIndex: 3, paddingHorizontal: 24, paddingBottom: insetPad }, step === 1 && playIntro ? footStyle : null]}
              >
                <PrimaryButton label="Continue" onPress={onContinue} />
              </Animated.View>
            ) : null}
          </View>
        </View>
        <AccountSheet
          open={sheet}
          onClose={() => setSheet(false)}
          onContinue={() => {
            setSheet(false);
            go(resolveStep(7), nameChosen ? name.trim() : null);
          }}
        />
      </View>
    </View>
  );
}
