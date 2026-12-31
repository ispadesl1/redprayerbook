import { useRef, useState } from "react";
import { Text, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { BibleHeader } from "@/components/bible/BibleHeader";
import { ChapterSheet } from "@/components/bible/ChapterSheet";
import { ChapterText } from "@/components/bible/ChapterText";
import { VersionSheet, useBibleVersion } from "@/components/bible/VersionSheet";
import { EmptyCard } from "@/components/ui/cards";
import { PressableScale } from "@/components/ui/PressableScale";
import { ScreenScroll, VellumScreen, useDockInset } from "@/components/ui/VellumScreen";
import { useBibleChapter } from "@/hooks/useBibleChapter";
import { useLargeText } from "@/hooks/useLargeText";
import { usePalette } from "@/hooks/usePalette";
import { announce } from "@/lib/announce";
import { isChapterMissing } from "@/lib/bible-fetch";
import { formatReference, getBookById, type BibleBook } from "@/lib/bible-structure";
import { bookIn, countVerses, elsewhereIn, readerHeading } from "@/lib/bible-text";
import { BIBLE_VERSIONS } from "@/lib/bible-versions";
import { hitTarget } from "@/theme/spacing";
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
  const large = useLargeText();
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
  const reference = readerHeading(book ?? { ...asked, ownName: undefined }, chapter);
  const count = verses ? countVerses(verses) : 0;
  const after = book?.chapters.find((item) => item > chapter);
  const length = (
    <Text style={[face("italic", 14, C.ink2), { textAlign: "center" }]}>{count > 0 ? `${count} ${count === 1 ? "verse" : "verses"}` : " "}</Text>
  );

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
      <BibleHeader title={reference} onChoose={book ? () => setPicking(true) : undefined} onVersions={() => setVersions(true)} />
      <View style={{ paddingBottom: large ? 8 : 0, borderTopWidth: 1, borderBottomWidth: 1, borderColor: C.rule }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          <SubLink label={"‹\u00a0Books"} spoken="All books" onPress={toBooks} />
          {large ? null : length}
          {book && after ? (
            <SubLink end label={`${formatReference(book, after)}\u00a0›`} spoken={`Next, ${formatReference(book, after)}`} onPress={() => open(book, after)} />
          ) : (
            <View style={{ flex: 1 }} />
          )}
        </View>
        {large ? length : null}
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
  const large = useLargeText();
  return (
    // With large text, the name of the next chapter needs whatever room "Books" leaves.
    <View style={{ flex: large && !end ? undefined : 1, alignItems: end ? "flex-end" : "flex-start" }}>
      <PressableScale onPress={onPress} accessibilityLabel={spoken} style={{ minWidth: hitTarget, minHeight: hitTarget, justifyContent: "center", alignItems: end ? "flex-end" : "flex-start" }}>
        <Text style={[face("medium", 15, C.rubric), { textAlign: end ? "right" : "left" }]}>{label}</Text>
      </PressableScale>
    </View>
  );
}
