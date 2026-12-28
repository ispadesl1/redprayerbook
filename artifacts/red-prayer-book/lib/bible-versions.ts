export type BibleVersion = {
  id: string;
  /** Stands for the name where there is little room. */
  code: string;
  name: string;
  language: string;
  /** The language as browsers and screen readers name it. */
  lang: "en" | "el" | "cu" | "ro";
  /** Which face of `theme/typography.ts` its letters need. */
  font: "regular" | "slavonic" | "civil";
  /** Where the text is from. `assets/bibles/SOURCES.md` has the full record. */
  credit: string;
};

export const DEFAULT_BIBLE_VERSION = "kjv";

/** The only Bible that is not kept in the app. `lib/bible-fetch.ts` reads it. */
const KJV: BibleVersion = {
  id: DEFAULT_BIBLE_VERSION,
  code: "KJV",
  name: "King James Version",
  language: "English",
  lang: "en",
  font: "regular",
  credit: "From bible-api.com",
};

/** The Bibles the picker lists. `lib/bible-text.ts` reads all but the first. */
export const BIBLE_VERSIONS: BibleVersion[] = [
  KJV,
  {
    id: "iov",
    code: "IOV",
    name: "International Orthodox Version",
    language: "English",
    lang: "en",
    font: "regular",
    credit: "Public domain, from eBible.org",
  },
  {
    id: "lxx2012",
    code: "LXX2012",
    name: "LXX2012",
    language: "English",
    lang: "en",
    font: "regular",
    credit: "Public domain, from eBible.org: LXX2012 Old Testament and Majority Standard Bible New Testament",
  },
  {
    id: "greek",
    code: "GRK",
    name: "Greek Orthodox Bible",
    language: "Ancient Greek",
    lang: "el",
    font: "regular",
    credit: "Public domain, from eBible.org and only.bible",
  },
  {
    id: "elizabeth",
    code: "ELZ",
    name: "Church Slavonic Elizabeth Bible, traditional script",
    language: "Church Slavonic",
    lang: "cu",
    font: "slavonic",
    credit: "Public domain, from only.bible",
  },
  {
    id: "elizabeth-civil",
    code: "ELZ-C",
    name: "Church Slavonic Elizabeth Bible, civil\u00a0Cyrillic script",
    language: "Church Slavonic",
    lang: "cu",
    font: "civil",
    credit: "Public domain, from only.bible",
  },
  {
    id: "romanian-1914",
    code: "RO\u00a01914",
    name: "Romanian Orthodox Synodal Bible\u00a01914",
    language: "Romanian",
    lang: "ro",
    font: "regular",
    credit: "Public domain, from only.bible",
  },
];

export function isBibleVersion(id: unknown): id is string {
  return BIBLE_VERSIONS.some((version) => version.id === id);
}

export function getBibleVersion(id: string): BibleVersion {
  return BIBLE_VERSIONS.find((version) => version.id === id) ?? KJV;
}

/** Words of a Bible between quotation marks. An English one's own marks become single inside them. */
export function inQuotes({ lang }: BibleVersion, text: string): string {
  return `“${lang === "en" ? text.replace(/“/g, "‘").replace(/”/g, "’") : text}”`;
}

/** "Psalm 151:1 (IOV)". A reference to the King James Version stands alone. */
export function referenceIn(version: BibleVersion, reference: string): string {
  return version.id === DEFAULT_BIBLE_VERSION ? reference : `${reference} (${version.code})`;
}
