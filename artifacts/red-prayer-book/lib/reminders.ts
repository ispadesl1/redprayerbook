import { create } from "zustand";
import { getNotifSettings, requestPermissions, saveNotifSettings, type NotifSettings } from "@/lib/notifications";
import type { RuleId } from "@/lib/rules";

type ReminderTime = { hour: number; minute: number };

type Reminders = {
  /** Null until the stored reminders have been read. */
  settings: NotifSettings | null;
  /** The reminder that was refused because this device does not allow notifications. */
  refused: RuleId | null;
  load: () => Promise<void>;
  turn: (rule: RuleId, on: boolean) => Promise<void>;
  setTime: (rule: RuleId, time: ReminderTime) => void;
};

/** One copy of the reminders, shared by the rule editor and Settings. */
export const useReminders = create<Reminders>((set, get) => {
  const save = (change: Partial<NotifSettings>) => {
    const current = get().settings;
    if (!current) return;
    const settings = { ...current, ...change };
    set({ settings });
    saveNotifSettings(settings).catch(() => {
      // The change stays in use until the app closes, and the next change tries again.
    });
  };

  return {
    settings: null,
    refused: null,
    load: async () => {
      if (!get().settings) set({ settings: await getNotifSettings() });
    },
    turn: async (rule, on) => {
      set({ refused: null });
      if (on && !(await requestPermissions())) {
        set({ refused: rule });
        return;
      }
      save({ [rule]: on });
    },
    setTime: (rule, time) => save({ [`${rule}Hour`]: time.hour, [`${rule}Minute`]: time.minute }),
  };
});

export function reminderTime(settings: NotifSettings, rule: RuleId): ReminderTime {
  return { hour: settings[`${rule}Hour`], minute: settings[`${rule}Minute`] };
}
