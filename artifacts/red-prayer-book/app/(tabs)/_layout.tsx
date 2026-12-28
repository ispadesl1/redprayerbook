import { Tabs } from "expo-router";
import { Pressable, Text, View } from "react-native";
import type { BottomTabBarProps } from "@react-navigation/bottom-tabs";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { usePalette } from "@/hooks/usePalette";
import { onSpaceKey, useFrame } from "@/components/ui/manuscript";
import { TabDock, dockHeight, pressTab, type TabItem } from "@/components/ui/TabDock";
import { fonts } from "@/theme/typography";
import { layout } from "@/theme/spacing";
import { formatCivilDate } from "@/lib/calendar";
import { getCurrentHour } from "@/lib/canonicalHours";

const TABS: TabItem[] = [
  { name: "index", label: "Home", icon: "home" },
  { name: "prayers", label: "Prayers", icon: "cross" },
  { name: "calendar", label: "Calendar", icon: "calendar" },
  { name: "(bible)", label: "Bible", icon: "book", first: "bible/index" },
  { name: "(you)", label: "You", icon: "person", first: "you" },
];

function ContentsRail({ state, navigation }: BottomTabBarProps) {
  const C = usePalette();
  const hour = getCurrentHour();
  return (
    <View
      style={{
        width: layout.side,
        backgroundColor: C.paper2,
        borderRightWidth: 1,
        borderRightColor: C.rule,
        paddingHorizontal: 28,
        paddingTop: 40,
        paddingBottom: 28,
      }}
    >
      <Text
        style={{
          fontFamily: fonts.medium,
          fontSize: 26,
          lineHeight: 30,
          color: C.rubric,
          fontVariant: ["small-caps"],
          letterSpacing: 0.4,
        }}
      >
        The Red Prayer Book
      </Text>
      <Text style={{ fontFamily: fonts.italic, fontSize: 15, color: C.ink2, marginTop: 6, marginBottom: 32 }}>
        A pocket prayer book for Orthodox Christians
      </Text>
      {state.routes.map((route, index) => {
        const tab = TABS.find((item) => item.name === route.name);
        if (!tab) return null;
        const active = state.index === index;
        const open = () => pressTab({ state, navigation, tabs: TABS }, index);
        return (
          <Pressable
            key={route.key}
            accessibilityRole="tab"
            aria-selected={active}
            aria-current={active ? "page" : undefined}
            onPress={open}
            {...({ onKeyDown: onSpaceKey(open) } as object)}
            style={(state) => {
              const focused = "focused" in state && Boolean((state as { focused?: boolean }).focused);
              return {
                flexDirection: "row" as const,
                alignItems: "center" as const,
                minHeight: 44,
                paddingVertical: 10,
                backgroundColor: state.pressed ? C.highlight : "transparent",
                outlineStyle: focused ? ("solid" as const) : undefined,
                outlineWidth: focused ? 2 : 0,
                outlineColor: C.rubric,
                outlineOffset: 2,
              };
            }}
          >
            <Text style={{ flex: 1, fontFamily: fonts.regular, fontSize: 19, color: active ? C.rubric : C.ink }}>
              {tab.label}
            </Text>
            {active ? <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: C.rubric }} /> : null}
          </Pressable>
        );
      })}
      <View style={{ flex: 1 }} />
      <Text style={{ fontFamily: fonts.italic, fontSize: 15, lineHeight: 22, color: C.ink2 }}>
        {formatCivilDate(new Date())}
        {"\n"}
        {hour.name}
      </Text>
    </View>
  );
}

export default function TabLayout() {
  const C = usePalette();
  const insets = useSafeAreaInsets();
  const { wide } = useFrame();

  return (
    <View style={{ flex: 1, backgroundColor: C.paper }}>
      <Tabs
        tabBar={(props) => (wide ? <ContentsRail {...props} /> : <TabDock {...props} tabs={TABS} />)}
        screenOptions={{
          headerShown: false,
          tabBarPosition: wide ? "left" : "bottom",
          tabBarStyle: { height: dockHeight(insets.bottom) },
          sceneStyle: { backgroundColor: C.paper },
        }}
      >
        {TABS.map((tab) => (
          <Tabs.Screen key={tab.name} name={tab.name} options={{ title: tab.label }} />
        ))}
      </Tabs>
    </View>
  );
}
