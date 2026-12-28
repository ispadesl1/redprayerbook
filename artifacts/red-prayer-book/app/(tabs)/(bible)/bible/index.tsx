import { useEffect, useState } from "react";
import { FlatList, Text, View } from "react-native";
import { router } from "expo-router";
import { ChapterSheet } from "@/components/bible/ChapterSheet";
import { Scripture } from "@/components/bible/Scripture";
import { VersionPill, VersionSheet, useBibleVersion } from "@/components/bible/VersionSheet";
import { CircleButton, Segmented } from "@/components/ui/capsule";
import { Card, CardRule, Eyebrow } from "@/components/ui/cards";
import { Icon } from "@/components/ui/Icon";
import { PressableScale } from "@/components/ui/PressableScale";
import { SearchField } from "@/components/ui/SearchField";
import { SCREEN_SIDE, VellumScreen, useDockInset, useRoomForFixedHeader } from "@/components/ui/VellumScreen";
import { usePalette } from "@/hooks/usePalette";
import type { SearchResult } from "@/lib/bible-fetch";
import { formatReference, formatVerse, type BibleBook, type BibleSection, type Testament } from "@/lib/bible-structure";
import { SEARCH_LIMIT, bookIn, isKept, searchBible, sectionsIn } from "@/lib/bible-text";
import type { BibleVersion } from "@/lib/bible-versions";
import { hitTarget, rounded } from "@/theme/spacing";
import { face } from "@/theme/typography";

const TESTAMENTS: { value: Testament; label: string }[] = [
  { value: "OT", label: "Old Testament" },
  { value: "NT", label: "New Testament" },
];

const openChapter = (bookId: string, chapter: number, verse?: string) =>
  router.push(`/bible/${bookId}/${chapter}${verse ? `?verse=${verse}` : ""}` as never);

export default function BibleBooks() {
  const C = usePalette();
  const bottom = useDockInset();
  const fixedHeader = useRoomForFixedHeader();
  const version = useBibleVersion();
  const [testament, setTestament] = useState<Testament>("NT");
  const [query, setQuery] = useState("");
  const [picking, setPicking] = useState(false);
  const [book, setBook] = useState<BibleBook | null>(null);
  const [versions, setVersions] = useState(false);
  const words = query.trim();
  const found = useMatches(version, words);
  const searched = found?.words === words && found.done;

  const chooseBook = (next: BibleBook) => {
    if (next.chapters.length === 1) return openChapter(next.id, next.chapters[0]);
    setBook(next);
    setPicking(true);
  };

  const header = (
    <View style={{ gap: 10 }}>
      <View style={{ minHeight: hitTarget, flexDirection: "row", alignItems: "center", gap: 8 }}>
        <Text accessibilityRole="header" style={[face("medium", 26, C.ink, 1.15), { flex: 1 }]}>
          Holy Scripture
        </Text>
        <CircleButton icon="history" label="History" fill={C.paper2} onPress={() => router.push("/history" as never)} />
        <VersionPill onPress={() => setVersions(true)} />
      </View>
      <SearchField value={query} onChange={setQuery} label={isKept(version) ? "Search this Bible" : "Search the chapters you have opened"} />
      {words ? null : <Segmented options={TESTAMENTS} value={testament} onChange={setTestament} label="Which testament" />}
    </View>
  );

  return (
    <VellumScreen bottom={bottom} gap={10}>
      {fixedHeader ? header : null}
      <FlatList<BibleSection | SearchResult>
        // The books and the matches share one list, so that a search field inside it is never replaced while typing.
        key={fixedHeader ? (words ? "matches" : testament) : "page"}
        data={words ? (found?.results ?? []) : sectionsIn(version, testament)}
        keyExtractor={(item) => ("books" in item ? item.id : `${item.bookId}-${item.chapter}-${item.verse}`)}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        style={{ flex: 1, marginHorizontal: -SCREEN_SIDE }}
        contentContainerStyle={{ gap: 8, paddingHorizontal: SCREEN_SIDE, paddingBottom: 12 }}
        ListHeaderComponent={fixedHeader ? null : header}
        ListEmptyComponent={
          <Text style={face("italic", 16, C.ink2)}>
            {!searched ? "Searching…" : isKept(version) ? "No verse has those words." : "No verse has those words. The search looks through the chapters you have opened."}
          </Text>
        }
        ListFooterComponent={
          words && found?.results.length && (!searched || (isKept(version) && found.results.length === SEARCH_LIMIT)) ? (
            <Text style={[face("italic", 14, C.ink2), { textAlign: "center", paddingVertical: 6 }]}>
              {searched ? `These are the first ${SEARCH_LIMIT} verses. More words will find fewer.` : "Searching…"}
            </Text>
          ) : null
        }
        renderItem={({ item }) =>
          "books" in item ? <SectionCard version={version} section={item} onChoose={chooseBook} /> : <MatchCard version={version} match={item} />
        }
      />
      {book ? (
        <ChapterSheet
          book={book}
          open={picking}
          onClose={() => setPicking(false)}
          onChoose={(chapter) => {
            setPicking(false);
            openChapter(book.id, chapter);
          }}
        />
      ) : null}
      <VersionSheet open={versions} onClose={() => setVersions(false)} />
    </VellumScreen>
  );
}

function SectionCard({ version, section, onChoose }: { version: BibleVersion; section: BibleSection; onChoose: (book: BibleBook) => void }) {
  return (
    <View style={{ gap: 8 }}>
      <Eyebrow>{section.title}</Eyebrow>
      <Card style={{ paddingVertical: 1, paddingLeft: 15, paddingRight: 13 }}>
        {section.books.map((book, index) => (
          <View key={book.id}>
            {index > 0 ? <CardRule /> : null}
            <BookRow version={version} book={book} onPress={() => onChoose(book)} />
          </View>
        ))}
      </Card>
    </View>
  );
}

function BookRow({ version, book, onPress }: { version: BibleVersion; book: BibleBook; onPress: () => void }) {
  const C = usePalette();
  const count = `${book.chapters.length} ${book.chapters.length === 1 ? "chapter" : "chapters"}`;
  return (
    <PressableScale
      onPress={onPress}
      accessibilityLabel={[book.name, book.ownName, book.deuterocanonical ? "deuterocanonical" : "", count].filter(Boolean).join(", ")}
      style={{ minHeight: 48, flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 8 }}
    >
      <View style={{ flex: 1, gap: 1 }}>
        <Text style={face("medium", 17, C.ink, 1.2)}>{book.name}</Text>
        {book.ownName || book.deuterocanonical ? (
          <Text style={face("italic", 13, C.ink2)}>
            {book.ownName ? (
              <Scripture version={version} size={14} color={C.ink2} leading={1.3}>
                {book.ownName}
              </Scripture>
            ) : null}
            {book.ownName && book.deuterocanonical ? " · " : null}
            {book.deuterocanonical ? "Deuterocanonical" : null}
          </Text>
        ) : null}
      </View>
      <Text style={face("italic", 14, C.ink2)}>{count}</Text>
      <Icon name="chevronRight" size={16} color={C.ink2} />
    </PressableScale>
  );
}

type Matches = { version: BibleVersion; words: string; results: SearchResult[]; done: boolean };

/** Verses with these words, as the search finds them. The last ones stay until the next search has begun. */
function useMatches(version: BibleVersion, words: string): Matches | null {
  const [found, setFound] = useState<Matches | null>(null);

  useEffect(() => {
    if (!words) {
      setFound(null);
      return;
    }
    const search = new AbortController();
    const timer = setTimeout(() => void searchBible(version, words, search.signal, (results, done) => setFound({ version, words, results, done })), 300);
    return () => {
      clearTimeout(timer);
      search.abort();
    };
  }, [version, words]);

  return found?.version === version ? found : null;
}

function MatchCard({ version, match }: { version: BibleVersion; match: SearchResult }) {
  const C = usePalette();
  const book = bookIn(version, match.bookId);
  return (
    <PressableScale
      onPress={() => openChapter(match.bookId, match.chapter, match.verse)}
      style={{
        gap: 3,
        paddingVertical: 11,
        paddingHorizontal: 15,
        borderRadius: rounded.card,
        borderWidth: 1,
        borderColor: C.rule,
        backgroundColor: C.paper2,
      }}
    >
      {book ? <Text style={face("semibold", 16, C.rubric)}>{formatVerse(formatReference(book, match.chapter), match.verse)}</Text> : null}
      <Scripture version={version} size={16} color={C.ink} leading={1.35} numberOfLines={3}>
        {match.text}
      </Scripture>
    </PressableScale>
  );
}
