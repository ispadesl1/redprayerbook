import { useState } from "react";
import { Text, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { ChapterSheet } from "@/components/bible/ChapterSheet";
import { ChapterText } from "@/components/bible/ChapterText";
import { VersionPill, VersionSheet } from "@/components/bible/VersionSheet";
import { CircleButton } from "@/components/ui/capsule";
import { EmptyCard } from "@/components/ui/cards";
import { Icon } from "@/components/ui/Icon";
import { PressableScale } from "@/components/ui/PressableScale";
import { ScreenScroll, VellumScreen, useDockInset } from "@/components/ui/VellumScreen";
import { useBibleChapter } from "@/hooks/useBibleChapter";
import { usePalette } from "@/hooks/usePalette";
import { announce } from "@/lib/announce";
import { isChapterMissing } from "@/lib/bible-fetch";
import { formatReference, getBookById, type BibleBook } from "@/lib/bible-structure";
import { hitTarget, rounded } from "@/theme/spacing";
import { face } from "@/theme/typography";

const toBooks = () => router.dismissTo("/bible" as never);

export default function ChapterScreen() {
  const params = useLocalSearchParams<{ book: string; chapter: string; verse?: string }>();
  const bottom = useDockInset();
  const book = getBookById(params.book);
  const chapter = Number(params.chapter);
  if (!book || !Number.isInteger(chapter) || chapter < 1 || chapter > book.chapters) {
    return (
      <VellumScreen bottom={bottom} gap={10}>
        <EmptyCard
          icon="book"
          title="That chapter was not found"
          body="Choose a book and a chapter from the list."
          action={{ label: "All books", icon: "book", onPress: toBooks }}
        />
      </VellumScreen>
    );
  }
  return <Reader book={book} chapter={chapter} verse={Number(params.verse) || undefined} />;
}

function Reader({ book, chapter, verse }: { book: BibleBook; chapter: number; verse?: number }) {
  const C = usePalette();
  const bottom = useDockInset();
  const [picking, setPicking] = useState(false);
  const [versions, setVersions] = useState(false);
  const query = useBibleChapter(book.id, chapter);
  const missing = isChapterMissing(query.error);
  const reference = formatReference(book.id, chapter);
  const count = query.data?.verses.length ?? 0;

  const open = (next: number) => {
    setPicking(false);
    if (next === chapter) return;
    router.setParams({ chapter: String(next), verse: undefined });
    announce(formatReference(book.id, next));
  };

  return (
    <VellumScreen bottom={bottom} gap={10}>
      <View style={{ minHeight: hitTarget, flexDirection: "row", alignItems: "center", gap: 8 }}>
        <View style={{ flex: 1, alignItems: "flex-start" }}>
          <PressableScale
            onPress={() => setPicking(true)}
            accessibilityLabel={`${reference}, choose a chapter`}
            style={{ minHeight: hitTarget, maxWidth: "100%", flexDirection: "row", alignItems: "center", gap: 6, borderRadius: rounded.capsule }}
          >
            <Text style={[face("medium", 26, C.ink, 1.15), { flexShrink: 1 }]}>{reference}</Text>
            <Icon name="down" size={16} color={C.rubric} stroke={1.8} />
          </PressableScale>
        </View>
        <CircleButton icon="history" label="History" fill={C.paper2} onPress={() => router.push("/history" as never)} />
        <VersionPill onPress={() => setVersions(true)} />
      </View>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8, borderTopWidth: 1, borderBottomWidth: 1, borderColor: C.rule }}>
        <SubLink label="‹ Books" spoken="All books" onPress={toBooks} />
        <Text style={face("italic", 14, C.ink2)}>{count > 0 ? `${count} ${count === 1 ? "verse" : "verses"}` : " "}</Text>
        {chapter < book.chapters ? (
          <SubLink end label={`${formatReference(book.id, chapter + 1)} ›`} spoken={`Next, ${formatReference(book.id, chapter + 1)}`} onPress={() => open(chapter + 1)} />
        ) : (
          <View style={{ flex: 1 }} />
        )}
      </View>
      {query.data ? (
        <ChapterText key={`${book.id}-${chapter}-${verse ?? ""}`} book={book} chapter={chapter} verses={query.data.verses} target={verse} onOpen={open} />
      ) : (
        <ScreenScroll>
          {missing ? (
            <EmptyCard
              icon="book"
              title="This chapter is not available yet"
              body={`The King James text from bible-api.com does not include ${reference}.`}
              action={{ label: "Other translations", onPress: () => setVersions(true) }}
            />
          ) : query.isError ? (
            <EmptyCard
              icon="alert"
              title="The chapter could not be loaded"
              body="Check your connection and try again."
              action={{ label: query.isFetching ? "Trying again…" : "Try again", icon: "refresh", onPress: () => void query.refetch() }}
            />
          ) : (
            <Text style={face("italic", 16, C.ink2)}>Opening {reference}…</Text>
          )}
        </ScreenScroll>
      )}
      <ChapterSheet book={book} open={picking} current={chapter} onClose={() => setPicking(false)} onChoose={open} />
      <VersionSheet open={versions} onClose={() => setVersions(false)} versions={missing ? [] : undefined} />
    </VellumScreen>
  );
}

function SubLink({ label, spoken, end, onPress }: { label: string; spoken: string; end?: boolean; onPress: () => void }) {
  const C = usePalette();
  return (
    <View style={{ flex: 1, alignItems: end ? "flex-end" : "flex-start" }}>
      <PressableScale onPress={onPress} accessibilityLabel={spoken} style={{ minWidth: hitTarget, minHeight: hitTarget, justifyContent: "center", alignItems: end ? "flex-end" : "flex-start" }}>
        <Text style={[face("medium", 15, C.rubric), { textAlign: end ? "right" : "left" }]}>{label}</Text>
      </PressableScale>
    </View>
  );
}
