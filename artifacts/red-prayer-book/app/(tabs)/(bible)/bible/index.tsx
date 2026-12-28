import { useEffect, useState } from "react";
import { FlatList, Text, View } from "react-native";
import { router } from "expo-router";
import { ChapterSheet } from "@/components/bible/ChapterSheet";
import { VersionPill, VersionSheet } from "@/components/bible/VersionSheet";
import { CircleButton, Segmented } from "@/components/ui/capsule";
import { Card, CardRule, Eyebrow } from "@/components/ui/cards";
import { Icon } from "@/components/ui/Icon";
import { PressableScale } from "@/components/ui/PressableScale";
import { SearchField } from "@/components/ui/SearchField";
import { SCREEN_SIDE, VellumScreen, useDockInset, useRoomForFixedHeader } from "@/components/ui/VellumScreen";
import { usePalette } from "@/hooks/usePalette";
import { searchBibleCache, type SearchResult } from "@/lib/bible-fetch";
import { BIBLE_SECTIONS, formatReference, type BibleBook, type BibleSection, type Testament } from "@/lib/bible-structure";
import { hitTarget, rounded } from "@/theme/spacing";
import { face } from "@/theme/typography";

const TESTAMENTS: { value: Testament; label: string }[] = [
  { value: "OT", label: "Old Testament" },
  { value: "NT", label: "New Testament" },
];

const openChapter = (bookId: string, chapter: number, verse?: number) =>
  router.push(`/bible/${bookId}/${chapter}${verse ? `?verse=${verse}` : ""}` as never);

export default function BibleBooks() {
  const C = usePalette();
  const bottom = useDockInset();
  const fixedHeader = useRoomForFixedHeader();
  const [testament, setTestament] = useState<Testament>("NT");
  const [query, setQuery] = useState("");
  const [picking, setPicking] = useState(false);
  const [book, setBook] = useState<BibleBook | null>(null);
  const [versions, setVersions] = useState(false);
  const words = query.trim();
  const found = useMatches(words);

  const chooseBook = (next: BibleBook) => {
    if (next.chapters === 1) return openChapter(next.id, 1);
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
      <SearchField value={query} onChange={setQuery} label="Search the chapters you have opened" />
      {words ? null : <Segmented options={TESTAMENTS} value={testament} onChange={setTestament} label="Which testament" />}
    </View>
  );

  return (
    <VellumScreen bottom={bottom} gap={10}>
      {fixedHeader ? header : null}
      <FlatList<BibleSection | SearchResult>
        // The books and the matches share one list, so that a search field inside it is never replaced while typing.
        key={fixedHeader ? (words ? "matches" : testament) : "page"}
        data={words ? (found?.results ?? []) : BIBLE_SECTIONS.filter((section) => section.testament === testament)}
        keyExtractor={(item) => ("books" in item ? item.id : `${item.bookId}-${item.chapter}-${item.verse}`)}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        style={{ flex: 1, marginHorizontal: -SCREEN_SIDE }}
        contentContainerStyle={{ gap: 8, paddingHorizontal: SCREEN_SIDE, paddingBottom: 12 }}
        ListHeaderComponent={fixedHeader ? null : header}
        ListEmptyComponent={
          <Text style={face("italic", 16, C.ink2)}>
            {found?.words === words ? "No verse has those words. The search looks through the chapters you have opened." : "Searching…"}
          </Text>
        }
        renderItem={({ item }) => ("books" in item ? <SectionCard section={item} onChoose={chooseBook} /> : <MatchCard match={item} />)}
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

function SectionCard({ section, onChoose }: { section: BibleSection; onChoose: (book: BibleBook) => void }) {
  return (
    <View style={{ gap: 8 }}>
      <Eyebrow>{section.title}</Eyebrow>
      <Card style={{ paddingVertical: 1, paddingLeft: 15, paddingRight: 13 }}>
        {section.books.map((book, index) => (
          <View key={book.id}>
            {index > 0 ? <CardRule /> : null}
            <BookRow book={book} onPress={() => onChoose(book)} />
          </View>
        ))}
      </Card>
    </View>
  );
}

function BookRow({ book, onPress }: { book: BibleBook; onPress: () => void }) {
  const C = usePalette();
  const count = `${book.chapters} ${book.chapters === 1 ? "chapter" : "chapters"}`;
  return (
    <PressableScale
      onPress={onPress}
      accessibilityLabel={[book.name, book.deuterocanonical ? "deuterocanonical" : "", count].filter(Boolean).join(", ")}
      style={{ minHeight: 48, flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 8 }}
    >
      <View style={{ flex: 1, gap: 1 }}>
        <Text style={face("medium", 17, C.ink, 1.2)}>{book.name}</Text>
        {book.deuterocanonical ? <Text style={face("italic", 13, C.ink2)}>Deuterocanonical</Text> : null}
      </View>
      <Text style={face("italic", 14, C.ink2)}>{count}</Text>
      <Icon name="chevronRight" size={16} color={C.ink2} />
    </PressableScale>
  );
}

/** Verses with these words, from chapters already kept on the device. Null until the first search is done. */
function useMatches(words: string): { words: string; results: SearchResult[] } | null {
  const [found, setFound] = useState<{ words: string; results: SearchResult[] } | null>(null);

  useEffect(() => {
    if (!words) {
      setFound(null);
      return;
    }
    let left = false;
    const timer = setTimeout(async () => {
      const results = await searchBibleCache(words);
      if (!left) setFound({ words, results });
    }, 300);
    return () => {
      left = true;
      clearTimeout(timer);
    };
  }, [words]);

  return found;
}

function MatchCard({ match }: { match: SearchResult }) {
  const C = usePalette();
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
      <Text style={face("semibold", 16, C.rubric)}>
        {formatReference(match.bookId, match.chapter)}:{match.verse}
      </Text>
      <Text numberOfLines={3} style={face("regular", 16, C.ink, 1.35)}>
        {match.text}
      </Text>
    </PressableScale>
  );
}
