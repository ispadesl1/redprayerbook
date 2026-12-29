import { useEffect, useState } from "react";
import { Text, View } from "react-native";
import { ReminderRefused } from "@/components/rule/ReminderRow";
import { TimeSteppers } from "@/components/rule/TimeSheet";
import { CapsuleButton, Pill, Switch } from "@/components/ui/capsule";
import { Card, CardRule, NOT_SAVED, Notice } from "@/components/ui/cards";
import { ChoiceRow } from "@/components/ui/ChoiceRow";
import { Sheet } from "@/components/ui/Sheet";
import { usePalette } from "@/hooks/usePalette";
import { CALENDAR_CREDIT } from "@/lib/calendar";
import { fmt12 } from "@/lib/notifications";
import { usePrefs } from "@/lib/prefs";
import { CALENDAR_NAMES } from "@/lib/readings";
import { reminderTime, useReminders } from "@/lib/reminders";
import { RULE_IDS, RULE_LABELS, type RuleId } from "@/lib/rules";
import { face } from "@/theme/typography";

type SheetProps = { open: boolean; onClose: () => void };

/** The three rule reminders. Tapping a time turns the sheet to that time and back. */
export function RemindersSheet({ open, onClose }: SheetProps) {
  const C = usePalette();
  const { settings, refused, unsaved, load, turn } = useReminders();
  const [timing, setTiming] = useState<RuleId | null>(null);
  useEffect(() => {
    if (open) void load();
  }, [load, open]);
  const close = () => {
    setTiming(null);
    onClose();
  };
  return (
    <Sheet
      open={open}
      onClose={close}
      title={timing ? `${RULE_LABELS[timing]} reminder` : "Prayer reminders"}
      footer={<CapsuleButton label={timing ? "Back to reminders" : "Done"} onPress={timing ? () => setTiming(null) : close} />}
    >
      {!settings ? null : timing ? (
        <TimeSteppers rule={timing} settings={settings} />
      ) : (
        <>
          <Text style={face("italic", 14, C.ink2)}>
            A reminder opens that rule. Permission is asked only when a reminder is turned on.
          </Text>
          <Card style={{ backgroundColor: C.paper, paddingVertical: 1, paddingLeft: 15, paddingRight: 9 }}>
            {RULE_IDS.map((rule, index) => {
              const time = reminderTime(settings, rule);
              const shown = fmt12(time.hour, time.minute);
              const name = `${RULE_LABELS[rule]} reminder`;
              return (
                <View key={rule}>
                  {index > 0 ? <CardRule /> : null}
                  <View style={{ minHeight: 58, flexDirection: "row", alignItems: "center", gap: 8, paddingVertical: 6 }}>
                    <Text style={[face("medium", 17, C.ink, 1.2), { flex: 1 }]}>{RULE_LABELS[rule]}</Text>
                    <Pill
                      label={shown}
                      icon="clock"
                      inset={[10, 12]}
                      accessibilityLabel={`${name} time, ${shown}`}
                      accessibilityHint="Opens the time to change it"
                      onPress={() => setTiming(rule)}
                    />
                    <Switch value={settings[rule]} onChange={(on) => void turn(rule, on)} label={name} />
                  </View>
                </View>
              );
            })}
          </Card>
          {refused ? <ReminderRefused /> : null}
          {unsaved ? <Notice>{NOT_SAVED}</Notice> : null}
        </>
      )}
    </Sheet>
  );
}

const CALENDARS = [
  { style: "new", detail: "The Gregorian date" },
  { style: "old", detail: "The Julian date" },
] as const;

export function CalendarSheet({ open, onClose }: SheetProps) {
  const C = usePalette();
  const style = usePrefs((state) => state.calendarStyle);
  const setStyle = usePrefs((state) => state.setCalendarStyle);
  return (
    <Sheet open={open} onClose={onClose} title="Orthodox calendar" footer={<CapsuleButton label="Done" onPress={onClose} />}>
      <Card style={{ backgroundColor: C.paper, paddingVertical: 1, paddingHorizontal: 15 }}>
        <View accessibilityRole="radiogroup" accessibilityLabel="Orthodox calendar">
          {CALENDARS.map((item, index) => (
            <View key={item.style}>
              {index > 0 ? <CardRule /> : null}
              <ChoiceRow title={CALENDAR_NAMES[item.style]} detail={item.detail} selected={style === item.style} onPress={() => setStyle(item.style)} />
            </View>
          ))}
        </View>
      </Card>
      <Text style={face("italic", 14, C.ink2, 1.35)}>{CALENDAR_CREDIT}</Text>
    </Sheet>
  );
}

/** A page that is not written yet, with its text marked as a placeholder. */
export function PlaceholderSheet({ open, onClose, title, body, placeholder }: SheetProps & { title: string; body?: string; placeholder: string }) {
  const C = usePalette();
  return (
    <Sheet open={open} onClose={onClose} title={title} footer={<CapsuleButton label="Done" onPress={onClose} />}>
      {body ? <Text style={face("regular", 17, C.ink, 1.4)}>{body}</Text> : null}
      <Card style={{ backgroundColor: C.paper, paddingVertical: 17, paddingHorizontal: 17 }}>
        <Text style={[face("italic", 15, C.ink2, 1.35), { textAlign: "center" }]}>{placeholder}</Text>
      </Card>
    </Sheet>
  );
}
