import { useContext } from "react";
import { Text, View, useWindowDimensions } from "react-native";
import { BottomTabBarHeightCallbackContext, type BottomTabBarProps } from "@react-navigation/bottom-tabs";
import { Icon, type IconName } from "@/components/ui/Icon";
import { PressableScale } from "@/components/ui/PressableScale";
import { onSpaceKey } from "@/components/ui/manuscript";
import { usePalette } from "@/hooks/usePalette";
import { rounded } from "@/theme/spacing";
import { face } from "@/theme/typography";

export type TabItem = {
  name: string;
  label: string;
  icon: IconName;
  /** The first page of a tab that holds a stack. Naming it gives the browser the right address. */
  first?: string;
};

type TabProps = Pick<BottomTabBarProps, "state" | "navigation"> & { tabs: TabItem[] };

const DOCK_BAR = 60;
const DOCK_TOP = 10;

export function dockHeight(bottomInset: number): number {
  return DOCK_TOP + DOCK_BAR + Math.max(bottomInset, 12);
}

/** Opens a tab. Pressing the open tab again returns it to its first page. */
export function pressTab({ state, navigation, tabs }: TabProps, index: number) {
  const route = state.routes[index];
  const event = navigation.emit({ type: "tabPress", target: route.key, canPreventDefault: true });
  if (state.index === index || event.defaultPrevented) return;
  const first = tabs.find((tab) => tab.name === route.name)?.first;
  const unopened = first !== undefined && route.state === undefined;
  navigation.navigate(route.name, unopened ? { screen: first } : route.params);
}

export function TabDock({ state, navigation, insets, tabs }: Omit<BottomTabBarProps, "descriptors"> & { tabs: TabItem[] }) {
  const C = usePalette();
  const reportHeight = useContext(BottomTabBarHeightCallbackContext);
  const { width, fontScale } = useWindowDimensions();
  const tight = width < 360 * fontScale;
  return (
    <View
      onLayout={(event) => reportHeight?.(event.nativeEvent.layout.height)}
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 0,
        paddingTop: DOCK_TOP,
        paddingHorizontal: tight ? 12 : 16,
        paddingBottom: Math.max(insets.bottom, 12),
        backgroundColor: C.paper,
      }}
    >
      <View
        accessibilityRole="tablist"
        style={{
          minHeight: DOCK_BAR,
          flexDirection: "row",
          alignItems: "stretch",
          gap: 2,
          padding: 3,
          borderRadius: rounded.capsule,
          borderWidth: 1,
          borderColor: C.rule2,
          backgroundColor: C.paper,
        }}
      >
        {state.routes.map((route, index) => {
          const tab = tabs.find((item) => item.name === route.name);
          if (!tab) return null;
          const selected = state.index === index;
          const color = selected ? C.rubric : C.ink2;
          const open = () => pressTab({ state, navigation, tabs }, index);
          return (
            <PressableScale
              key={route.key}
              accessibilityRole="tab"
              accessibilityState={{ selected }}
              aria-selected={selected}
              accessibilityLabel={tab.label}
              onPress={open}
              {...({ onKeyDown: onSpaceKey(open) } as object)}
              style={{
                flex: 1,
                alignItems: "center",
                justifyContent: "center",
                gap: 3,
                paddingVertical: 4,
                borderRadius: rounded.capsule,
                backgroundColor: selected ? C.paper2 : "transparent",
              }}
            >
              <Icon name={tab.icon} color={color} />
              <Text
                numberOfLines={1}
                adjustsFontSizeToFit
                maxFontSizeMultiplier={1.6}
                style={[face(selected ? "semibold" : "medium", 10, color), { letterSpacing: tight ? 0 : 0.7, textTransform: "uppercase" }]}
              >
                {tab.label}
              </Text>
            </PressableScale>
          );
        })}
      </View>
    </View>
  );
}
