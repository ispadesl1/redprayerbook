import type { ReactNode, Ref } from "react";
import { ScrollView, Text, View, type ScrollViewProps } from "react-native";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Eyebrow } from "@/components/ui/cards";
import { Icon } from "@/components/ui/Icon";
import { PressableScale } from "@/components/ui/PressableScale";
import { useFrame } from "@/components/ui/manuscript";
import { usePalette } from "@/hooks/usePalette";
import { hitTarget, layout, rounded } from "@/theme/spacing";
import { face } from "@/theme/typography";

/** Space to leave under the last control of a screen that has no tab dock. */
export function useHomeInset(): number {
  const insets = useSafeAreaInsets();
  return Math.max(insets.bottom, 16);
}

/** Space to leave under the last control of a tab screen, so it clears the dock. */
export function useDockInset(): number {
  const { wide } = useFrame();
  const dock = useBottomTabBarHeight();
  return wide ? 24 : dock + 8;
}

/** One reading column on paper, kept clear of the status bar and the screen edges. */
export function VellumScreen({
  children,
  bottom,
  side = 20,
  gap = 0,
}: {
  children: ReactNode;
  bottom: number;
  side?: number;
  gap?: number;
}) {
  const C = usePalette();
  const insets = useSafeAreaInsets();
  const { wide } = useFrame();
  return (
    <View style={{ flex: 1, backgroundColor: C.paper, paddingTop: wide ? 24 : Math.max(insets.top, 12), paddingBottom: bottom }}>
      <View style={{ flex: 1, width: "100%", maxWidth: layout.column + side * 2, alignSelf: "center", paddingHorizontal: side, gap }}>
        {children}
      </View>
    </View>
  );
}

/** Scrolls between fixed controls. It reaches the screen edges so focus rings are not cut off. */
export function ScreenScroll({
  side = 20,
  contentContainerStyle,
  style,
  ref,
  ...rest
}: ScrollViewProps & { side?: number; ref?: Ref<ScrollView> }) {
  return (
    <ScrollView
      ref={ref}
      showsVerticalScrollIndicator={false}
      style={[{ flex: 1, marginHorizontal: -side }, style]}
      contentContainerStyle={[{ paddingHorizontal: side }, contentContainerStyle]}
      {...rest}
    />
  );
}

export function TopBar({ back, onBack, children }: { back: string; onBack: () => void; children?: ReactNode }) {
  const C = usePalette();
  return (
    <View style={{ minHeight: hitTarget, flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
      <PressableScale
        onPress={onBack}
        accessibilityLabel={`Back to ${back}`}
        style={{
          minHeight: hitTarget,
          flexShrink: 1,
          flexDirection: "row",
          alignItems: "center",
          gap: 4,
          paddingLeft: 4,
          paddingRight: 12,
          borderRadius: rounded.capsule,
        }}
      >
        <Icon name="back" color={C.rubric} stroke={1.8} />
        <Text numberOfLines={1} style={[face("medium", 17, C.rubric), { flexShrink: 1 }]}>
          {back}
        </Text>
      </PressableScale>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>{children}</View>
    </View>
  );
}

export function ScreenTitle({ eyebrow, title, subtitle }: { eyebrow: string; title: string; subtitle?: string }) {
  const C = usePalette();
  return (
    <View style={{ gap: 4 }}>
      <Eyebrow>{eyebrow}</Eyebrow>
      <Text accessibilityRole="header" style={face("medium", 30, C.ink, 1.1)}>
        {title}
      </Text>
      {subtitle ? <Text style={face("italic", 16, C.ink2)}>{subtitle}</Text> : null}
    </View>
  );
}
