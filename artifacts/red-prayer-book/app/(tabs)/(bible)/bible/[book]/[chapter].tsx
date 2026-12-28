import { useRef, useState } from "react";
import { Text, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { ChapterSheet } from "@/components/bible/ChapterSheet";
import { ChapterText } from "@/components/bible/ChapterText";
import { VersionPill, VersionSheet, useBibleVersion } from "@/components/bible/VersionSheet";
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
import { bookIn, countVerses, elsewhereIn } from "@/lib/bible-text";
import { BIBLE_VERSIONS } from "@/lib/bible-versions";
import { hitTarget, rounded } from "@/theme/spacing";
import { face } from "@/theme/typography";

const toBooks = () => router.dismissTo("/bible" as never);

export default function ChapterScreen() {
  const params = useLocalSearchParams<{ book: string; chapter: string; verse?: string }>();
  const bottom = useDockInset();
  const book = getBookById(params.book);
  const chapter = Number(params.chapter);
  if (!book || !BIBLE_VERSIONS.some((version) => bookIn(version, book.id)?.chapters.includes(chapter))) {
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
  return <Reader asked={book} chapter={chapter} verse={params.verse || undefined} />;
}

function Reader({ asked, chapter, verse }: { asked: Pick<BibleBook, "id" | "name">; chapter: number; verse?: string }) {
  const C = usePalette();
  const bottom = useDockInset();
  const version = useBibleVersion();
  const [picking, setPicking] = useState(false);
  const [versions, setVersions] = useState(false);
  /** Where the page is, so that another Bible opens at the same verse. */
  const reading = useRef<string | undefined>(undefined);
  const [start, setStart] = useState<string>();
  const book = bookIn(version, asked.id);
  const listed = book?.chapters.includes(chapter) ?? false;
  const elsewhere = listed ? null : elsewhereIn(version, asked.id, chapter);
  const query = useBibleChapter(version, asked.id, chapter);
  const verses = listed && query.data?.length ? query.data : null;
  const reference = formatReference(book ?? asked, chapter);
  const count = verses ? countVerses(verses) : 0;
  const after = book?.chapters.find((item) => item > chapter);

  const open = (to: Pick<BibleBook, "id" | "name">, next: number) => {
    setPicking(false);
    if (to.id === asked.id && next === chapter) return;
    reading.current = undefined;
    setStart(undefined);
    router.setParams({ book: to.id, chapter: String(next), verse: undefined });
    announce(formatReference(to, next));
  };

  return (
    <VellumScreen bottom={bottom} gap={10}>
      <View style={{ minHeight: hitTarget, flexDirection: "row", alignItems: "center", gap: 8 }}>
        <View style={{ flex: 1, alignItems: "flex-start" }}>
          {book ? (
            <PressableScale
              onPress={() => setPicking(true)}
              accessibilityLabel={`${reference}, choose a chapter`}
              style={{ minHeight: hitTarget, maxWidth: "100%", flexDirection: "row", alignItems: "center", gap: 6, borderRadius: rounded.capsule }}
            >
              <Text style={[face("medium", 26, C.ink, 1.15), { flexShrink: 1 }]}>{reference}</Text>
              <Icon name="down" size={16} color={C.rubric} stroke={1.8} />
            </PressableScale>
          ) : (
            <Text accessibilityRole="header" style={face("medium", 26, C.ink, 1.15)}>
              {reference}
            </Text>
          )}
        </View>
        <CircleButton icon="history" label="History" fill={C.paper2} onPress={() => router.push("/history" as never)} />
        <VersionPill onPress={() => setVersions(true)} />
      </View>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8, borderTopWidth: 1, borderBottomWidth: 1, borderColor: C.rule }}>
        <SubLink label="‹ Books" spoken="All books" onPress={toBooks} />
        <Text style={face("italic", 14, C.ink2)}>{count > 0 ? `${count} ${count === 1 ? "verse" : "verses"}` : " "}</Text>
        {book && after ? (
          <SubLink end label={`${formatReference(book, after)} ›`} spoken={`Next, ${formatReference(book, after)}`} onPress={() => open(book, after)} />
        ) : (
          <View style={{ flex: 1 }} />
        )}
      </View>
      {book && verses ? (
        <ChapterText
          key={`${version.id}-${book.id}-${chapter}-${verse ?? ""}`}
          version={version}
          book={book}
          chapter={chapter}
          verses={verses}
          target={verse}
          start={start}
          onRead={(now) => {
            reading.current = now;
          }}
          onOpen={(next) => open(book, next)}
        />
      ) : (
        <ScreenScroll>
          {elsewhere ? (
            <EmptyCard
              icon="book"
              title={`${reference} is not in this Bible`}
              body={`Its text is in ${formatReference(elsewhere.book, elsewhere.chapter)} in the ${version.name}.`}
              action={{ label: `Open ${formatReference(elsewhere.book, elsewhere.chapter)}`, onPress: () => open(elsewhere.book, elsewhere.chapter) }}
            />
          ) : !listed || isChapterMissing(query.error) ? (
            <EmptyCard
              icon="book"
              title={`${reference} is not in this Bible`}
              body={`Choose another Bible to read it here. You have the ${version.name} open.`}
              action={{ label: "Choose another Bible", onPress: () => setVersions(true) }}
            />
          ) : query.isError ? (
            <EmptyCard
              icon="alert"
              title="The chapter could not be loaded"
              body="Check your connection and try again, or choose a Bible that is kept in the app."
              action={{ label: query.isFetching ? "Trying again…" : "Try again", icon: "refresh", onPress: () => void query.refetch() }}
            />
          ) : (
            <Text style={face("italic", 16, C.ink2)}>Opening {reference}…</Text>
          )}
        </ScreenScroll>
      )}
      {book ? <ChapterSheet book={book} open={picking} current={chapter} onClose={() => setPicking(false)} onChoose={(next) => open(book, next)} /> : null}
      <VersionSheet
        open={versions}
        onClose={() => setVersions(false)}
        place={{ bookId: asked.id, chapter }}
        onChange={() => setStart(reading.current)}
      />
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
