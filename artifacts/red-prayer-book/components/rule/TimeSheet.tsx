import { Text, View } from "react-native";
import { CapsuleButton, CircleButton, Pill } from "@/components/ui/capsule";
import { SavedNote } from "@/components/ui/cards";
import { Sheet } from "@/components/ui/Sheet";
import { usePalette } from "@/hooks/usePalette";
import { announce } from "@/lib/announce";
import { fmt12, type NotifSettings } from "@/lib/notifications";
import { reminderTime, useReminders } from "@/lib/reminders";
import { RULE_LABELS, type RuleId } from "@/lib/rules";
import { face } from "@/theme/typography";

const MINUTE_STEP = 5;

function Stepper({ label, value, onStep }: { label: string; value: string; onStep: (by: 1 | -1) => void }) {
  const C = usePalette();
  const circle = { bordered: true, fill: C.paper, iconColor: C.rubric, stroke: 1.9 };
  return (
    <View style={{ alignItems: "center", gap: 8 }}>
      <Text style={face("semibold", 13, C.ink2)}>{label}</Text>
      <CircleButton icon="up" label={`${label}, later`} onPress={() => onStep(1)} {...circle} />
      <Text style={[face("medium", 34, C.ink), { minWidth: 48, textAlign: "center", fontVariant: ["tabular-nums"] }]}>{value}</Text>
      <CircleButton icon="down" label={`${label}, earlier`} onPress={() => onStep(-1)} {...circle} />
    </View>
  );
}

/** Hour, minute and half of the day for one reminder. Every change is saved as it is made. */
export function TimeSteppers({ rule, settings }: { rule: RuleId; settings: NotifSettings }) {
  const C = usePalette();
  const setTime = useReminders((state) => state.setTime);
  const { hour, minute } = reminderTime(settings, rule);
  const change = (nextHour: number, nextMinute: number) => {
    const time = { hour: (nextHour + 24) % 24, minute: (nextMinute + 60) % 60 };
    setTime(rule, time);
    announce(`${RULE_LABELS[rule]} reminder, ${fmt12(time.hour, time.minute)}`);
  };
  const stepMinute = (by: 1 | -1) => {
    const onStep = minute % MINUTE_STEP === 0;
    const base = by === 1 || onStep ? Math.floor(minute / MINUTE_STEP) : Math.ceil(minute / MINUTE_STEP);
    change(hour, (base + by) * MINUTE_STEP);
  };
  return (
    <>
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 14, paddingVertical: 8 }}>
        <Stepper label="Hour" value={String(hour % 12 || 12)} onStep={(by) => change(hour + by, minute)} />
        <Text aria-hidden style={face("medium", 34, C.ink)}>
          :
        </Text>
        <Stepper label="Minute" value={String(minute).padStart(2, "0")} onStep={stepMinute} />
        <View style={{ gap: 4 }}>
          {(["AM", "PM"] as const).map((half) => {
            const selected = (hour < 12) === (half === "AM");
            return (
              <Pill
                key={half}
                label={half}
                tone={selected ? "filled" : "outlined"}
                selected={selected}
                onPress={() => {
                  if (!selected) change(hour + 12, minute);
                }}
              />
            );
          })}
        </View>
      </View>
      <SavedNote>The new time saves as you change it.</SavedNote>
    </>
  );
}

export function TimeSheet({ open, onClose, rule }: { open: boolean; onClose: () => void; rule: RuleId }) {
  const settings = useReminders((state) => state.settings);
  return (
    <Sheet open={open} onClose={onClose} title={`${RULE_LABELS[rule]} reminder`} footer={<CapsuleButton label="Done" onPress={onClose} />}>
      {settings ? <TimeSteppers rule={rule} settings={settings} /> : null}
    </Sheet>
  );
}
