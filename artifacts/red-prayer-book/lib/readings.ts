import { findBookByName } from "@/lib/bible-structure";
import { DEFAULT_BIBLE_VERSION, getBibleVersion } from "@/lib/bible-versions";
import { MONTHS, dayTitle, type LiturgicalDay, type Reading } from "@/lib/calendar";
import { recordVisit, verseVisit } from "@/lib/history";
import { localYmd, type CalendarStyle } from "@/lib/prefs";

export const CALENDAR_NAMES: Record<CalendarStyle, string> = { new: "New Calendar", old: "Old Calendar" };

export function otherCalendar(style: CalendarStyle): CalendarStyle {
  return style === "new" ? "old" : "new";
}

/** The local day named by "2026-12-27", or null for anything else. */
export function dateFromYmd(ymd: unknown): Date | null {
  const match = typeof ymd === "string" ? /^(\d{4})-(\d{2})-(\d{2})$/.exec(ymd) : null;
  if (!match) return null;
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  return localYmd(date) === ymd ? date : null;
}

/** "14 December" */
export function churchDate(day: LiturgicalDay): string {
  return `${day.churchDay} ${MONTHS[day.churchMonth - 1]}`;
}

/** The day's chief name, and the names to list under it. */
export function dayNames(day: LiturgicalDay): { heading: string; also: string } {
  const heading = dayTitle(day);
  const saints = day.saints.slice(0, day.feasts.length > 0 ? 1 : 2);
  const also = [...new Set([...day.feasts, ...saints])].filter((name) => name && name !== heading);
  return { heading, also: also.join(" · ") };
}

/** The Epistle opens first. A day without one opens its first reading. */
export function firstReading(day: LiturgicalDay): number {
  return Math.max(0, day.readings.findIndex((reading) => reading.source === "Epistle"));
}

/** Monday to Sunday of the week that holds `date`. */
export function weekOf(date: Date): Date[] {
  const monday = date.getDate() - ((date.getDay() + 6) % 7);
  return Array.from({ length: 7 }, (_, index) => new Date(date.getFullYear(), date.getMonth(), monday + index));
}

/**
 * Where a reading begins: "Galatians 1.11-19" is Galatians, chapter 1, verse 11. Null for a
 * composite, such as "Matthew 26:2-20; John 13:3-17", which no single passage stands for.
 */
function readingStart(reading: Reading): { name: string; bookId: string; chapter: number; verse: string } | null {
  const text = reading.display.trim().replace(/^\d\s?\[(\d)\]\s?Kings/, "$1 Kings");
  if (/[;,]\s*(?:\d\s?)?[A-Za-z]/.test(text)) return null;
  const match = /^((?:\d )?[A-Za-z ]+?) (\d+)(?:\.(\d+))?/.exec(text);
  const book = match ? findBookByName(match[1]) : undefined;
  if (!match || !book) return null;
  const versesOnly = book.chapters === 1 && match[3] === undefined;
  const chapter = versesOnly ? 1 : Number(match[2]);
  const verse = (versesOnly ? match[2] : match[3]) ?? "1";
  return chapter <= book.chapters ? { name: match[1], bookId: book.id, chapter, verse } : null;
}

/** The passage with its verse numbers, each kept on the same line as the word after it. */
export function readingText(reading: Reading): string {
  return reading.verses.map((verse) => `${verse.verse}\u00a0${verse.content}`).join(" ");
}

/** Keeps an opened reading in the history. Composite readings lead back to the day itself. */
export function recordReadingVisit(reading: Reading, ymd: string): void {
  const detail = "From the day’s readings";
  const start = readingStart(reading);
  if (start) {
    recordVisit(verseVisit(getBibleVersion(DEFAULT_BIBLE_VERSION), start.bookId, `${start.name} ${start.chapter}`, start.chapter, start.verse, detail));
    return;
  }
  recordVisit({ id: `reading:${ymd}:${reading.display}`, kind: "verse", title: reading.display, detail, href: `/readings?date=${ymd}` });
}
