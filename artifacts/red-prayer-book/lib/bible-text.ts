import contents from "@/assets/bibles/contents.json";
import { searchFetched, type SearchResult } from "@/lib/bible-fetch";
import { CHAPTER_END, chapterOf, numbersOf, textOf, unpackBook, versesOf, type BibleVerse, type PackedBible } from "@/lib/bible-pack";
import { BIBLE_SECTIONS, getBookById, type BibleBook, type BibleSection, type Testament } from "@/lib/bible-structure";
import { getBibleVersion, type BibleVersion } from "@/lib/bible-versions";
import { headlineScript } from "@/theme/typography";

/** The books of each Bible kept in the app, by version and USFM code. */
const CONTENTS: Record<string, Record<string, { chapters: number; empty?: number[]; name?: string } | undefined> | undefined> = contents;

/** Each holds about 2 MB, so none is read before it is needed. */
const TEXTS: Record<string, () => PackedBible> = {
  iov: () => require("@/assets/bibles/iov.json"),
  lxx2012: () => require("@/assets/bibles/lxx2012.json"),
  greek: () => require("@/assets/bibles/greek.json"),
  elizabeth: () => require("@/assets/bibles/elizabeth.json"),
  "elizabeth-civil": () => require("@/assets/bibles/elizabeth-civil.json"),
  "romanian-1914": () => require("@/assets/bibles/romanian-1914.json"),
};

/** Whether the text is in the app. The King James Version comes from the internet the first time. */
export function isKept(version: BibleVersion): boolean {
  return version.id in TEXTS;
}

/**
 * The name in a Bible’s own header. Greek, Church Slavonic, and civil Cyrillic use that Bible’s
 * name for the whole title. English headers keep the name the reader already knows, including “Psalm”.
 */
export function readerHeading(book: Pick<BibleBook, "id" | "name" | "ownName">, chapter?: number): string {
  const native = book.ownName && headlineScript(book.ownName) !== "latin" ? book.ownName : null;
  const name = native ?? (book.id === "psalms" ? "Psalm" : book.name);
  return chapter == null ? name : `${name} ${chapter}`;
}

/** The book as this Bible has it, or null when it has no such book. */
export function bookIn(version: BibleVersion, id: string): BibleBook | null {
  const book = getBookById(id);
  if (!book) return null;
  const own = isKept(version) ? CONTENTS[version.id]?.[book.code] : { chapters: book.chapters };
  if (!own || own.chapters === 0) return null;
  const numbers = Array.from({ length: own.chapters }, (_, index) => index + 1);
  return {
    ...book,
    // The Septuagint reads Nehemiah as chapters 11 to 23 of Ezra.
    name: id === "ezra" && own.chapters > 10 ? "Ezra and Nehemiah" : book.name,
    ownName: own.name,
    chapters: numbers.filter((chapter) => !own.empty?.includes(chapter)),
  };
}

export function sectionsIn(version: BibleVersion, testament: Testament): BibleSection[] {
  return BIBLE_SECTIONS.filter((section) => section.testament === testament).map((section) => ({
    ...section,
    books: section.books.flatMap(({ id }) => bookIn(version, id) ?? []),
  }));
}

/** Chapters whose text some Bibles have under another number or inside another book. */
const RENUMBERED: Record<string, [bookId: string, chapter: number]> = {
  "esther 11": ["esther", 1],
  "esther 12": ["esther", 1],
  "esther 13": ["esther", 3],
  "esther 14": ["esther", 4],
  "esther 15": ["esther", 5],
  "esther 16": ["esther", 8],
  "joel 4": ["joel", 3],
  "malachi 4": ["malachi", 3],
  "proverbs 30": ["proverbs", 24],
  "prayerofazariah 1": ["daniel", 3],
};

/** Where this Bible has a chapter that it does not list under the same book and number. */
export function elsewhereIn(version: BibleVersion, bookId: string, chapter: number): { book: BibleBook; chapter: number } | null {
  const [id, number] =
    bookId === "nehemiah"
      ? (["ezra", chapter + 10] as const)
      : bookId === "ezra"
        ? (["nehemiah", chapter - 10] as const)
        : (RENUMBERED[`${bookId} ${chapter}`] ?? [bookId, chapter]);
  const book = bookIn(version, id);
  return book?.chapters.includes(number) ? { book, chapter: number } : null;
}

const opened = new Map<string, Uint8Array>();

function placesOf(id: string, code: string): Uint8Array {
  const key = `${id} ${code}`;
  let places = opened.get(key);
  if (!places) {
    places = unpackBook(TEXTS[id](), code);
    opened.set(key, places);
  }
  return places;
}

/** The verses of a chapter in a Bible kept in the app. None when it does not have the chapter. */
export function keptChapter(version: BibleVersion, bookId: string, chapter: number): BibleVerse[] {
  const book = bookIn(version, bookId);
  if (!book?.chapters.includes(chapter)) return [];
  const { letters } = TEXTS[version.id]();
  return versesOf(textOf(chapterOf(placesOf(version.id, book.code), letters, chapter), letters));
}

/** How many numbered verses there are. "1-2" is two, and text before verse 1 is none. */
export function countVerses(verses: BibleVerse[]): number {
  return verses.reduce((count, { verse }) => {
    const [first, last] = numbersOf(verse);
    return first === 0 ? count : count + last - first + 1;
  }, 0);
}

export const SEARCH_LIMIT = 200;

/** Accents, and the marks and small raised letters of the traditional Slavonic script. */
const MARK = /[\u0300-\u036f\u0483-\u0487\u2de0-\u2dff\ua67e]/g;

/** Letters as a search compares them: without case, marks or the Greek final sigma. */
function plain(text: string): string {
  return text.normalize("NFD").replace(MARK, "").toLowerCase().replace(/ς/g, "σ").replace(/[’ʼ]/g, "'");
}

/** The chapters that have these plain letters in a row. `kinds` is the plain letter of each place, 0 for a mark. */
function chaptersWith(places: Uint8Array, letters: string, kinds: Uint16Array, words: string): number[] {
  const end = letters.indexOf(CHAPTER_END);
  const first = words.charCodeAt(0);
  const found: number[] = [];
  let chapter = 1;
  for (let start = 0; start < places.length; start += 1) {
    const kind = kinds[places[start]];
    if (places[start] === end) chapter += 1;
    if (kind !== first) continue;
    let matched = 1;
    for (let at = start + 1; matched < words.length; at += 1) {
      const next = kinds[places[at]];
      if (next === words.charCodeAt(matched)) matched += 1;
      else if (next !== 0) break;
    }
    if (matched < words.length) continue;
    found.push(chapter);
    start = places.indexOf(end, start) - 1;
    if (start < 0) break;
  }
  return found;
}

/**
 * Finds the verses with these words, in the order of the Bible, and shows them as they come. It looks
 * through a Bible in the app from end to end, and through the King James chapters that were opened before.
 */
export async function searchBible(
  version: BibleVersion,
  query: string,
  signal: AbortSignal,
  show: (results: SearchResult[], done: boolean) => void,
): Promise<void> {
  if (!isKept(version)) {
    const results = await searchFetched(query);
    if (!signal.aborted) show(results, true);
    return;
  }
  // The traditional script shortens the most common words, so its verses are found by their civil letters too.
  const scripts = (version.id === "elizabeth" ? [version, getBibleVersion("elizabeth-civil")] : [version]).map((searched) => {
    const { letters } = TEXTS[searched.id]();
    return { searched, letters, kinds: Uint16Array.from(letters, (letter) => plain(letter).charCodeAt(0) || 0) };
  });
  const words = plain(query);
  const results: SearchResult[] = [];
  let shown = -1;
  for (const { id, code } of [...sectionsIn(version, "OT"), ...sectionsIn(version, "NT")].flatMap((section) => section.books)) {
    // Lets the page answer a tap between two books.
    await new Promise((resolve) => setTimeout(resolve, 0));
    if (signal.aborted) return;
    const chapters = scripts.flatMap(({ searched, letters, kinds }) => chaptersWith(placesOf(searched.id, code), letters, kinds, words));
    for (const chapter of [...new Set(chapters)].sort((a, b) => a - b)) {
      const written = scripts.map(({ searched }) => keptChapter(searched, id, chapter));
      const verses = written[0].filter((_, index) => written.some((script) => plain(script[index].text).includes(words)));
      results.push(...verses.map((verse) => ({ bookId: id, chapter, ...verse })));
    }
    if (results.length >= SEARCH_LIMIT) break;
    if (results.length > shown) show([...results], false);
    shown = results.length;
  }
  show(results.slice(0, SEARCH_LIMIT), true);
}
