import AsyncStorage from '@react-native-async-storage/async-storage';
import { incrementBadge } from '@/lib/badges';
import { DEFAULT_BIBLE_VERSION } from '@/lib/bible-versions';

type Bookmark = { id: string; page_index: number; label: string | null; created_at: number };
/** One verse of one Bible. */
type VersePlace = { version: string; book: string; chapter: number; verse: string };
export type Highlight = VersePlace & { id: string; color: string };
/** Highlights from before there was a choice of Bibles have a number for the verse and no version. */
type StoredHighlight = Omit<Highlight, 'version' | 'verse'> & { version?: string; verse: string | number; created_at: number };
export type PrayerIntention = { id: string; intention: string; prayerText: string; created_at: number };

export type PrayerBookmark = {
  id: string;
  slug: string;
  title: string;
  sectionTitle: string;
  created_at: number;
};

export type PrayerRead = {
  slug: string;
  date: string;
  timestamp: number;
};

export type StreakData = {
  currentStreak: number;
  longestStreak: number;
  totalDaysOpened: number;
  prayersRead: number;
};

const KEYS = {
  bookmarks: 'rpb:bookmarks',
  highlights: 'rpb:highlights',
  streak: 'rpb:streak',
  prayerIntentions: 'rpb:prayer_intentions',
  prayerBookmarks: 'rpb:prayer_bookmarks',
  prayerReads: 'rpb:prayer_reads',
  activity: 'rpb:activity',
  bibleChapters: 'rpb:bible_chapters',
};

export type ActivityKind = 'prayer' | 'hour' | 'highlight' | 'bookmark';

export type ActivityEntry = {
  id: string;
  kind: ActivityKind;
  text: string;
  at: number;
  key?: string;
};

function newId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

export async function recordActivity(kind: ActivityKind, text: string, key?: string): Promise<void> {
  try {
    await change<ActivityEntry>(KEYS.activity, (list) =>
      key && list.some((item) => item.key === key) ? list : [{ id: newId(), kind, text, at: Date.now(), key }, ...list].slice(0, 200),
    );
  } catch {
    // The prayer, hour, highlight, or bookmark is already stored.
  }
}

export async function removeActivity(key: string): Promise<void> {
  try {
    await change<ActivityEntry>(KEYS.activity, (list) => list.filter((item) => item.key !== key));
  } catch {
    // Leaving the earlier line is safer than failing the uncheck.
  }
}

export async function listActivity(): Promise<ActivityEntry[]> {
  const list = await read<ActivityEntry>(KEYS.activity);
  return list.sort((a, b) => b.at - a.at);
}

async function read<T>(key: string): Promise<T[]> {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

async function write<T>(key: string, data: T[]): Promise<void> {
  await AsyncStorage.setItem(key, JSON.stringify(data));
}

let changes: Promise<void> = Promise.resolve();

/**
 * Changes a stored list, one change at a time so that none is lost to another. It throws when
 * the list cannot be read, because writing then would replace what is there.
 */
function change<T>(key: string, edit: (list: T[]) => T[]): Promise<void> {
  const next = changes.then(async () => {
    const raw = await AsyncStorage.getItem(key);
    const list: T[] = raw ? JSON.parse(raw) : [];
    const edited = edit(list);
    if (edited !== list) await write(key, edited);
  });
  changes = next.catch(() => {});
  return next;
}

function todayStr(): string {
  return new Date().toISOString().slice(0, 10);
}

function calcCurrentStreak(days: string[]): number {
  if (days.length === 0) return 0;
  const sorted = [...new Set(days)].sort().reverse();
  const today = todayStr();
  const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
  if (sorted[0] !== today && sorted[0] !== yesterday) return 0;
  let streak = 1;
  for (let i = 1; i < sorted.length; i++) {
    const prev = new Date(sorted[i - 1]);
    const curr = new Date(sorted[i]);
    const diff = Math.round((prev.getTime() - curr.getTime()) / 86400000);
    if (diff === 1) {
      streak++;
    } else {
      break;
    }
  }
  return streak;
}

function calcLongestStreak(days: string[]): number {
  if (days.length === 0) return 0;
  const sorted = [...new Set(days)].sort();
  let longest = 1;
  let current = 1;
  for (let i = 1; i < sorted.length; i++) {
    const prev = new Date(sorted[i - 1]);
    const curr = new Date(sorted[i]);
    const diff = Math.round((curr.getTime() - prev.getTime()) / 86400000);
    if (diff === 1) {
      current++;
      if (current > longest) longest = current;
    } else {
      current = 1;
    }
  }
  return longest;
}

// ─── Streak ───────────────────────────────────────────────────────────────────

export async function recordStreakToday(): Promise<void> {
  const today = todayStr();
  const days = await read<string>(KEYS.streak);
  if (!days.includes(today)) {
    days.push(today);
    await write(KEYS.streak, days);
  }
}

export async function getStreakCount(): Promise<number> {
  const days = await read<string>(KEYS.streak);
  return calcCurrentStreak(days);
}

export async function getStreakData(): Promise<StreakData> {
  const [days, reads] = await Promise.all([
    read<string>(KEYS.streak),
    read<PrayerRead>(KEYS.prayerReads),
  ]);
  return {
    currentStreak: calcCurrentStreak(days),
    longestStreak: calcLongestStreak(days),
    totalDaysOpened: new Set(days).size,
    prayersRead: reads.length,
  };
}

// ─── Prayer reads ─────────────────────────────────────────────────────────────

export async function recordPrayerRead(slug: string, title: string): Promise<void> {
  await recordPrayersRead([slug]);
  await recordActivity('prayer', `Read ${title}`, `prayer:${slug}:${todayStr()}`);
}

/** Counts each prayer once a day. */
export async function recordPrayersRead(slugs: string[]): Promise<void> {
  const date = todayStr();
  let added = 0;
  try {
    await change<PrayerRead>(KEYS.prayerReads, (reads) => {
      const counted = new Set(reads.filter((item) => item.date === date).map((item) => item.slug));
      const fresh = slugs.filter((slug) => !counted.has(slug)).map((slug) => ({ slug, date, timestamp: Date.now() }));
      added = fresh.length;
      return added > 0 ? [...fresh, ...reads] : reads;
    });
    if (added > 0) await incrementBadge('daily_prayers', added);
  } catch {
    // The prayers were read, and only the count misses them.
  }
}

export async function recordBibleChapter(bookId: string, chapter: number): Promise<void> {
  const key = `${bookId}:${chapter}`;
  const seen = await read<string>(KEYS.bibleChapters);
  if (seen.includes(key)) return;
  seen.push(key);
  await write(KEYS.bibleChapters, seen);
  await incrementBadge('whole_bible');
}

export async function getPrayerReadCount(): Promise<number> {
  const reads = await read<PrayerRead>(KEYS.prayerReads);
  return reads.length;
}

// ─── Bookmarks ────────────────────────────────────────────────────────────────

export async function addBookmark(pageIndex: number, label?: string): Promise<void> {
  const list = await read<Bookmark>(KEYS.bookmarks);
  list.unshift({
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    page_index: pageIndex,
    label: label ?? null,
    created_at: Date.now(),
  });
  await write(KEYS.bookmarks, list);
  await recordActivity('bookmark', label ? `Saved ${label}` : `Saved page ${pageIndex + 1}`, `page:${pageIndex}`);
}

export async function listBookmarks(): Promise<{ id: string; page_index: number; label: string | null }[]> {
  const list = await read<Bookmark>(KEYS.bookmarks);
  return list.map(({ id, page_index, label }) => ({ id, page_index, label }));
}

// ─── Highlights ───────────────────────────────────────────────────────────────

/** King James verses keep the keys they had before there was a choice of Bibles. */
function placeKey({ version, book, chapter, verse }: VersePlace): string {
  return `${version === DEFAULT_BIBLE_VERSION ? '' : `${version}:`}${book}:${chapter}:${verse}`;
}

function readHighlight({ id, version = DEFAULT_BIBLE_VERSION, book, chapter, verse, color }: StoredHighlight): Highlight {
  return { id, version, book, chapter, verse: String(verse), color };
}

/** `name` is the verse as the activity list names it. */
export async function addHighlight(place: VersePlace, color: string, name: string): Promise<void> {
  await change<StoredHighlight>(KEYS.highlights, (list) => [{ id: newId(), ...place, color, created_at: Date.now() }, ...list]);
  await recordActivity('highlight', `Highlighted ${name}`, `highlight:${placeKey(place)}`);
}

export async function removeHighlight(place: VersePlace): Promise<void> {
  const key = placeKey(place);
  await change<StoredHighlight>(KEYS.highlights, (list) => list.filter((item) => placeKey(readHighlight(item)) !== key));
  await removeActivity(`highlight:${key}`);
}

export async function listHighlights(): Promise<Highlight[]> {
  return (await read<StoredHighlight>(KEYS.highlights)).map(readHighlight);
}

// ─── Prayer intentions ────────────────────────────────────────────────────────

export async function savePrayerIntention(intention: string, prayerText: string): Promise<PrayerIntention> {
  const list = await read<PrayerIntention>(KEYS.prayerIntentions);
  const item: PrayerIntention = {
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    intention,
    prayerText,
    created_at: Date.now(),
  };
  list.unshift(item);
  await write(KEYS.prayerIntentions, list);
  return item;
}

export async function listPrayerIntentions(): Promise<PrayerIntention[]> {
  return read<PrayerIntention>(KEYS.prayerIntentions);
}

export async function deletePrayerIntention(id: string): Promise<void> {
  const list = await read<PrayerIntention>(KEYS.prayerIntentions);
  await write(KEYS.prayerIntentions, list.filter((p) => p.id !== id));
}

// ─── Prayer bookmarks ─────────────────────────────────────────────────────────

export async function listPrayerBookmarks(): Promise<PrayerBookmark[]> {
  return read<PrayerBookmark>(KEYS.prayerBookmarks);
}

export async function isPrayerBookmarked(slug: string): Promise<boolean> {
  const list = await read<PrayerBookmark>(KEYS.prayerBookmarks);
  return list.some((b) => b.slug === slug);
}

export async function addPrayerBookmark(
  slug: string,
  title: string,
  sectionTitle: string,
): Promise<void> {
  const list = await read<PrayerBookmark>(KEYS.prayerBookmarks);
  if (list.some((b) => b.slug === slug)) return;
  list.unshift({
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    slug,
    title,
    sectionTitle,
    created_at: Date.now(),
  });
  await write(KEYS.prayerBookmarks, list);
  await recordActivity('bookmark', `Saved ${title}`, `prayer-bookmark:${slug}`);
}

export async function removePrayerBookmark(slug: string): Promise<void> {
  const list = await read<PrayerBookmark>(KEYS.prayerBookmarks);
  await write(KEYS.prayerBookmarks, list.filter((b) => b.slug !== slug));
  await removeActivity(`prayer-bookmark:${slug}`);
}
