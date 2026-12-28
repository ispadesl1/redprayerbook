import AsyncStorage from '@react-native-async-storage/async-storage';
import { getBookById } from '@/lib/bible-structure';

export type BibleVerse = {
  verse: number;
  text: string;
};

export type BibleChapter = {
  bookId: string;
  chapter: number;
  verses: BibleVerse[];
  translation: string;
};

/**
 * Convert a bookId from bible-structure.ts to the API format.
 * E.g.: '1john' → '1+john', '2samuel' → '2+samuel', 'genesis' → 'genesis'
 */
function toApiBookId(bookId: string): string {
  if (bookId === 'songofsolomon') return 'song+of+solomon';
  return bookId.replace(/^(\d)/, '$1+');
}

const CHAPTER_MISSING = 'ChapterMissing';

/** True when the translation does not contain the chapter, rather than the request failing. */
export function isChapterMissing(error: unknown): boolean {
  return error instanceof Error && error.name === CHAPTER_MISSING;
}

/** An earlier version of the app stored only verse 1 of the books that have one chapter. */
function isPartialChapter(chapter: BibleChapter): boolean {
  return getBookById(chapter.bookId)?.chapters === 1 && chapter.verses.length <= 1;
}

/** The source breaks lines where its printed page did, sometimes in the middle of a phrase. */
function flowing(text: string): string {
  return text.replace(/\s+/g, ' ').trim();
}

/**
 * Fetch a chapter from the Bible API with caching.
 * Cache key: rpb:bible:{bookId}:{chapter}
 * If cache miss, fetches the King James text from https://bible-api.com
 */
export async function fetchChapter(bookId: string, chapter: number): Promise<BibleChapter> {
  const cacheKey = `rpb:bible:${bookId}:${chapter}`;

  try {
    const cached = await AsyncStorage.getItem(cacheKey);
    if (cached) {
      const stored: BibleChapter = JSON.parse(cached);
      if (!isPartialChapter(stored)) {
        return { ...stored, verses: stored.verses.map((v) => ({ ...v, text: flowing(v.text) })) };
      }
    }
  } catch (err) {
    console.warn(`Failed to read cache for ${cacheKey}:`, err);
  }

  const apiBookId = toApiBookId(bookId);
  // Without this flag "jude 1" means verse 1 of Jude, because the book has one chapter.
  const url = `https://bible-api.com/${apiBookId}+${chapter}?translation=kjv&single_chapter_book_matching=indifferent`;

  try {
    const response = await fetch(url);
    if (response.status === 404) {
      const missing = new Error('This chapter is not in the translation.');
      missing.name = CHAPTER_MISSING;
      throw missing;
    }
    if (!response.ok) {
      throw new Error(`API returned status ${response.status}`);
    }

    const data = await response.json();

    const bibleChapter: BibleChapter = {
      bookId,
      chapter,
      verses: data.verses.map((v: any) => ({
        verse: v.verse,
        text: flowing(v.text),
      })),
      translation: data.translation_id || 'kjv',
    };

    try {
      await AsyncStorage.setItem(cacheKey, JSON.stringify(bibleChapter));
    } catch (err) {
      console.warn(`Failed to cache chapter:`, err);
    }

    return bibleChapter;
  } catch (err) {
    if (isChapterMissing(err)) throw err;
    throw new Error(`Failed to fetch chapter: ${err instanceof Error ? err.message : String(err)}`);
  }
}

export type SearchResult = {
  bookId: string;
  chapter: number;
  verse: number;
  text: string;
};

/**
 * Search all cached Bible chapters for verses containing the given keyword.
 * Only searches chapters that have already been fetched and cached.
 */
export async function searchBibleCache(query: string): Promise<SearchResult[]> {
  if (!query.trim()) return [];

  const normalized = query.trim().toLowerCase();
  const results: SearchResult[] = [];

  try {
    const keys = await AsyncStorage.getAllKeys();
    const bibleKeys = keys.filter((k) => k.startsWith('rpb:bible:'));

    const entries = await AsyncStorage.multiGet(bibleKeys);

    for (const [, value] of entries) {
      if (!value) continue;
      try {
        const chapter: BibleChapter = JSON.parse(value);
        for (const v of chapter.verses) {
          const text = flowing(v.text);
          if (text.toLowerCase().includes(normalized)) {
            results.push({
              bookId: chapter.bookId,
              chapter: chapter.chapter,
              verse: v.verse,
              text,
            });
          }
        }
      } catch {
        // skip malformed cache entries
      }
    }
  } catch (err) {
    console.warn('Failed to search Bible cache:', err);
  }

  return results;
}

/**
 * Clear all cached Bible chapters from AsyncStorage.
 */
export async function clearBibleCache(): Promise<void> {
  try {
    const keys = await AsyncStorage.getAllKeys();
    const bibleKeys = keys.filter((k) => k.startsWith('rpb:bible:'));
    if (bibleKeys.length > 0) {
      await AsyncStorage.multiRemove(bibleKeys);
    }
  } catch (err) {
    console.warn('Failed to clear Bible cache:', err);
  }
}
