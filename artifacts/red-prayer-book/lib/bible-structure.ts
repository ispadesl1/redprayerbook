export type Testament = 'OT' | 'NT';

type BookRecord = {
  id: string;
  /** The USFM code, which the Bibles in `assets/bibles` and the daily readings name the book by. */
  code: string;
  name: string;
  abbr: string;
  /** How many chapters the King James text from bible-api.com has. 0 when it does not have the book. */
  chapters: number;
  deuterocanonical?: boolean;
};

/** A book as one Bible has it. `lib/bible-text.ts` makes these. */
export type BibleBook = Omit<BookRecord, 'chapters'> & {
  chapters: number[];
  /** What this Bible calls the book, when that is not `name`. */
  ownName?: string;
};

export type BibleSection<Book = BibleBook> = {
  id: string;
  title: string;
  testament: Testament;
  icon: string;
  books: Book[];
};

/** Every book that one of the Bibles has. */
export const BIBLE_SECTIONS: BibleSection<BookRecord>[] = [
  // ── Old Testament ───────────────────────────────────────────────────────────
  {
    id: 'law',
    title: 'The Law',
    testament: 'OT',
    icon: '✡',
    books: [
      { id: 'genesis',      code: 'GEN', name: 'Genesis',      abbr: 'Gen',  chapters: 50 },
      { id: 'exodus',       code: 'EXO', name: 'Exodus',       abbr: 'Ex',   chapters: 40 },
      { id: 'leviticus',    code: 'LEV', name: 'Leviticus',    abbr: 'Lev',  chapters: 27 },
      { id: 'numbers',      code: 'NUM', name: 'Numbers',      abbr: 'Num',  chapters: 36 },
      { id: 'deuteronomy',  code: 'DEU', name: 'Deuteronomy',  abbr: 'Deut', chapters: 34 },
    ],
  },
  {
    id: 'historical',
    title: 'Historical Books',
    testament: 'OT',
    icon: '📜',
    books: [
      { id: 'joshua',        code: 'JOS', name: 'Joshua',        abbr: 'Josh', chapters: 24 },
      { id: 'judges',        code: 'JDG', name: 'Judges',        abbr: 'Judg', chapters: 21 },
      { id: 'ruth',          code: 'RUT', name: 'Ruth',          abbr: 'Ruth', chapters: 4  },
      { id: '1samuel',       code: '1SA', name: '1 Samuel',      abbr: '1Sa',  chapters: 31 },
      { id: '2samuel',       code: '2SA', name: '2 Samuel',      abbr: '2Sa',  chapters: 24 },
      { id: '1kings',        code: '1KI', name: '1 Kings',       abbr: '1Kg',  chapters: 22 },
      { id: '2kings',        code: '2KI', name: '2 Kings',       abbr: '2Kg',  chapters: 25 },
      { id: '1chronicles',   code: '1CH', name: '1 Chronicles',  abbr: '1Ch',  chapters: 29 },
      { id: '2chronicles',   code: '2CH', name: '2 Chronicles',  abbr: '2Ch',  chapters: 36 },
      { id: 'prayerofmanasseh', code: 'MAN', name: 'Prayer of Manasseh', abbr: 'Man', chapters: 1, deuterocanonical: true },
      { id: '1esdras',       code: '1ES', name: '1 Esdras',      abbr: '1Esd', chapters: 9,  deuterocanonical: true },
      { id: 'ezra',          code: 'EZR', name: 'Ezra',          abbr: 'Ezra', chapters: 10 },
      { id: 'nehemiah',      code: 'NEH', name: 'Nehemiah',      abbr: 'Neh',  chapters: 13 },
      { id: '2esdras',       code: '2ES', name: '2 Esdras',      abbr: '2Esd', chapters: 16, deuterocanonical: true },
      { id: 'tobit',         code: 'TOB', name: 'Tobit',         abbr: 'Tob',  chapters: 14, deuterocanonical: true },
      { id: 'judith',        code: 'JDT', name: 'Judith',        abbr: 'Jth',  chapters: 16, deuterocanonical: true },
      { id: 'esther',        code: 'EST', name: 'Esther',        abbr: 'Est',  chapters: 16 },
      { id: '1maccabees',    code: '1MA', name: '1 Maccabees',   abbr: '1Mac', chapters: 16, deuterocanonical: true },
      { id: '2maccabees',    code: '2MA', name: '2 Maccabees',   abbr: '2Mac', chapters: 15, deuterocanonical: true },
      { id: '3maccabees',    code: '3MA', name: '3 Maccabees',   abbr: '3Mac', chapters: 0,  deuterocanonical: true },
      { id: '4maccabees',    code: '4MA', name: '4 Maccabees',   abbr: '4Mac', chapters: 0,  deuterocanonical: true },
    ],
  },
  {
    id: 'wisdom',
    title: 'Wisdom Books',
    testament: 'OT',
    icon: '✦',
    books: [
      { id: 'psalms',        code: 'PSA', name: 'Psalms',                 abbr: 'Ps',   chapters: 150 },
      { id: 'job',           code: 'JOB', name: 'Job',                    abbr: 'Job',  chapters: 42  },
      { id: 'proverbs',      code: 'PRO', name: 'Proverbs',               abbr: 'Prov', chapters: 31  },
      { id: 'ecclesiastes',  code: 'ECC', name: 'Ecclesiastes',           abbr: 'Eccl', chapters: 12  },
      { id: 'songofsolomon', code: 'SNG', name: 'Song of Solomon',        abbr: 'Song', chapters: 8   },
      { id: 'wisdom',        code: 'WIS', name: 'Wisdom of Solomon',      abbr: 'Wis',  chapters: 19, deuterocanonical: true },
      { id: 'sirach',        code: 'SIR', name: 'Sirach (Ecclesiasticus)',abbr: 'Sir',  chapters: 51, deuterocanonical: true },
    ],
  },
  {
    id: 'major-prophets',
    title: 'Major Prophets',
    testament: 'OT',
    icon: '🔥',
    books: [
      { id: 'isaiah',      code: 'ISA', name: 'Isaiah',      abbr: 'Isa',  chapters: 66 },
      { id: 'jeremiah',    code: 'JER', name: 'Jeremiah',    abbr: 'Jer',  chapters: 52 },
      { id: 'lamentations',code: 'LAM', name: 'Lamentations',abbr: 'Lam',  chapters: 5  },
      { id: 'baruch',      code: 'BAR', name: 'Baruch',      abbr: 'Bar',  chapters: 5,  deuterocanonical: true },
      { id: 'letterofjeremiah', code: 'LJE', name: 'Letter of Jeremiah', abbr: 'LJe', chapters: 0, deuterocanonical: true },
      { id: 'ezekiel',     code: 'EZK', name: 'Ezekiel',     abbr: 'Ezek', chapters: 48 },
      { id: 'daniel',      code: 'DAN', name: 'Daniel',      abbr: 'Dan',  chapters: 12 },
      { id: 'prayerofazariah', code: 'S3Y', name: 'Prayer of Azariah', abbr: 'Aza', chapters: 1, deuterocanonical: true },
      { id: 'susanna',     code: 'SUS', name: 'Susanna',     abbr: 'Sus',  chapters: 1,  deuterocanonical: true },
      { id: 'bel',         code: 'BEL', name: 'Bel and the Dragon', abbr: 'Bel', chapters: 1, deuterocanonical: true },
    ],
  },
  {
    id: 'minor-prophets',
    title: 'Minor Prophets',
    testament: 'OT',
    icon: '✟',
    books: [
      { id: 'hosea',     code: 'HOS', name: 'Hosea',     abbr: 'Hos',  chapters: 14 },
      { id: 'joel',      code: 'JOL', name: 'Joel',      abbr: 'Joel', chapters: 3  },
      { id: 'amos',      code: 'AMO', name: 'Amos',      abbr: 'Amos', chapters: 9  },
      { id: 'obadiah',   code: 'OBA', name: 'Obadiah',   abbr: 'Ob',   chapters: 1  },
      { id: 'jonah',     code: 'JON', name: 'Jonah',     abbr: 'Jon',  chapters: 4  },
      { id: 'micah',     code: 'MIC', name: 'Micah',     abbr: 'Mic',  chapters: 7  },
      { id: 'nahum',     code: 'NAM', name: 'Nahum',     abbr: 'Nah',  chapters: 3  },
      { id: 'habakkuk',  code: 'HAB', name: 'Habakkuk',  abbr: 'Hab',  chapters: 3  },
      { id: 'zephaniah', code: 'ZEP', name: 'Zephaniah', abbr: 'Zeph', chapters: 3  },
      { id: 'haggai',    code: 'HAG', name: 'Haggai',    abbr: 'Hag',  chapters: 2  },
      { id: 'zechariah', code: 'ZEC', name: 'Zechariah', abbr: 'Zech', chapters: 14 },
      { id: 'malachi',   code: 'MAL', name: 'Malachi',   abbr: 'Mal',  chapters: 4  },
    ],
  },
  // ── New Testament ───────────────────────────────────────────────────────────
  {
    id: 'gospels',
    title: 'The Gospels',
    testament: 'NT',
    icon: '✙',
    books: [
      { id: 'matthew', code: 'MAT', name: 'Matthew', abbr: 'Matt', chapters: 28 },
      { id: 'mark',    code: 'MRK', name: 'Mark',    abbr: 'Mark', chapters: 16 },
      { id: 'luke',    code: 'LUK', name: 'Luke',    abbr: 'Luke', chapters: 24 },
      { id: 'john',    code: 'JHN', name: 'John',    abbr: 'John', chapters: 21 },
    ],
  },
  {
    id: 'acts',
    title: 'The Acts',
    testament: 'NT',
    icon: '🕊',
    books: [
      { id: 'acts', code: 'ACT', name: 'Acts of the Apostles', abbr: 'Acts', chapters: 28 },
    ],
  },
  {
    id: 'pauline',
    title: 'Pauline Epistles',
    testament: 'NT',
    icon: '✉',
    books: [
      { id: 'romans',         code: 'ROM', name: 'Romans',           abbr: 'Rom',  chapters: 16 },
      { id: '1corinthians',   code: '1CO', name: '1 Corinthians',    abbr: '1Cor', chapters: 16 },
      { id: '2corinthians',   code: '2CO', name: '2 Corinthians',    abbr: '2Cor', chapters: 13 },
      { id: 'galatians',      code: 'GAL', name: 'Galatians',        abbr: 'Gal',  chapters: 6  },
      { id: 'ephesians',      code: 'EPH', name: 'Ephesians',        abbr: 'Eph',  chapters: 6  },
      { id: 'philippians',    code: 'PHP', name: 'Philippians',      abbr: 'Phil', chapters: 4  },
      { id: 'colossians',     code: 'COL', name: 'Colossians',       abbr: 'Col',  chapters: 4  },
      { id: '1thessalonians', code: '1TH', name: '1 Thessalonians',  abbr: '1Th',  chapters: 5  },
      { id: '2thessalonians', code: '2TH', name: '2 Thessalonians',  abbr: '2Th',  chapters: 3  },
      { id: '1timothy',       code: '1TI', name: '1 Timothy',        abbr: '1Tim', chapters: 6  },
      { id: '2timothy',       code: '2TI', name: '2 Timothy',        abbr: '2Tim', chapters: 4  },
      { id: 'titus',          code: 'TIT', name: 'Titus',            abbr: 'Tit',  chapters: 3  },
      { id: 'philemon',       code: 'PHM', name: 'Philemon',         abbr: 'Phm',  chapters: 1  },
    ],
  },
  {
    id: 'general',
    title: 'General Epistles',
    testament: 'NT',
    icon: '✝',
    books: [
      { id: 'hebrews',  code: 'HEB', name: 'Hebrews',  abbr: 'Heb',  chapters: 13 },
      { id: 'james',    code: 'JAS', name: 'James',    abbr: 'Jas',  chapters: 5  },
      { id: '1peter',   code: '1PE', name: '1 Peter',  abbr: '1Pet', chapters: 5  },
      { id: '2peter',   code: '2PE', name: '2 Peter',  abbr: '2Pet', chapters: 3  },
      { id: '1john',    code: '1JN', name: '1 John',   abbr: '1Jn',  chapters: 5  },
      { id: '2john',    code: '2JN', name: '2 John',   abbr: '2Jn',  chapters: 1  },
      { id: '3john',    code: '3JN', name: '3 John',   abbr: '3Jn',  chapters: 1  },
      { id: 'jude',     code: 'JUD', name: 'Jude',     abbr: 'Jude', chapters: 1  },
    ],
  },
  {
    id: 'revelation',
    title: 'Revelation',
    testament: 'NT',
    icon: '☩',
    books: [
      { id: 'revelation', code: 'REV', name: 'Revelation', abbr: 'Rev', chapters: 22 },
    ],
  },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

const ALL_BOOKS = BIBLE_SECTIONS.flatMap((section) => section.books);

export function getBookById(id: string): BookRecord | undefined {
  return ALL_BOOKS.find((book) => book.id === id);
}

export function getBookByCode(code: string): BookRecord | undefined {
  return ALL_BOOKS.find((book) => book.code === code);
}

export function formatReference({ id, name }: Pick<BibleBook, 'id' | 'name'>, chapter: number): string {
  return `${id === 'psalms' ? 'Psalm' : name} ${chapter}`;
}

/** "Psalm 50:3". Verse 0 is the text that stands before verse 1. */
export function formatVerse(chapterName: string, verse: string): string {
  return verse === '0' ? `${chapterName}, opening words` : `${chapterName}:${verse}`;
}

/** Finds a book by the name a reference uses, such as "Acts" for Acts of the Apostles or "1 Cor". */
export function findBookByName(name: string): BookRecord | undefined {
  const wanted = name.trim().toLowerCase();
  if (!wanted) return undefined;
  return (
    ALL_BOOKS.find((book) => book.name.toLowerCase() === wanted || book.abbr.toLowerCase() === wanted) ??
    ALL_BOOKS.find((book) => book.name.toLowerCase().startsWith(wanted))
  );
}
