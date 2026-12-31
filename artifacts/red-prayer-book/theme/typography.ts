import type { TextStyle } from "react-native";

export const fonts = {
  regular: "EBGaramond_400Regular",
  medium: "EBGaramond_500Medium",
  semibold: "EBGaramond_600SemiBold",
  bold: "EBGaramond_700Bold",
  italic: "EBGaramond_400Regular_Italic",
  mediumItalic: "EBGaramond_500Medium_Italic",
  semiboldItalic: "EBGaramond_600SemiBold_Italic",
  /** English interface headlines. A static cut of Allo (weight 640, optical size 32). */
  display: "Allo_600SemiBold",
  serif: "EBGaramond_400Regular",
  serifBold: "EBGaramond_700Bold",
  serifMedium: "EBGaramond_500Medium",
  serifLight: "EBGaramond_400Regular",
  subhead: "EBGaramond_500Medium",
  body: "EBGaramond_400Regular",
  bodyMedium: "EBGaramond_500Medium",
  bodySemi: "EBGaramond_600SemiBold",
  bodyBold: "EBGaramond_700Bold",
  // Church Slavonic only. EB Garamond lacks letters of its traditional script and stress marks of its civil one.
  slavonic: "Ponomar_400Regular",
  civil: "EBGaramondCivil_400Regular",
};

/** Allo reads larger than EB Garamond, so English headlines are twelve percent smaller. */
export const DISPLAY_SCALE = 0.88;

const SLAVONIC_LETTERS = /[\u0460-\u052F\uA640-\uA69F\u1C80-\u1C8F\u2DE0-\u2DFF\u0483-\u0489]/u;
const GREEK_LETTERS = /\p{Script=Greek}/u;
const CYRILLIC_LETTERS = /\p{Script=Cyrillic}/u;

export type HeadlineScript = "latin" | "greek" | "slavonic" | "civil";

/** Which face a whole headline needs. Slavonic is tested before civil Cyrillic, which shares its block. */
export function headlineScript(text: string): HeadlineScript {
  if (SLAVONIC_LETTERS.test(text)) return "slavonic";
  if (GREEK_LETTERS.test(text)) return "greek";
  if (CYRILLIC_LETTERS.test(text)) return "civil";
  return "latin";
}

type HeadlineSpec = { size: number; line?: number };

const HEADLINES = {
  h1: { size: 34, line: 40 },
  h2: { size: 26, line: 32 },
  h3: { size: 21, line: 28 },
  display32: { size: 32, line: 38 },
  display30: { size: 30, line: 36 },
  display28: { size: 28, line: 34 },
  display27: { size: 27, line: 32 },
  display26: { size: 26, line: 30 },
  display24: { size: 24, line: 31 },
  display24Close: { size: 24, line: 28 },
  display22Bar: { size: 22, line: 29 },
  display22: { size: 22, line: 28 },
  display22Close: { size: 22, line: 25 },
  display20: { size: 20, line: 26 },
  title34: { size: 34 },
  title28: { size: 28 },
  title26: { size: 26 },
  title24: { size: 24 },
  title22: { size: 22 },
} as const satisfies Record<string, HeadlineSpec>;

export type HeadlineToken = keyof typeof HEADLINES;

function allo(spec: HeadlineSpec): TextStyle {
  const fontSize = Math.round(spec.size * DISPLAY_SCALE);
  const style: TextStyle = { fontFamily: fonts.display, fontSize, letterSpacing: Math.round(fontSize * -0.012 * 10) / 10 };
  if (spec.line != null) style.lineHeight = Math.round(spec.line * DISPLAY_SCALE);
  return style;
}

function fallbackFace(script: Exclude<HeadlineScript, "latin">): string {
  if (script === "slavonic") return fonts.slavonic;
  if (script === "civil") return fonts.civil;
  return fonts.medium;
}

/** The face a Bible version already uses for its letters. */
export type KnownFace = "regular" | "slavonic" | "civil";

function scriptOfChar(char: string): "latin" | "greek" | "cyrillic" {
  if (GREEK_LETTERS.test(char)) return "greek";
  if (CYRILLIC_LETTERS.test(char) || SLAVONIC_LETTERS.test(char)) return "cyrillic";
  return "latin";
}

function faceForRun(script: "latin" | "greek" | "cyrillic", sample: string, known?: KnownFace): { family: string; original: boolean } {
  if (script === "latin") return { family: fonts.display, original: false };
  if (script === "greek") return { family: fonts.medium, original: true };
  if (known === "slavonic" || (known !== "civil" && SLAVONIC_LETTERS.test(sample))) return { family: fonts.slavonic, original: true };
  if (known === "civil" || script === "cyrillic") return { family: fonts.civil, original: true };
  return { family: fallbackFace("greek"), original: true };
}

function styleFor(spec: HeadlineSpec, family: string, original: boolean): TextStyle {
  if (!original) return allo(spec);
  const style: TextStyle = { fontFamily: family, fontSize: spec.size };
  if (spec.line != null) style.lineHeight = spec.line;
  return style;
}

/**
 * One style when the headline is a single script. English stays Allo. A known Bible face wins over
 * guessing for Cyrillic, so traditional Slavonic is not drawn with the civil face.
 */
export function headline(token: HeadlineToken, text: string, known?: KnownFace): TextStyle {
  const [first] = headlineRuns(token, text, known);
  return first?.style ?? allo(HEADLINES[token] as HeadlineSpec);
}

/**
 * Latin, Greek, and Cyrillic each keep a face that contains them, so a mixed headline does not
 * drop letters to a system font. A known Bible face chooses the Cyrillic cut.
 */
export function headlineRuns(token: HeadlineToken, text: string, known?: KnownFace): { text: string; style: TextStyle }[] {
  const spec = HEADLINES[token] as HeadlineSpec;
  const parts: { text: string; script: "latin" | "greek" | "cyrillic" }[] = [];
  for (const char of text) {
    const script = /\p{M}/u.test(char) ? (parts.at(-1)?.script ?? "latin") : scriptOfChar(char);
    const last = parts.at(-1);
    if (last && last.script === script) last.text += char;
    else parts.push({ text: char, script });
  }
  if (parts.length === 0) return [{ text: "", style: allo(spec) }];
  return parts.map((part) => {
    const face = faceForRun(part.script, part.text, known);
    return { text: part.text, style: styleFor(spec, face.family, face.original) };
  });
}

export const type = {
  h1: allo(HEADLINES.h1),
  h2: allo(HEADLINES.h2),
  h3: allo(HEADLINES.h3),
  /** 32 on 38, before Allo’s reduction. An hour, a saint, and connecting the service. */
  display32: allo(HEADLINES.display32),
  /** 30 on 36, before Allo’s reduction. Screen titles. Leading 1.2. */
  display30: allo(HEADLINES.display30),
  /** 28 on 34, before Allo’s reduction. Fasting, an intention, the companion, and unread settings. */
  display28: allo(HEADLINES.display28),
  /** 27 on 32, before Allo’s reduction. The hour on Home. */
  display27: allo(HEADLINES.display27),
  /** 26 on 30, before Allo’s reduction. A Bible title and the readings date. */
  display26: allo(HEADLINES.display26),
  /** 24 on 31, before Allo’s reduction. A sheet title. */
  display24: allo(HEADLINES.display24),
  /** 24 on 28, before Allo’s reduction. A rule marked as prayed. */
  display24Close: allo(HEADLINES.display24Close),
  /** 22 on 29, before Allo’s reduction. The title in the top bar. */
  display22Bar: allo(HEADLINES.display22Bar),
  /** 22 on 28, before Allo’s reduction. A day, a screen bar, and a missing screen. */
  display22: allo(HEADLINES.display22),
  /** 22 on 25, before Allo’s reduction. The church-day heading and an empty card. */
  display22Close: allo(HEADLINES.display22Close),
  /** 20 on 26, before Allo’s reduction. The saint on Home. */
  display20: allo(HEADLINES.display20),
  /** 34, with the face’s own leading. Calendar. */
  title34: allo(HEADLINES.title34),
  /** 28, with the face’s own leading. A typed note title uses note28. */
  title28: allo(HEADLINES.title28),
  /** 26, with the face’s own leading. The month on Calendar. */
  title26: allo(HEADLINES.title26),
  /** 24, with the face’s own leading. A badge’s name. */
  title24: allo(HEADLINES.title24),
  /** 22, with the face’s own leading. Jump to page. */
  title22: allo(HEADLINES.title22),
  /** 34, on the text face. A typed name may be Greek or Slavonic. */
  name34: { fontFamily: fonts.medium, fontSize: 34 },
  /** 28, on the text face. A typed note title may be Greek or Slavonic. */
  note28: { fontFamily: fonts.medium, fontSize: 28 },
  body: { fontFamily: fonts.regular, fontSize: 18, lineHeight: 28 },
  serifBody: { fontFamily: fonts.regular, fontSize: 20.5, lineHeight: 33 },
  caption: { fontFamily: fonts.italic, fontSize: 16, lineHeight: 22 },
  smallCaps: {
    fontFamily: fonts.medium,
    fontSize: 16,
    lineHeight: 22,
    letterSpacing: 0.9,
    fontVariant: ["small-caps" as const],
  },
} as const;

/** One line of type: a named face, a size, a color, and leading as a multiple of the size. */
export function face(font: keyof typeof fonts, size: number, color: string, leading = 1.3): TextStyle {
  return { fontFamily: fonts[font], fontSize: size, lineHeight: Math.round(size * leading), color };
}
