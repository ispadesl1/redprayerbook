import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { recordActivity, removeActivity } from "@/lib/db";
import { DEFAULT_BIBLE_VERSION, isBibleVersion } from "@/lib/bible-versions";
import { CANONICAL_HOURS } from "@/lib/canonicalHours";
import { bookRules, isRuleId, readRules, type RuleId, type Rules } from "@/lib/rules";
import type { Appearance } from "@/theme/colors";

export type CalendarStyle = "new" | "old";

export type PrefsRead = "pending" | "ready" | "failed";

type Prefs = {
  appearance: Appearance;
  setAppearance: (appearance: Appearance) => void;
  calendarStyle: CalendarStyle;
  setCalendarStyle: (style: CalendarStyle) => void;
  readStep: number;
  setReadStep: (step: number) => void;
  ruleChecks: Record<string, string[]>;
  toggleHour: (date: string, hourId: string) => void;
  rules: Rules;
  setRule: (id: RuleId, slugs: string[]) => void;
  prayedRules: Record<string, RuleId[]>;
  markRulePrayed: (date: string, id: RuleId) => void;
  bibleVersion: string;
  setBibleVersion: (id: string) => void;
  displayName: string;
  setDisplayName: (name: string) => void;
  onboardingDone: boolean;
  completeOnboarding: (name?: string) => void;
  prefsRead: PrefsRead;
  hydrated: boolean;
  setHydrated: (hydrated: boolean) => void;
};

export const READ_STEP_MIN = -2;
export const READ_STEP_MAX = 4;
const clampStep = (step: number) => Math.max(READ_STEP_MIN, Math.min(READ_STEP_MAX, step));

const PREFS_KEY = "rpb:prefs";
const PREFS_READ_MS = 4000;
let persistWrites = false;
let readGeneration = 0;

const gatedStorage = {
  getItem: (key: string) => AsyncStorage.getItem(key),
  setItem: (key: string, value: string) => {
    if (!persistWrites) return Promise.resolve();
    return AsyncStorage.setItem(key, value);
  },
  removeItem: (key: string) => AsyncStorage.removeItem(key),
};

export const usePrefs = create<Prefs>()(
  persist(
    (set, get) => ({
      appearance: "light",
      setAppearance: (appearance) => set({ appearance }),
      calendarStyle: "new",
      setCalendarStyle: (calendarStyle) => set({ calendarStyle }),
      readStep: 0,
      setReadStep: (readStep) => set({ readStep: clampStep(readStep) }),
      ruleChecks: {},
      toggleHour: (date, hourId) => {
        const current = get().ruleChecks[date] ?? [];
        const adding = !current.includes(hourId);
        const next = adding ? [...current, hourId] : current.filter((id) => id !== hourId);
        const merged = { ...get().ruleChecks, [date]: next };
        set({ ruleChecks: pruneDays(merged) });
        const key = `hour:${date}:${hourId}`;
        if (adding) {
          const hour = CANONICAL_HOURS.find((item) => item.id === hourId);
          void recordActivity("hour", `Kept ${hour?.name ?? "an hour"}`, key);
        } else {
          void removeActivity(key);
        }
      },
      rules: bookRules(),
      setRule: (id, slugs) => set({ rules: { ...get().rules, [id]: slugs } }),
      prayedRules: {},
      markRulePrayed: (date, id) => {
        const prayed = get().prayedRules[date] ?? [];
        if (prayed.includes(id)) return;
        set({ prayedRules: pruneDays({ ...get().prayedRules, [date]: [...prayed, id] }) });
      },
      bibleVersion: DEFAULT_BIBLE_VERSION,
      setBibleVersion: (bibleVersion) => set({ bibleVersion }),
      displayName: "",
      setDisplayName: (name) => set({ displayName: name.trim().slice(0, 60) }),
      onboardingDone: false,
      completeOnboarding: (name) =>
        set({
          onboardingDone: true,
          displayName: (name ?? get().displayName).trim().slice(0, 60),
        }),
      prefsRead: "pending",
      hydrated: false,
      setHydrated: (hydrated) => set({ hydrated }),
    }),
    {
      name: PREFS_KEY,
      storage: createJSONStorage(() => gatedStorage),
      skipHydration: true,
      partialize: (state) => ({
        appearance: state.appearance,
        calendarStyle: state.calendarStyle,
        readStep: state.readStep,
        ruleChecks: state.ruleChecks,
        rules: state.rules,
        prayedRules: state.prayedRules,
        bibleVersion: state.bibleVersion,
        displayName: state.displayName,
        onboardingDone: state.onboardingDone,
      }),
    },
  ),
);

function applySavedPrefs(saved: Record<string, unknown>) {
  const patch: Partial<Prefs> = { prefsRead: "ready", hydrated: true };
  if (saved.appearance === "light" || saved.appearance === "night") patch.appearance = saved.appearance;
  if (saved.calendarStyle === "new" || saved.calendarStyle === "old") patch.calendarStyle = saved.calendarStyle;
  if (typeof saved.readStep === "number") patch.readStep = clampStep(saved.readStep);
  if (saved.ruleChecks && typeof saved.ruleChecks === "object") patch.ruleChecks = saved.ruleChecks as Record<string, string[]>;
  patch.rules = readRules(saved.rules);
  if (saved.prayedRules && typeof saved.prayedRules === "object") patch.prayedRules = readPrayedRules(saved.prayedRules);
  if (isBibleVersion(saved.bibleVersion)) patch.bibleVersion = saved.bibleVersion;
  if (typeof saved.displayName === "string") patch.displayName = saved.displayName;
  if (typeof saved.onboardingDone === "boolean") patch.onboardingDone = saved.onboardingDone;
  usePrefs.setState(patch);
}

function readPrayedRules(saved: object): Record<string, RuleId[]> {
  const days: Record<string, RuleId[]> = {};
  for (const [date, ids] of Object.entries(saved)) {
    if (Array.isArray(ids)) days[date] = ids.filter(isRuleId);
  }
  return days;
}

export async function loadPrefs(): Promise<void> {
  const generation = ++readGeneration;
  persistWrites = false;
  usePrefs.setState({ prefsRead: "pending" });
  try {
    const raw = await Promise.race([
      AsyncStorage.getItem(PREFS_KEY),
      new Promise<never>((_, reject) => {
        setTimeout(() => reject(new Error("timeout")), PREFS_READ_MS);
      }),
    ]);
    if (generation !== readGeneration) return;
    if (raw) {
      const parsed = JSON.parse(raw) as { state?: Record<string, unknown> };
      if (!parsed || typeof parsed !== "object" || !parsed.state || typeof parsed.state !== "object") {
        throw new Error("unreadable");
      }
      applySavedPrefs(parsed.state);
    } else {
      usePrefs.setState({ prefsRead: "ready", hydrated: true });
    }
    persistWrites = true;
  } catch {
    if (generation !== readGeneration) return;
    persistWrites = false;
    usePrefs.setState({ prefsRead: "failed" });
  }
}

export function localYmd(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function isHourKept(date: string, hourId: string, checks: Record<string, string[]>): boolean {
  return (checks[date] ?? []).includes(hourId);
}

function pruneDays<T>(days: Record<string, T>, keepDays = 90): Record<string, T> {
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - keepDays);
  const min = localYmd(cutoff);
  const next: Record<string, T> = {};
  for (const [key, value] of Object.entries(days)) {
    if (key >= min) next[key] = value;
  }
  return next;
}
