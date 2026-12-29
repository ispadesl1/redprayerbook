import { create } from "zustand";
import { getNotifSettings, requestPermissions, saveNotifSettings, type NotifSettings } from "@/lib/notifications";
import type { RuleId } from "@/lib/rules";

type ReminderTime = { hour: number; minute: number };

type Reminders = {
  /** Null until the stored reminders have been read. */
  settings: NotifSettings | null;
  /** The reminder that was refused because this device does not allow notifications. */
  refused: RuleId | null;
  /** True when the last change could not be stored, so the reminders are as they were before it. */
  unsaved: boolean;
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
    /** False once there is a later change, which answers for itself. */
    const newest = () => get().settings === settings;
    saveNotifSettings(settings).then(
      () => {
        if (newest()) set({ unsaved: false });
      },
      async () => {
        const kept = await getNotifSettings().catch(() => current);
        if (newest()) set({ settings: kept, unsaved: true });
      },
    );
  };

  return {
    settings: null,
    refused: null,
    unsaved: false,
    load: async () => {
      if (get().settings) return;
      try {
        set({ settings: await getNotifSettings() });
      } catch {
        // They stay unread, and are read again when a page with reminders is opened.
      }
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
