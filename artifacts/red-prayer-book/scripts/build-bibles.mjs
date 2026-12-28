/**
 * Makes the Bibles that are kept inside the app from the files listed in assets/bibles/SOURCES.md.
 *
 *   node scripts/build-bibles.mjs <folder that holds the source zips>
 *
 * It stops at anything in a source it does not know, and it compares every finished text with its
 * source before writing it. It needs Node 22.18 or later, because it reads the app's own TypeScript.
 */
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { deflateRawSync } from "node:zlib";
import { strFromU8, unzipSync } from "fflate";
import { CHAPTER_END, chapterOf, joinVerses, textOf, unpackBook, versesOf } from "../lib/bible-pack.ts";

const OUT = path.join(import.meta.dirname, "..", "assets", "bibles");

const SHA256 = {
  "englxxup_usfm.zip": "04d739b493edf5a34256a8924c86db4d1c1620ebcbde181be7a7fb2e03073968",
  "asv-byzantine-nt-only_usfm.zip": "952e89db54908c3627e4898313a1fbd20f6ebf88b70f0c8f708a879c269c8efd",
  "eng-lxx2012_usfm.zip": "88c6c049c51092e85a2f36f8ae4748e5877b72ff5b706e0e08287971ac678bea",
  "engmsb-nt-only_usfm.zip": "5cb5566fe6ffd76eff226b0c293972daf0433280e2c0b5d24fb8d45f37f803ba",
  "grcbrent_usfm.zip": "a3c01a5facdc49ae7d10663919c3f9207062a0d7b0b77338e80885ba26163576",
  "patriarchal-1904-json.zip": "1408882f4c2f13f4ac44e96197dca547926b59c0096ec2a13d7ab1f7fb6f36e0",
  "elizabeth-slavonic-json.zip": "2f24548f45c348a4e539720c08b7384a5104c067fdab2651e578c8ce323f9c3a",
  "elizabeth-slavonic-civil-json.zip": "2f7c4eac327244c098d3150b0420dc4d8d1d4db351b83d40deeec8cb407de859",
  "romanian-synodal-1914-json.zip": "dff195920ee2c774ca744b0a9635f3c2513582c458219ee640f52a17dd668bc7",
};

/** The Greek sources mix capitals, modern accents and the order of the Twelve in their titles. */
const GREEK_NAMES = {
  GEN: "Γένεσις", EXO: "Ἔξοδος", LEV: "Λευϊτικόν", NUM: "Ἀριθμοί", DEU: "Δευτερονόμιον",
  JOS: "Ἰησοῦς Ναυῆ", JDG: "Κριταί", RUT: "Ῥούθ",
  "1SA": "Βασιλειῶν Α΄", "2SA": "Βασιλειῶν Β΄", "1KI": "Βασιλειῶν Γ΄", "2KI": "Βασιλειῶν Δ΄",
  "1CH": "Παραλειπομένων Α΄", "2CH": "Παραλειπομένων Β΄", "1ES": "Ἔσδρας Α΄", EZR: "Ἔσδρας Β΄",
  TOB: "Τωβίτ", JDT: "Ἰουδίθ", EST: "Ἐσθήρ",
  "1MA": "Μακκαβαίων Α΄", "2MA": "Μακκαβαίων Β΄", "3MA": "Μακκαβαίων Γ΄", "4MA": "Μακκαβαίων Δ΄",
  PSA: "Ψαλμοί", MAN: "Προσευχὴ Μανασσῆ", JOB: "Ἰώβ", PRO: "Παροιμίαι", ECC: "Ἐκκλησιαστής",
  SNG: "ᾎσμα ᾀσμάτων", WIS: "Σοφία Σολομῶντος", SIR: "Σοφία Σειράχ",
  HOS: "Ὠσηέ", AMO: "Ἀμώς", MIC: "Μιχαίας", JOL: "Ἰωήλ", OBA: "Ὀβδιού", JON: "Ἰωνᾶς",
  NAM: "Ναούμ", HAB: "Ἀμβακούμ", ZEP: "Σοφονίας", HAG: "Ἀγγαῖος", ZEC: "Ζαχαρίας", MAL: "Μαλαχίας",
  ISA: "Ἠσαΐας", JER: "Ἱερεμίας", BAR: "Βαρούχ", LAM: "Θρῆνοι", LJE: "Ἐπιστολὴ Ἱερεμίου",
  EZK: "Ἰεζεκιήλ", DAN: "Δανιήλ", SUS: "Σωσάννα", BEL: "Βὴλ καὶ Δράκων",
  MAT: "Κατὰ Ματθαῖον", MRK: "Κατὰ Μᾶρκον", LUK: "Κατὰ Λουκᾶν", JHN: "Κατὰ Ἰωάννην",
  ACT: "Πράξεις Ἀποστόλων", ROM: "Πρὸς Ῥωμαίους", "1CO": "Πρὸς Κορινθίους Α΄", "2CO": "Πρὸς Κορινθίους Β΄",
  GAL: "Πρὸς Γαλάτας", EPH: "Πρὸς Ἐφεσίους", PHP: "Πρὸς Φιλιππησίους", COL: "Πρὸς Κολοσσαεῖς",
  "1TH": "Πρὸς Θεσσαλονικεῖς Α΄", "2TH": "Πρὸς Θεσσαλονικεῖς Β΄", "1TI": "Πρὸς Τιμόθεον Α΄", "2TI": "Πρὸς Τιμόθεον Β΄",
  TIT: "Πρὸς Τίτον", PHM: "Πρὸς Φιλήμονα", HEB: "Πρὸς Ἑβραίους", JAS: "Ἰακώβου",
  "1PE": "Πέτρου Α΄", "2PE": "Πέτρου Β΄", "1JN": "Ἰωάννου Α΄", "2JN": "Ἰωάννου Β΄", "3JN": "Ἰωάννου Γ΄",
  JUD: "Ἰούδα", REV: "Ἀποκάλυψις Ἰωάννου",
};

/** Only the books these Bibles call by another name than the King James Version does. */
const ORTHODOX_NAMES = { "1SA": "Kings I", "2SA": "Kings II", "1KI": "Kings III", "2KI": "Kings IV" };
const LXX2012_NAMES = {
  ...ORTHODOX_NAMES,
  MAN: "Prayer of Manasses", SNG: "Song of Songs",
  ISA: "Esias", JER: "Jeremias", LJE: "Epistle of Jeremy", EZK: "Jezekiel", S3Y: "Prayer of Azarias",
  HOS: "Osee", OBA: "Obdias", JON: "Jonas", MIC: "Michaeas", NAM: "Naum", HAB: "Ambacum",
  ZEP: "Sophonias", HAG: "Aggaeus", ZEC: "Zacharias", MAL: "Malachias",
};

const EDITIONS = {
  iov: { names: ORTHODOX_NAMES, from: ["englxxup_usfm.zip", "asv-byzantine-nt-only_usfm.zip"] },
  lxx2012: { names: LXX2012_NAMES, from: ["eng-lxx2012_usfm.zip", "engmsb-nt-only_usfm.zip"] },
  greek: { names: GREEK_NAMES, from: ["grcbrent_usfm.zip", "patriarchal-1904-json.zip"] },
  elizabeth: { from: ["elizabeth-slavonic-json.zip"] },
  "elizabeth-civil": { from: ["elizabeth-slavonic-civil-json.zip"] },
  "romanian-1914": { from: ["romanian-synodal-1914-json.zip"] },
};

/** The Septuagint's Esther and Daniel have codes of their own, but no source has two of either. */
const SAME_BOOK = { ESG: "EST", DAG: "DAN" };

function fail(message) {
  throw new Error(message);
}

// USFM, from eBible.org

const NOT_TEXT = /^\\(?:id|h|toc[123]|mt[12]|cl|b)\b/;
const HEADING = new Set(["is1", "ip"]);
/** `d` is the title of a psalm. LXX2012 has one inside Psalm 115, which stays with the verse before it. */
const PARAGRAPH = new Set(["d", "p", "m", "q1", "q2", "mi", "nb"]);

/** The Greek Sirach gives the name of the book a second time, where its prologue ends. */
const REPEATED_TITLE = "\\s1 ΣΟΦΙΑ ΣΕΙΡΑΧ.";

/**
 * Numbers that stand without words in the two sources of LXX2012. The Septuagint has the verses of
 * 1 Kings elsewhere, and the Majority Text does not have the others.
 */
const WITHOUT_WORDS = new Set(["1KI 7:1-12", "1KI 14:1-20", "LUK 17:36", "ACT 8:37", "ACT 15:34", "ACT 24:7"]);

/** Slips in the two sources of LXX2012 that leave no space between two words, or one where none belongs. */
const SLIPS = {
  "08-JDGeng-lxx2012.usfm": ["ordering\\add it", "ordering \\add it"],
  "20-PSAeng-lxx2012.usfm": ["lions'\\add*whelps", "lions'\\add* whelps"],
  "21-PROeng-lxx2012.usfm": ["her ways :", "her ways:"],
  "24-ISAeng-lxx2012.usfm": ["one , and", "one, and"],
  "27-EZKeng-lxx2012.usfm": ["this\\add city", "this \\add city"],
  "72-LUKengmsb.usfm": ["forgive sins ” ", "forgive sins” "],
};

/** Leaves the notes of LXX2012 out, with its older verse numbers and the sign it sets after a plural "you". */
function withoutNotes(source, file) {
  const text = source
    .replace(/\\(f|x|vp) .*?\\\1\*/g, "")
    .replaceAll("⌃", "")
    // The same letters, written so that a search finds them.
    .replaceAll("ﬁ", "fi")
    .replaceAll("ﬂ", "fl");
  const [slip, meant] = SLIPS[file] ?? ["", ""];
  if (slip && text.split(slip).length !== 2) fail(`${file} does not have "${slip}" once`);
  return text.replace(slip, meant);
}

const linesOf = (source) =>
  source
    .replace(/^\uFEFF/, "")
    .split(/\r?\n/)
    .map((line) => line.trimEnd())
    .filter((line) => line && line !== REPEATED_TITLE && !NOT_TEXT.test(line));

function plain(text, where) {
  const words = text
    .replace(/\\w ([^|\\]*)\|[^\\]*\\w\*/g, "$1")
    .replace(/\\(?:add|sc) /g, "")
    .replace(/\\(?:add|sc)\*/g, "");
  if (/[\\|]/.test(words)) fail(`${where} has a mark this script does not know: ${text}`);
  return words.replace(/ +/g, " ").trim();
}

/** Text that stands before the first verse of a chapter becomes verse 0. */
function readUsfm(source, file) {
  const chapters = [];
  let before = "";
  let verse = null;
  for (const line of linesOf(source)) {
    const [, marker, rest] = /^\\([a-z]+\d?)(?: +(.*))?$/.exec(line) ?? fail(`${file}: ${line}`);
    if (marker === "c") {
      if (Number(rest) !== chapters.length + 1) fail(`${file}: chapter ${rest} is out of order`);
      chapters.push([]);
      verse = null;
    } else if (marker === "v") {
      const [, number, text] = /^(\d+(?:[a-z]|-\d+)?)(?: +(.*))?$/.exec(rest) ?? fail(`${file}: ${line}`);
      if (before) chapters.at(-1).push({ verse: "0", text: before });
      before = "";
      verse = { verse: number, text: plain(text ?? "", file) };
      chapters.at(-1).push(verse);
    } else if (HEADING.has(marker) || PARAGRAPH.has(marker)) {
      const words = plain(rest ?? "", file);
      if (!words) continue;
      if (!verse) before = `${before} ${words}`.trim();
      else if (HEADING.has(marker)) fail(`${file} has a heading inside a chapter: ${words}`);
      else verse.text = `${verse.text} ${words}`.trim();
    } else {
      fail(`${file}: unknown line \\${marker}`);
    }
  }
  if (before) fail(`${file}: "${before}" belongs to no verse`);
  return chapters;
}

/** The same file with its marks taken out in one sweep, as a second opinion on `readUsfm`. */
const lettersOfUsfm = (source) =>
  linesOf(source)
    .join("\n")
    .replace(/^\\c \d+|^\\v \d+(?:[a-z]|-\d+)?/gm, "")
    .replace(/\|[^\\]*(?=\\w\*)/g, "")
    .replace(/\\[a-z]+\d?\*?/g, "")
    .replace(/\s+/g, "");

const lettersOf = (chapters) => chapters.flat().map((verse) => verse.text).join("").replace(/\s+/g, "");

function booksOfUsfm(files) {
  const books = {};
  for (const [file, bytes] of Object.entries(files)) {
    if (!file.endsWith(".usfm")) continue;
    const source = withoutNotes(strFromU8(bytes), file);
    const id = /\\id (\w{3})/.exec(source)?.[1] ?? fail(`${file} has no \\id`);
    // The introductions and the list of abbreviations are about the translation. They are not Scripture.
    if (id === "INT" || id === "FRT") continue;
    const chapters = readUsfm(source, file).map((verses, index) =>
      verses.filter(({ verse, text }) => text || !WITHOUT_WORDS.has(`${id} ${index + 1}:${verse}`)),
    );
    if (lettersOf(chapters) !== lettersOfUsfm(source)) fail(`${file} was not read in full`);
    books[SAME_BOOK[id] ?? id] = { chapters };
  }
  return books;
}

// JSON, from only.bible

/** EB Garamond has no ⟦ ⟧. They stand once, around 1 John 5:7 in the Greek. */
const drawable = (text) => text.replaceAll("⟦", "[[").replaceAll("⟧", "]]");

function booksOfJson(files) {
  const [file] = Object.keys(files).filter((name) => name.endsWith(".json"));
  const books = {};
  for (const { code, book, chapter, verse, verse_end: end, text } of JSON.parse(strFromU8(files[file])).verses) {
    if (text !== text.trim() || /[\t\n\f\r]| {2}/.test(text)) fail(`${file}: ${code} ${chapter}:${verse} is not one clean line`);
    const { chapters } = (books[code] ??= { name: book, chapters: [] });
    if (chapter === chapters.length + 1) chapters.push([]);
    if (chapter !== chapters.length) fail(`${file}: ${code} ${chapter} is out of order`);
    chapters[chapter - 1].push({ verse: end > verse ? `${verse}-${end}` : String(verse), text: drawable(text) });
  }
  return books;
}

// Packing

function pack(books) {
  const texts = Object.entries(books).map(([code, { chapters }]) => [code, chapters.map(joinVerses).join(CHAPTER_END)]);
  const letters = [...new Set(texts.map(([, text]) => text).join(""))].sort().join("");
  if (letters.length > 256) fail(`${letters.length} characters do not fit in one byte`);
  const place = new Map([...letters].map((letter, index) => [letter, index]));
  return {
    letters,
    books: Object.fromEntries(
      texts.map(([code, text]) => {
        const bytes = Uint8Array.from(text, (letter) => place.get(letter));
        return [code, deflateRawSync(bytes, { level: 9, memLevel: 9 }).toString("base64")];
      }),
    ),
  };
}

function check(id, books, packed) {
  for (const [code, { chapters }] of Object.entries(books)) {
    const places = unpackBook(packed, code);
    chapters.forEach((verses, index) => {
      const where = `${id} ${code} ${index + 1}`;
      const read = versesOf(textOf(chapterOf(places, packed.letters, index + 1), packed.letters));
      if (JSON.stringify(read) !== JSON.stringify(verses)) fail(`${where} did not come back as it was`);
      if (verses.some((verse) => !verse.text)) fail(`${where} has an empty verse`);
      if (new Set(verses.map((verse) => verse.verse)).size !== verses.length) fail(`${where} uses a number twice`);
    });
  }
}

const source = process.argv[2] ?? fail("Name the folder that holds the source zips.");
const readZip = (name) => {
  const bytes = readFileSync(path.join(source, name));
  const sum = createHash("sha256").update(bytes).digest("hex");
  if (sum !== SHA256[name]) fail(`${name} is not the file these texts were made from.\nExpected ${SHA256[name]}\nFound    ${sum}`);
  const files = unzipSync(bytes);
  return name.endsWith("_usfm.zip") ? booksOfUsfm(files) : booksOfJson(files);
};

/** The Greek Proverbs has a chapter 30 with nothing in it: the Septuagint reads those verses in chapter 24. */
const describe = ({ chapters }, name) => {
  const empty = chapters.flatMap((verses, index) => (verses.length === 0 ? [index + 1] : []));
  return { chapters: chapters.length, empty: empty.length > 0 ? empty : undefined, name };
};

/** One book to a line, so that a change to one book is one changed line. */
const lines = (entries) => `{\n${Object.entries(entries).map(([key, value]) => `${JSON.stringify(key)}: ${JSON.stringify(value)}`).join(",\n")}\n}`;

mkdirSync(OUT, { recursive: true });
const contents = {};
for (const [id, { from, names }] of Object.entries(EDITIONS)) {
  const books = Object.assign({}, ...from.map(readZip));
  const packed = pack(books);
  check(id, books, packed);
  writeFileSync(path.join(OUT, `${id}.json`), `{"letters": ${JSON.stringify(packed.letters)}, "books": ${lines(packed.books)}}\n`);
  contents[id] = Object.fromEntries(
    Object.entries(books).map(([code, book]) => [code, describe(book, names ? names[code] : book.name)]),
  );
  const verses = Object.values(books).flatMap((book) => book.chapters.flat());
  console.log(`${id}: ${Object.keys(books).length} books, ${verses.length} verses, ${packed.letters.length} characters`);
}
writeFileSync(
  path.join(OUT, "contents.json"),
  `{\n${Object.entries(contents).map(([id, books]) => `"${id}": ${lines(books)}`).join(",\n")}\n}\n`,
);
