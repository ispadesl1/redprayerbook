import { useEffect, type ReactNode } from "react";
import { Platform, Text, View, type StyleProp, type TextStyle, type ViewStyle } from "react-native";
import { CapsuleButton, Pill } from "@/components/ui/capsule";
import { Icon, type IconName } from "@/components/ui/Icon";
import { useLargeText } from "@/hooks/useLargeText";
import { usePalette } from "@/hooks/usePalette";
import { announce } from "@/lib/announce";
import { rounded } from "@/theme/spacing";
import { face, type } from "@/theme/typography";

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const C = usePalette();
  return (
    <View style={[{ backgroundColor: C.paper2, borderWidth: 1, borderColor: C.rule, borderRadius: rounded.card }, style]}>
      {children}
    </View>
  );
}

export function CardRule() {
  const C = usePalette();
  return <View style={{ height: 1, backgroundColor: C.rule }} />;
}

export function Eyebrow({ children, style }: { children: string; style?: StyleProp<TextStyle> }) {
  const C = usePalette();
  return (
    <Text accessibilityRole="header" style={[face("semibold", 11, C.rubric), { letterSpacing: 1.1, textTransform: "uppercase" }, style]}>
      {children}
    </Text>
  );
}

export function SavedNote({ children }: { children: string }) {
  const C = usePalette();
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
      <Icon name="check" size={14} color={C.ink2} stroke={1.8} />
      <Text style={[face("italic", 13, C.ink2), { flexShrink: 1 }]}>{children}</Text>
    </View>
  );
}

export const NOT_SAVED = "Not saved. There may be no room left on this device.";

/** Something that did not work, said beside the control it belongs to. */
export function Notice({ children, action }: { children: string; action?: { label: string; onPress: () => void } }) {
  const C = usePalette();
  const large = useLargeText();
  useEffect(() => {
    // An iPhone has no live regions.
    if (Platform.OS === "ios") announce(children);
  }, [children]);
  return (
    <View accessibilityLiveRegion="polite" style={{ flexDirection: "row", flexWrap: large ? "wrap" : "nowrap", alignItems: "center", gap: 8 }}>
      <Icon name="alert" size={16} color={C.rubric} />
      <Text style={[face("italic", 14, C.ink), { flexGrow: 1, flexShrink: 1, flexBasis: large ? "80%" : 0 }]}>{children}</Text>
      {action ? <Pill label={action.label} height={34} size={14} onPress={action.onPress} /> : null}
    </View>
  );
}

export function EmptyCard({
  icon,
  title,
  body,
  action,
}: {
  icon: IconName;
  title: string;
  body: string;
  action?: { label: string; icon?: IconName; onPress: () => void };
}) {
  const C = usePalette();
  return (
    <Card style={{ alignItems: "center", gap: 10, paddingTop: 23, paddingBottom: 19, paddingHorizontal: 17 }}>
      <View style={{ width: 56, height: 56, borderRadius: 28, backgroundColor: C.paper, alignItems: "center", justifyContent: "center" }}>
        <Icon name={icon} size={24} color={C.rubric} />
      </View>
      <Text accessibilityRole="header" style={[type.display22Close, { color: C.ink, textAlign: "center" }]}>
        {title}
      </Text>
      <Text style={[face("italic", 16, C.ink2, 1.35), { textAlign: "center" }]}>{body}</Text>
      {action ? (
        <CapsuleButton
          label={action.label}
          icon={action.icon}
          onPress={action.onPress}
          tone="quiet"
          height={46}
          size={16}
          style={{ alignSelf: "stretch" }}
        />
      ) : null}
    </Card>
  );
}
