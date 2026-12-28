import { getPrayerBySlug, getSectionById, PRAYER_SECTIONS, type Prayer, type PrayerSection } from "@/lib/prayers";

export type RuleId = "morning" | "midday" | "evening";

/** Each rule is a list of prayer slugs in the reader's own order. */
export type Rules = Record<RuleId, string[]>;

export const RULE_IDS: readonly RuleId[] = ["morning", "midday", "evening"];

export const RULE_LABELS: Record<RuleId, string> = {
  morning: "Morning",
  midday: "Midday",
  evening: "Evening",
};

export function isRuleId(value: unknown): value is RuleId {
  return typeof value === "string" && (RULE_IDS as readonly string[]).includes(value);
}

/** The rule as the printed book gives it: the prayers of that section, in page order. */
export function bookOrder(id: RuleId): string[] {
  return getSectionById(id)?.prayers.map((prayer) => prayer.slug) ?? [];
}

export function bookRules(): Rules {
  return { morning: bookOrder("morning"), midday: bookOrder("midday"), evening: bookOrder("evening") };
}

/** Reads rules back from storage. A rule that is missing or damaged falls back to the book's order. */
export function readRules(saved: unknown): Rules {
  const rules = bookRules();
  if (!saved || typeof saved !== "object") return rules;
  for (const id of RULE_IDS) {
    const slugs = (saved as Record<string, unknown>)[id];
    if (!Array.isArray(slugs)) continue;
    rules[id] = [...new Set(slugs)].filter((slug) => typeof slug === "string" && !!getPrayerBySlug(slug));
  }
  return rules;
}

export function rulePrayers(slugs: string[]): Prayer[] {
  return slugs.map((slug) => getPrayerBySlug(slug)).filter((prayer): prayer is Prayer => !!prayer);
}

export function sectionOf(slug: string): PrayerSection | undefined {
  return PRAYER_SECTIONS.find((section) => section.prayers.some((prayer) => prayer.slug === slug));
}

/** "Said upon rising · p. 5" */
export function prayerLine(prayer: Prayer): string {
  const about = prayer.subtitle ?? sectionOf(prayer.slug)?.title ?? "";
  const page = prayer.bookPage ? `p. ${prayer.bookPage}` : "";
  return [about, page].filter(Boolean).join(" · ");
}

/** "Morning and midday prayed today", or the three rules when none has been prayed yet. */
export function prayedLine(prayed: readonly RuleId[] = []): string {
  const names = RULE_IDS.filter((id) => prayed.includes(id)).map((id) => RULE_LABELS[id]);
  if (names.length === 0) return "Morning, midday and evening";
  if (names.length === RULE_IDS.length) return "All three prayed today";
  return `${names.map((name, index) => (index === 0 ? name : name.toLowerCase())).join(" and ")} prayed today`;
}

export function ruleForHour(hour: number): RuleId {
  if (hour < 11) return "morning";
  if (hour < 17) return "midday";
  return "evening";
}

const OFTEN_ADDED = [
  "the-creed",
  "psalm-50",
  "to-patron-saint",
  "to-guardian-angel",
  "jesus-prayer",
  "angelic-salutation",
  "to-holy-trinity",
  "for-relatives",
];
const SUGGESTED = 3;

/**
 * Prayers to offer under a rule. Any of the book's own prayers that were taken out come
 * first, so they can be put back. An empty rule has its own way back to the book's order.
 */
export function suggestedPrayers(id: RuleId, slugs: string[]): Prayer[] {
  const missing = slugs.length === 0 ? [] : bookOrder(id).filter((slug) => !slugs.includes(slug));
  const others = OFTEN_ADDED.filter((slug) => !slugs.includes(slug)).slice(0, SUGGESTED);
  return rulePrayers([...missing, ...others]);
}

export function moveItem<T>(items: readonly T[], from: number, to: number): T[] {
  const next = [...items];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

/** The next rule of the day that has prayers and is not marked as prayed yet. */
export function laterRule(id: RuleId, rules: Rules, prayed: readonly RuleId[]): { id: RuleId; label: string } | null {
  const later = RULE_IDS.slice(RULE_IDS.indexOf(id) + 1).find((item) => rules[item].length > 0 && !prayed.includes(item));
  if (!later) return null;
  const prayers = rulePrayers(rules[later]);
  if (prayers.length > 1) return { id: later, label: `${RULE_LABELS[later]} rule · ${prayers.length} prayers` };
  const [only] = prayers;
  return { id: later, label: only.bookPage ? `${only.title} · p. ${only.bookPage}` : only.title };
}
