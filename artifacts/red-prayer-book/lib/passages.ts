import { numbersOf, type BibleVerse } from "@/lib/bible-pack";
import { findBookByName, formatReference, getBookByCode, type BibleBook } from "@/lib/bible-structure";
import { bookIn, isKept, keptChapter } from "@/lib/bible-text";
import type { BibleVersion } from "@/lib/bible-versions";

/** Verses of one book in a row. Each end is the chapter times 1000 plus the verse, so ends can be compared. */
type Span = { code: string; from: number; to: number };

type PlacedVerse = BibleVerse & { book: BibleBook; chapter: number };

export type Passage = {
  verses: PlacedVerse[];
  /** The passage with the numbers of its Bible, such as "Isaiah 8:23-9:6". */
  reference: string;
  /** Those numbers are not the ones it was asked for by. */
  renumbered: boolean;
};

const at = (chapter: string, verse: string) => Number(chapter) * 1000 + Number(verse);
const chapterAt = (place: number) => Math.floor(place / 1000);

/** Books that the calendar names in its own way. */
const CALENDAR_CODES: Record<string, string> = { "3 Kgs": "1KI", "4 Kgs": "2KI", "Song of the Three": "S3Y" };

const PART = /^((?:\d )?[A-Za-z][A-Za-z ]*?)?\s*(\d[\d.:, -]*?)(?: \(LXX\))?$/;
const RANGE = /^(\d+)(?:[.:](\d+))?(?:-(?:(\d+)[.:])?(\d+))?$/;

/**
 * Reads a reference as the calendar writes it: "Gen 17.15-17, 19; 18.11-14". Null when it names
 * whole chapters, as "Wis 4, 5" does.
 */
function spansOf(reference: string): Span[] | null {
  const spans: Span[] = [];
  let book: ReturnType<typeof getBookByCode>;
  for (const part of reference.split(";")) {
    const [, name, numbers]: (string | undefined)[] = PART.exec(part.trim()) ?? [];
    if (name) book = CALENDAR_CODES[name] ? getBookByCode(CALENDAR_CODES[name]) : findBookByName(name);
    if (!book || !numbers) return null;
    // A book of one chapter is cited by verses alone.
    let chapter = book.chapters === 1 ? "1" : undefined;
    for (const range of numbers.split(",")) {
      const [, first, second, lastChapter, last]: (string | undefined)[] = RANGE.exec(range.trim()) ?? [];
      if (second) chapter = first;
      if (!first || !chapter) return null;
      const from = at(chapter, second ?? first);
      chapter = lastChapter ?? chapter;
      spans.push({ code: book.code, from, to: last ? at(chapter, last) : from });
    }
  }
  return spans;
}

const BRENTON = `
  Gen 32.1-32 = Gen 32.2-33
  Isa 9.2-21 = Isa 9.1-20
  Isa 64.2-12 = Isa 64.1-11
  Jer 31.31-34 = Jer 38.31-34
  Ezek 1.28 = Ezek 1.28-2.1
  Song of the Three 1-66 = Dan 3.24-88
  Joel 2.28-32 = Joel 3.1-5
  Joel 3.1-21 = Joel 4.1-21
  Micah 5.2-15 = Micah 5.1-14
  Rom 16.25-27 = Rom 14.24-26
  3 John 14 = 3 John 14-15`;

const ELIZABETH = `
  3 Kgs 17.23-24 = 3 Kgs 17.22-23
  Prov 13.19-25 = Prov 13.20-26
  Prov 31.28-31 = Prov 31.29-32
  Jer 2.2 = Jer 2.1-2
  Baruch 3.35-37 = Baruch 3.36-38
  Ezek 1.28 = Ezek 1.28-2.1
  Song of the Three 1-66 = Song of the Three 1-65
  Rom 16.25-27 = Rom 14.24-26
  2 Cor 13.13-14 = 2 Cor 13.12-13
  Col 1.2 = Col 1.2-3
  3 John 14 = 3 John 14-15`;

/**
 * Verses that a Bible has under other numbers. On the left are the calendar's, which are those of the
 * King James Version, or of the Septuagint for the Psalms. Only the ends of a passage are looked up
 * here, and only passages that the calendar or the hours use are listed.
 */
const RENUMBERED: Record<string, string> = {
  iov: `${BRENTON}
  Gen 8.4 = Gen 8.3`,
  lxx2012: `
  Gen 5.32 = Gen 6.1
  Gen 8.4 = Gen 8.3
  Gen 22.16-18 = Gen 22.15-17
  Josh 5.15 = Josh 5.16
  Ps 5.4 = Ps 5.3
  Ps 18.15 = Ps 18.14
  Ps 50.12 = Ps 50.10
  Jer 2.2 = Jer 2.1-2
  Jer 31.31-34 = Jer 38.31-34
  Ezek 1.28 = Ezek 1.28-2.1
  Song of the Three 1-66 = Song of the Three 1-65`,
  greek: `${BRENTON}
  Prov 31.8-31 = Prov 24.61-62; 31.10-31
  John 1.39-51 = John 1.40-52
  2 Cor 13.13-14 = 2 Cor 13.12-13`,
  elizabeth: ELIZABETH,
  "elizabeth-civil": ELIZABETH,
  "romanian-1914": `
  Gen 8.16-22 = Gen 8.15-21
  Gen 13.12-18 = Gen 13.13-19
  Exod 40.9-10 = Exod 40.9
  Exod 40.16 = Exod 40.14
  Exod 40.34-35 = Exod 40.31-32
  Ps 5.4 = Ps 5.3
  Ps 50.12 = Ps 50.11
  Prov 10.5-32 = Prov 10.6-33
  Prov 12.12-28 = Prov 12.13-29
  Prov 13.19-25 = Prov 13.20-26
  Prov 14.24-35 = Prov 14.25-36
  Prov 15.19-27 = Prov 15.20-28
  Prov 17.17-28 = Prov 17.18-29
  Prov 23.15-35 = Prov 23.14-34
  Wis 5.15-18 = Wis 5.16-19
  Isa 3.2-14 = Isa 3.1-13
  Isa 5.7 = Isa 5.7-8
  Isa 7.11-16 = Isa 7.10-15
  Isa 55.2 = Isa 55.2-3
  Isa 65.8-13 = Isa 65.7-12
  Jer 2.2 = Jer 2.1-2
  Baruch 3.35-37 = Baruch 3.36-38
  Ezek 1.28 = Ezek 1.28-2.1
  Ezek 43.27 = Ezek 43.26
  Song of the Three 1-66 = Song of the Three 1-65
  Jonah 4.2-11 = Jonah 4.3-12
  Zeph 3.9-19 = Zeph 3.10-20
  Matt 1.23-25 = Matt 1.22-24
  Matt 13.36 = Matt 13.36-37
  Matt 22.39-46 = Matt 22.38-45
  Acts 3.20-26 = Acts 3.21-27`,
};

const read = new Map<string, { asked: Span; own: Span[] }[]>();

function renumberedIn(version: BibleVersion) {
  let entries = read.get(version.id);
  if (!entries) {
    entries = (RENUMBERED[version.id] ?? "").split("\n").flatMap((line) => {
      const [asked, own] = line.split(" = ").map(spansOf);
      return asked && own ? [{ asked: asked[0], own }] : [];
    });
    read.set(version.id, entries);
  }
  return entries;
}

/** The same verses with the numbers this Bible gives them, or the very same span when those are the same. */
function ownSpans(version: BibleVersion, span: Span): Span[] {
  const entries = renumberedIn(version).filter(({ asked }) => asked.code === span.code);
  const whole = entries.find(({ asked }) => asked.from === span.from && asked.to === span.to);
  if (whole) return whole.own;
  const holding = (place: number) => entries.find(({ asked, own }) => own.length === 1 && asked.from <= place && place <= asked.to);
  const start = holding(span.from);
  const end = holding(span.to);
  if (!start && !end) return [span];
  return [
    {
      code: span.code,
      from: start ? start.own[0].from + span.from - start.asked.from : span.from,
      to: end ? end.own[0].to + span.to - end.asked.to : span.to,
    },
  ];
}

/**
 * The verses from one number to another, with a joined verse that reaches into them. A last verse
 * brings the lettered ones that follow it, as 42:17a.
 */
function versesOf(version: BibleVersion, { code, from, to }: Span): PlacedVerse[] {
  const book = bookIn(version, getBookByCode(code)?.id ?? "");
  if (!book) return [];
  return book.chapters
    .filter((chapter) => chapterAt(from) <= chapter && chapter <= chapterAt(to))
    .flatMap((chapter) => keptChapter(version, book.id, chapter).map((verse) => ({ ...verse, book, chapter })))
    .filter(({ chapter, verse }) => {
      const [first, last] = numbersOf(verse);
      return from <= chapter * 1000 + last && chapter * 1000 + first <= to;
    });
}

function referenceOf(runs: PlacedVerse[][]): string {
  let text = "";
  let before: PlacedVerse | undefined;
  for (const run of runs) {
    const first = run[0];
    const last = run[run.length - 1];
    if (before?.book.id !== first.book.id) text += `${text ? "; " : ""}${formatReference(first.book, first.chapter)}:`;
    else text += before.chapter === first.chapter ? ", " : `; ${first.chapter}:`;
    const [start] = first.verse.split("-");
    const end = last.verse.split("-").pop();
    const until = last.chapter === first.chapter ? end : `${last.chapter}:${end}`;
    text += until === start ? start : `${start}-${until}`;
    before = last;
  }
  return text;
}

/** Whether a reference says which verses it is. The calendar has a few that name only whole chapters. */
export function namesVerses(reference: string): boolean {
  return spansOf(reference) !== null;
}

/**
 * A passage in the words of a Bible kept in the app. Null when that Bible does not have it, or when
 * the reference does not say which verses it is.
 */
export function passageIn(version: BibleVersion, reference: string): Passage | null {
  const spans = isKept(version) ? spansOf(reference) : null;
  if (!spans) return null;
  const own = spans.flatMap((span) => ownSpans(version, span));
  const runs = own.map((span) => versesOf(version, span));
  if (runs.some((run) => run.length === 0)) return null;
  return {
    verses: runs.flat(),
    reference: referenceOf(runs),
    renumbered: own.length !== spans.length || own.some((span, index) => span !== spans[index]),
  };
}
