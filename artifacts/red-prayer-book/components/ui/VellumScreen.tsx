import type { ReactNode } from "react";
import { Text, View, useWindowDimensions } from "react-native";
import Animated, { type AnimatedRef, type AnimatedScrollViewProps } from "react-native-reanimated";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Eyebrow } from "@/components/ui/cards";
import { Icon } from "@/components/ui/Icon";
import { PressableScale } from "@/components/ui/PressableScale";
import { useFrame } from "@/components/ui/manuscript";
import { useLargeText } from "@/hooks/useLargeText";
import { usePalette } from "@/hooks/usePalette";
import { hitTarget, layout, rounded } from "@/theme/spacing";
import { face, type } from "@/theme/typography";

/** The margin on each side of the reading column. */
export const SCREEN_SIDE = 20;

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

/**
 * False on a very short screen or with large text, where controls held in place above a
 * list would leave no room to read it. The page then scrolls as a whole.
 */
export function useRoomForFixedHeader(): boolean {
  const large = useLargeText();
  return useWindowDimensions().height >= 620 && !large;
}

/** One reading column on paper, kept clear of the status bar and the screen edges. */
export function VellumScreen({
  children,
  bottom,
  side = SCREEN_SIDE,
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
  side = SCREEN_SIDE,
  contentContainerStyle,
  style,
  ref,
  ...rest
}: AnimatedScrollViewProps & { side?: number; ref?: AnimatedRef<Animated.ScrollView> }) {
  return (
    <Animated.ScrollView
      ref={ref}
      showsVerticalScrollIndicator={false}
      style={[{ flex: 1, marginHorizontal: -side }, style]}
      contentContainerStyle={[{ paddingHorizontal: side }, contentContainerStyle]}
      {...rest}
    />
  );
}

export function TopBar({
  back,
  onBack,
  title,
  children,
}: {
  back: string;
  onBack: () => void;
  /** Centered between the two sides, for a page without a large title. */
  title?: string;
  children?: ReactNode;
}) {
  const C = usePalette();
  const side = title ? { flex: 1 } : { flexShrink: 1 };
  return (
    <View style={{ minHeight: hitTarget, flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
      <View style={[side, { alignItems: "flex-start" }]}>
        <PressableScale
          onPress={onBack}
          accessibilityLabel={`Back to ${back}`}
          style={{
            minHeight: hitTarget,
            maxWidth: "100%",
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
      </View>
      {title ? (
        <Text accessibilityRole="header" style={[type.display22Bar, { color: C.ink, textAlign: "center" }]}>
          {title}
        </Text>
      ) : null}
      <View style={[title ? side : null, { flexDirection: "row", alignItems: "center", justifyContent: "flex-end", gap: 8 }]}>{children}</View>
    </View>
  );
}

export function ScreenTitle({ eyebrow, title, subtitle }: { eyebrow: string; title: string; subtitle?: string }) {
  const C = usePalette();
  return (
    <View style={{ gap: 4 }}>
      <Eyebrow>{eyebrow}</Eyebrow>
      <Text accessibilityRole="header" style={[type.display30, { color: C.ink }]}>
        {title}
      </Text>
      {subtitle ? <Text style={face("italic", 16, C.ink2)}>{subtitle}</Text> : null}
    </View>
  );
}
