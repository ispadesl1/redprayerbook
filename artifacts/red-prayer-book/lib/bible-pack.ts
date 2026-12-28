import { inflateSync } from "fflate";

export type BibleVerse = {
  /** The number its Bible gives it: "1", "12a" or "1-2". "0" is text that stands before verse 1. */
  verse: string;
  text: string;
};

/**
 * A Bible as `scripts/build-bibles.mjs` writes it. `letters` holds every character the text uses.
 * Each book, by its USFM code, is a list of places in `letters`, one byte each, deflated and in
 * base64.
 */
export type PackedBible = { letters: string; books: Record<string, string> };

export const CHAPTER_END = "\f";
const VERSE_END = "\n";
const NUMBER_END = "\t";

const BASE64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";

/** Done here because not every JavaScript engine the app runs on has `atob`. */
function fromBase64(text: string): Uint8Array {
  const values = new Uint8Array(128);
  for (let index = 0; index < BASE64.length; index += 1) values[BASE64.charCodeAt(index)] = index;
  const padding = text.endsWith("==") ? 2 : text.endsWith("=") ? 1 : 0;
  const bytes = new Uint8Array((text.length / 4) * 3 - padding);
  for (let from = 0, to = 0; from < text.length; from += 4, to += 3) {
    const group =
      (values[text.charCodeAt(from)] << 18) |
      (values[text.charCodeAt(from + 1)] << 12) |
      (values[text.charCodeAt(from + 2)] << 6) |
      values[text.charCodeAt(from + 3)];
    bytes[to] = group >> 16;
    bytes[to + 1] = group >> 8;
    bytes[to + 2] = group;
  }
  return bytes;
}

export function unpackBook({ books }: PackedBible, code: string): Uint8Array {
  return inflateSync(fromBase64(books[code]));
}

/** The part of a book that is one chapter, counted from 1. */
export function chapterOf(places: Uint8Array, letters: string, chapter: number): Uint8Array {
  const end = letters.indexOf(CHAPTER_END);
  let start = 0;
  for (let passed = 1; passed < chapter; passed += 1) start = places.indexOf(end, start) + 1;
  const stop = places.indexOf(end, start);
  return places.subarray(start, stop < 0 ? places.length : stop);
}

export function textOf(places: Uint8Array, letters: string): string {
  let text = "";
  // A whole book is too many arguments for one call.
  for (let start = 0; start < places.length; start += 4096) {
    const codes = new Array<number>(Math.min(4096, places.length - start));
    for (let index = 0; index < codes.length; index += 1) codes[index] = letters.charCodeAt(places[start + index]);
    text += String.fromCharCode.apply(null, codes);
  }
  return text;
}

/** A verse number is written down only when it is not one more than the number before it. */
export function versesOf(chapter: string): BibleVerse[] {
  if (!chapter) return [];
  let next = 1;
  return chapter.split(VERSE_END).map((line) => {
    const cut = line.indexOf(NUMBER_END);
    const verse = cut < 0 ? String(next) : line.slice(0, cut);
    next = parseInt(verse, 10) + 1;
    return { verse, text: line.slice(cut + 1) };
  });
}

/** The first and the last number of a verse: 1 and 2 for "1-2", and 12 twice for "12a". */
export function numbersOf(verse: string): [first: number, last: number] {
  const [first, last = first] = verse.split("-").map((number) => parseInt(number, 10));
  return [first, last];
}

/** The other way around from `versesOf`. */
export function joinVerses(verses: BibleVerse[]): string {
  let next = 1;
  const lines = verses.map(({ verse, text }) => {
    const line = verse === String(next) ? text : verse + NUMBER_END + text;
    next = parseInt(verse, 10) + 1;
    return line;
  });
  return lines.join(VERSE_END);
}
