import { formatVerse } from "@/lib/bible-structure";
import { DEFAULT_BIBLE_VERSION, inQuotes, referenceIn, type BibleVersion } from "@/lib/bible-versions";
import { createDeviceList } from "@/lib/device-list";
import { sectionOf } from "@/lib/rules";
import type { Prayer } from "@/lib/prayers";

export type HistoryEntry = {
  /** One place in the Bible or the book. Opening it again moves it to the top. */
  id: string;
  kind: "verse" | "page";
  title: string;
  detail: string;
  href: string;
  at: number;
  /** The Bible a verse was read in. The first entries have none, and are from the King James Version. */
  version?: string;
};

const LIMIT = 200;

/** Long enough to be reading a page, rather than passing it on the way to another. */
export const VISIT_MS = 1500;

function isEntry(value: unknown): value is HistoryEntry {
  const entry = value as HistoryEntry | null;
  return (
    !!entry &&
    typeof entry.id === "string" &&
    (entry.kind === "verse" || entry.kind === "page") &&
    typeof entry.title === "string" &&
    typeof entry.detail === "string" &&
    typeof entry.href === "string" &&
    typeof entry.at === "number" &&
    (entry.version === undefined || typeof entry.version === "string")
  );
}

const history = createDeviceList<HistoryEntry>("rpb:history", isEntry);

export const useHistory = history.useList;
export const loadHistory = history.load;
export const flushHistory = history.flush;

type Visit = Omit<HistoryEntry, "at">;

/** `instead` drops an earlier entry of the same visit, as when the reader moves on to a later verse. */
export function recordVisit(visit: Visit, instead?: string): void {
  void history.change((items) =>
    [{ ...visit, at: Date.now() }, ...items.filter((item) => item.id !== visit.id && item.id !== instead)].slice(0, LIMIT),
  );
}

export function verseVisit(version: BibleVersion, bookId: string, chapterName: string, chapter: number, verse: string, detail: string): Visit {
  const place = `${bookId}:${chapter}:${verse}`;
  return {
    id: version.id === DEFAULT_BIBLE_VERSION ? `verse:${place}` : `verse:${version.id}:${place}`,
    kind: "verse",
    title: referenceIn(version, formatVerse(chapterName, verse)),
    detail,
    href: `/bible/${bookId}/${chapter}?verse=${verse}`,
    version: version.id,
  };
}

/** A prayer page. "Morning Prayers · p. 5", or its subtitle when the section has the same name. */
export function prayerVisit(prayer: Prayer): Visit {
  const section = sectionOf(prayer.slug)?.title ?? "";
  const about = section === prayer.title ? (prayer.subtitle ?? section) : section;
  return {
    id: `prayer:${prayer.slug}`,
    kind: "page",
    title: prayer.title,
    detail: [about, prayer.bookPage ? `p. ${prayer.bookPage}` : ""].filter(Boolean).join(" · "),
    href: `/prayers/${prayer.slug}`,
  };
}

/** A page of the printed book, counted from 1. */
export function bookPageVisit(page: number): Visit {
  return { id: `book:${page}`, kind: "page", title: `Page ${page}`, detail: "The printed book", href: `/book?page=${page}` };
}

const QUOTE_LENGTH = 96;

/** The start of a verse in quotation marks, cut between words when it is long. */
export function quoteVerse(version: BibleVersion, text: string): string {
  if (text.length <= QUOTE_LENGTH) return inQuotes(version, text);
  const cut = text.lastIndexOf(" ", QUOTE_LENGTH);
  return inQuotes(version, `${text.slice(0, cut).replace(/[\s,;:.]+$/, "")}…`);
}

/** Empties the history and returns what was in it, so it can be put back. */
export function clearHistory(): HistoryEntry[] {
  const { items } = useHistory.getState();
  void history.change(() => []);
  void history.flush();
  return items;
}

/** Puts cleared entries back under anything opened since. */
export function restoreHistory(cleared: HistoryEntry[]): void {
  void history.change((items) => {
    const kept = new Set(items.map((item) => item.id));
    return [...items, ...cleared.filter((item) => !kept.has(item.id))].slice(0, LIMIT);
  });
  void history.flush();
}
