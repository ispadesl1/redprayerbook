import { useEffect, useState } from "react";
import { Linking, Platform, Text, View } from "react-native";
import { TimeSheet } from "@/components/rule/TimeSheet";
import { Pill, Switch } from "@/components/ui/capsule";
import { Icon } from "@/components/ui/Icon";
import { useLargeText } from "@/hooks/useLargeText";
import { usePalette } from "@/hooks/usePalette";
import { fmt12 } from "@/lib/notifications";
import { reminderTime, useReminders } from "@/lib/reminders";
import { RULE_LABELS, type RuleId } from "@/lib/rules";
import { rounded } from "@/theme/spacing";
import { face } from "@/theme/typography";

/** Why a reminder could not be turned on, and what to do about it. */
export function ReminderRefused() {
  const C = usePalette();
  const web = Platform.OS === "web";
  return (
    <View accessibilityLiveRegion="polite" style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
      <Icon name="alert" size={16} color={C.rubric} />
      <Text style={[face("italic", 14, C.ink), { flex: 1 }]}>
        {web ? "Reminders need the phone app. They cannot be sent from a browser." : "Notifications are turned off for this app, so the reminder cannot be sent."}
      </Text>
      {web ? null : <Pill label="Phone settings" height={34} size={14} onPress={() => void Linking.openSettings()} />}
    </View>
  );
}

/** One rule's reminder: its time, which opens the time sheet, and its switch. */
export function ReminderRow({ rule }: { rule: RuleId }) {
  const C = usePalette();
  const { settings, refused, load, turn } = useReminders();
  const [timing, setTiming] = useState(false);
  const large = useLargeText();
  useEffect(() => {
    void load();
  }, [load]);

  const name = `${RULE_LABELS[rule]} reminder`;
  const time = settings ? reminderTime(settings, rule) : null;
  const shown = time ? fmt12(time.hour, time.minute) : "";
  return (
    <View style={{ gap: 6 }}>
      <View
        style={{
          minHeight: 50,
          flexDirection: "row",
          flexWrap: large ? "wrap" : "nowrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 8,
          paddingVertical: large ? 5 : 1,
          paddingLeft: 13,
          paddingRight: 7,
          borderRadius: large ? rounded.card : rounded.capsule,
          borderWidth: 1,
          borderColor: C.rule,
          backgroundColor: C.paper2,
        }}
      >
        <View style={{ flexGrow: 1, flexShrink: 1, flexBasis: large ? "100%" : 0, flexDirection: "row", alignItems: "center", gap: 8 }}>
          <Icon name="bell" color={C.rubric} stroke={1.6} />
          <View style={{ flex: 1, gap: 1, paddingVertical: 4 }}>
            <Text style={face("medium", 16, C.ink)}>{name}</Text>
            <Text style={face("italic", 13, C.ink2)}>Tap the time to change it</Text>
          </View>
        </View>
        {settings ? (
          <>
            <Pill
              label={shown}
              icon="clock"
              inset={[10, 12]}
              accessibilityLabel={`${name} time, ${shown}`}
              accessibilityHint="Opens the time to change it"
              onPress={() => setTiming(true)}
            />
            <Switch value={settings[rule]} onChange={(on) => void turn(rule, on)} label={name} />
          </>
        ) : null}
      </View>
      {refused === rule ? <ReminderRefused /> : null}
      <TimeSheet open={timing} onClose={() => setTiming(false)} rule={rule} />
    </View>
  );
}
