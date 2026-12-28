export type BibleVersion = {
  id: string;
  code: string;
  name: string;
  license: string;
  /** False for a row that only holds a place until its text is added. */
  ready: boolean;
};

export const DEFAULT_BIBLE_VERSION = "kjv";

/** The text `lib/bible-fetch.ts` reads. It is the version in use even if the picker lists none. */
const KJV: BibleVersion = {
  id: DEFAULT_BIBLE_VERSION,
  code: "KJV",
  name: "King James Version",
  license: "From bible-api.com",
  ready: true,
};

/**
 * The Bible versions the picker lists. To add one, give it a row here and teach
 * `lib/bible-fetch.ts` to read its text. The bracketed rows are placeholders and are
 * replaced as the open source Bibles are chosen.
 */
export const BIBLE_VERSIONS: BibleVersion[] = [
  KJV,
  { id: "placeholder-1", code: "[CODE]", name: "[Translation 1]", license: "[Source and license]", ready: false },
  { id: "placeholder-2", code: "[CODE]", name: "[Translation 2]", license: "[Source and license]", ready: false },
  { id: "placeholder-3", code: "[CODE]", name: "[Translation 3]", license: "[Source and license]", ready: false },
  { id: "placeholder-4", code: "[CODE]", name: "[Translation 4]", license: "[Source and license]", ready: false },
];

export function isBibleVersion(id: unknown): id is string {
  return BIBLE_VERSIONS.some((version) => version.id === id && version.ready);
}

export function getBibleVersion(id: string): BibleVersion {
  return BIBLE_VERSIONS.find((version) => version.id === id && version.ready) ?? KJV;
}
