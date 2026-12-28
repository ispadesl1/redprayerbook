import { useEffect, useState, type Ref } from "react";
import { Text, View, type StyleProp, type ViewStyle } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import { Icon, type IconName } from "@/components/ui/Icon";
import { PressableScale } from "@/components/ui/PressableScale";
import { onSpaceKey } from "@/components/ui/manuscript";
import { usePalette } from "@/hooks/usePalette";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { EASE_OUT, motion } from "@/theme/motion";
import { hitTarget, rounded } from "@/theme/spacing";
import { face } from "@/theme/typography";
import type { Palette } from "@/theme/colors";

/** Labels in small capsules stop growing here, so that they still fit beside their neighbors. */
const CAPSULE_TEXT_MAX = 1.6;

export type Tone = "filled" | "outlined" | "soft" | "tinted" | "quiet" | "plain" | "warning";

function toneColors(C: Palette, tone: Tone) {
  if (tone === "filled") return { fill: C.rubric, border: C.rubric, text: C.onRubric };
  if (tone === "outlined") return { fill: C.paper, border: C.rule2, text: C.rubric };
  if (tone === "soft") return { fill: C.paper2, border: C.rule2, text: C.rubric };
  if (tone === "tinted") return { fill: C.paper2, border: C.paper2, text: C.rubric };
  if (tone === "quiet") return { fill: C.paper2, border: C.rule2, text: C.ink };
  if (tone === "plain") return { fill: C.paper, border: C.rule2, text: C.ink };
  return { fill: C.paper2, border: C.rubric, text: C.rubric };
}

/** A full-width capsule for the main action of a screen, card, sheet, or dialog. */
export function CapsuleButton({
  label,
  onPress,
  tone = "filled",
  height = 52,
  size = 18,
  icon,
  iconColor,
  accessibilityLabel,
  accessibilityHint,
  haptic,
  disabled,
  style,
}: {
  label: string;
  onPress: () => void;
  tone?: Tone;
  height?: number;
  size?: number;
  icon?: IconName;
  iconColor?: string;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  haptic?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const C = usePalette();
  const colors = toneColors(C, tone);
  return (
    <PressableScale
      onPress={onPress}
      haptic={haptic}
      disabled={disabled}
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityHint={accessibilityHint}
      accessibilityState={disabled == null ? undefined : { disabled }}
      style={[
        {
          minHeight: height,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          gap: 8,
          paddingHorizontal: 20,
          paddingVertical: 6,
          borderRadius: rounded.capsule,
          borderWidth: 1,
          backgroundColor: colors.fill,
          borderColor: colors.border,
        },
        style,
      ]}
    >
      {icon ? <Icon name={icon} size={18} color={iconColor ?? colors.text} /> : null}
      <Text style={[face("semibold", size, colors.text), { flexShrink: 1, textAlign: "center" }]}>{label}</Text>
    </PressableScale>
  );
}

/** A small capsule. It is drawn shorter than 44 points but always takes a 44 point touch. */
export function Pill({
  label,
  onPress,
  tone = "outlined",
  height = 36,
  size = 15,
  icon,
  iconAfter,
  iconSize = 14,
  accessibilityLabel,
  accessibilityHint,
  selected,
  width,
  inset = [14, 14],
  style,
}: {
  label: string;
  onPress: () => void;
  tone?: Tone;
  height?: number;
  size?: number;
  icon?: IconName;
  iconAfter?: IconName;
  iconSize?: number;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  selected?: boolean;
  width?: number;
  inset?: [left: number, right: number];
  style?: StyleProp<ViewStyle>;
}) {
  const C = usePalette();
  const colors = toneColors(C, tone);
  return (
    <PressableScale
      onPress={onPress}
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityHint={accessibilityHint}
      accessibilityState={selected == null ? undefined : { selected }}
      {...(selected == null ? null : ({ "aria-pressed": selected } as object))}
      style={[{ minHeight: hitTarget, minWidth: hitTarget, justifyContent: "center", borderRadius: rounded.capsule }, style]}
    >
      <View
        style={{
          width,
          minHeight: height,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          gap: 6,
          paddingLeft: inset[0] - 1,
          paddingRight: inset[1] - 1,
          borderRadius: rounded.capsule,
          borderWidth: 1,
          backgroundColor: colors.fill,
          borderColor: colors.border,
        }}
      >
        {icon ? <Icon name={icon} size={iconSize} color={colors.text} stroke={1.8} /> : null}
        <Text numberOfLines={1} maxFontSizeMultiplier={CAPSULE_TEXT_MAX} style={[face("semibold", size, colors.text), { flexShrink: 1, textAlign: "center" }]}>
          {label}
        </Text>
        {iconAfter ? <Icon name={iconAfter} size={iconSize} color={colors.text} stroke={1.8} /> : null}
      </View>
    </PressableScale>
  );
}

export function CircleButton({
  icon,
  label,
  onPress,
  fill,
  bordered = false,
  iconSize = 18,
  iconColor,
  stroke = 1.7,
  disabled = false,
  buttonRef,
}: {
  icon: IconName;
  label: string;
  onPress: () => void;
  fill?: string;
  bordered?: boolean;
  iconSize?: number;
  iconColor?: string;
  stroke?: number;
  disabled?: boolean;
  buttonRef?: Ref<View>;
}) {
  const C = usePalette();
  const color = disabled ? C.rule2 : (iconColor ?? C.ink2);
  return (
    <PressableScale
      ref={buttonRef}
      onPress={onPress}
      disabled={disabled}
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      style={{
        width: hitTarget,
        height: hitTarget,
        alignItems: "center",
        justifyContent: "center",
        borderRadius: rounded.capsule,
        backgroundColor: fill ?? "transparent",
        borderWidth: bordered ? 1 : 0,
        borderColor: disabled ? C.rule : C.rule2,
      }}
    >
      <Icon name={icon} size={iconSize} color={color} stroke={stroke} />
    </PressableScale>
  );
}

const SEGMENT_PAD = 4;
const markerShape = { top: 3, bottom: 3, borderRadius: rounded.capsule } as const;

/** The filled capsule behind the chosen segment. It is mounted once the width is known, so it starts in place. */
function SegmentMarker({ index, width }: { index: number; width: number }) {
  const C = usePalette();
  const reduced = useReducedMotion();
  const position = useSharedValue(index);
  useEffect(() => {
    position.value = reduced ? index : withTiming(index, { duration: motion.move, easing: EASE_OUT });
  }, [index, position, reduced]);
  const place = useAnimatedStyle(() => ({ transform: [{ translateX: position.value * (width + SEGMENT_PAD) }] }), [width]);
  return (
    <Animated.View
      pointerEvents="none"
      style={[{ position: "absolute", left: SEGMENT_PAD, width, ...markerShape, backgroundColor: C.rubric }, place]}
    />
  );
}

export function Segmented<T extends string>({
  options,
  value,
  onChange,
  label,
}: {
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  label: string;
}) {
  const C = usePalette();
  const [width, setWidth] = useState(0);
  const index = Math.max(0, options.findIndex((option) => option.value === value));
  const segment = width > 0 ? (width - SEGMENT_PAD * (options.length + 1)) / options.length : 0;
  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={label}
      style={{ borderRadius: rounded.capsule, borderWidth: 1, borderColor: C.rule, backgroundColor: C.paper2 }}
    >
      <View
        onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
        style={{ minHeight: 46, flexDirection: "row", gap: SEGMENT_PAD, paddingHorizontal: SEGMENT_PAD }}
      >
        {segment > 0 ? <SegmentMarker index={index} width={segment} /> : null}
        {options.map((option) => {
          const selected = option.value === value;
          const choose = () => onChange(option.value);
          return (
            <PressableScale
              key={option.value}
              accessibilityRole="radio"
              accessibilityState={{ checked: selected, selected }}
              aria-checked={selected}
              accessibilityLabel={option.label}
              onPress={choose}
              {...({ onKeyDown: onSpaceKey(choose) } as object)}
              style={{ flex: 1, alignItems: "center", justifyContent: "center", padding: 6, borderRadius: rounded.capsule }}
            >
              {selected && segment === 0 ? (
                <View style={{ position: "absolute", left: 0, right: 0, ...markerShape, backgroundColor: C.rubric }} />
              ) : null}
              <Text
                maxFontSizeMultiplier={CAPSULE_TEXT_MAX}
                style={[face(selected ? "semibold" : "medium", 16, selected ? C.onRubric : C.ink2), { textAlign: "center" }]}
              >
                {option.label}
              </Text>
            </PressableScale>
          );
        })}
      </View>
    </View>
  );
}

const KNOB_TRAVEL = 20;

export function Switch({
  value,
  onChange,
  label,
  hint,
}: {
  value: boolean;
  onChange: (value: boolean) => void;
  label: string;
  hint?: string;
}) {
  const C = usePalette();
  const reduced = useReducedMotion();
  const on = useSharedValue(value ? 1 : 0);
  useEffect(() => {
    const target = value ? 1 : 0;
    on.value = reduced ? target : withTiming(target, { duration: motion.move, easing: EASE_OUT });
  }, [on, reduced, value]);
  const track = useAnimatedStyle(() => ({ opacity: on.value }));
  const knob = useAnimatedStyle(() => ({ transform: [{ translateX: on.value * KNOB_TRAVEL }] }));
  const toggle = () => onChange(!value);
  return (
    <PressableScale
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityHint={hint}
      accessibilityState={{ checked: value }}
      aria-checked={value}
      onPress={toggle}
      haptic
      {...({ onKeyDown: onSpaceKey(toggle) } as object)}
      style={{ width: 50, minHeight: hitTarget, justifyContent: "center", borderRadius: rounded.capsule }}
    >
      <View
        style={{
          width: 50,
          height: 30,
          justifyContent: "center",
          borderRadius: rounded.capsule,
          borderWidth: 1.5,
          borderColor: value ? C.rubric : C.ink2,
          backgroundColor: C.paper,
        }}
      >
        <Animated.View
          style={[{ position: "absolute", top: -1.5, right: -1.5, bottom: -1.5, left: -1.5, borderRadius: rounded.capsule, backgroundColor: C.rubric }, track]}
        />
        <Animated.View style={[{ width: 22, height: 22, marginLeft: 2, borderRadius: 11, backgroundColor: value ? C.onRubric : C.ink2 }, knob]} />
      </View>
    </PressableScale>
  );
}
