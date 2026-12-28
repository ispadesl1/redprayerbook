import { useCallback, useEffect, useRef, useState } from "react";
import { Platform, Pressable, Text, View, useWindowDimensions, type NativeScrollEvent, type NativeSyntheticEvent } from "react-native";
import { useFocusEffect } from "expo-router";
import * as Haptics from "expo-haptics";
import { useAnimatedRef } from "react-native-reanimated";
import type Animated from "react-native-reanimated";
import { Scripture } from "@/components/bible/Scripture";
import { VerseSheet } from "@/components/bible/VerseSheet";
import { Pill } from "@/components/ui/capsule";
import { ScreenScroll } from "@/components/ui/VellumScreen";
import { useReadingSize } from "@/components/ui/TextSizeSheet";
import { usePalette } from "@/hooks/usePalette";
import { incrementBadge } from "@/lib/badges";
import { numbersOf, type BibleVerse } from "@/lib/bible-pack";
import { formatReference, formatVerse, type BibleBook } from "@/lib/bible-structure";
import { referenceIn, type BibleVersion } from "@/lib/bible-versions";
import { addHighlight, listHighlights, recordBibleChapter, removeHighlight } from "@/lib/db";
import { VISIT_MS, quoteVerse, recordVisit, verseVisit } from "@/lib/history";
import { rounded } from "@/theme/spacing";
import { face } from "@/theme/typography";

/** How far below the top edge a verse still counts as the one being read. */
const READING_LINE = 24;

/** The place of a verse, or of one that holds its number when this Bible letters or joins its verses another way. */
function indexOfVerse(verses: BibleVerse[], wanted: string | undefined): number {
  const exact = verses.findIndex(({ verse }) => verse === wanted);
  if (exact >= 0 || !wanted) return exact;
  const [number] = numbersOf(wanted);
  return verses.findIndex(({ verse }) => {
    const [first, last] = numbersOf(verse);
    return first <= number && number <= last;
  });
}

/** The verses of one chapter. Mount it with a new `key` for each chapter and each Bible. */
export function ChapterText({
  version,
  book,
  chapter,
  verses,
  target,
  start,
  onRead,
  onOpen,
}: {
  version: BibleVersion;
  book: BibleBook;
  chapter: number;
  verses: BibleVerse[];
  /** The verse that was asked for. It is marked, and the page opens at it unless there is a `start`. */
  target?: string;
  /** The verse to open at without marking it. */
  start?: string;
  /** Called with the verse being read as the page moves. */
  onRead: (verse: string) => void;
  onOpen: (chapter: number) => void;
}) {
  const C = usePalette();
  const { fontScale } = useWindowDimensions();
  const size = useReadingSize(18);
  const scroll = useAnimatedRef<Animated.ScrollView>();
  const reference = formatReference(book, chapter);
  const before = book.chapters.filter((item) => item < chapter).pop();
  const after = book.chapters.find((item) => item > chapter);
  const [marked, setMarked] = useState<ReadonlySet<string>>(new Set());
  const [acting, setActing] = useState(false);
  const [held, setHeld] = useState<BibleVerse>(verses[0]);
  const numberWidth = Math.max(16, ...verses.map(({ verse }) => verse.length * 8)) * Math.max(1, fontScale);

  const visit = useRef<{ id?: string; timer?: ReturnType<typeof setTimeout> }>({});
  const targetIndex = indexOfVerse(verses, target);
  const startIndex = start === undefined ? targetIndex : indexOfVerse(verses, start);
  /** `from` is where the page opened. It is not known until the page has moved down to its verse. */
  const place = useRef({ tops: [] as number[], y: 0, landed: false, from: startIndex < 1 ? 0 : null });

  useEffect(() => {
    void recordBibleChapter(book.id, chapter);
  }, [book.id, chapter]);

  /** The verse at the top of the page, or the one it opened at until it is moved. */
  const verseRead = useCallback(() => {
    const { tops, y, from } = place.current;
    if (from === null || Math.abs(y - from) <= 8) return verses[Math.max(0, startIndex)];
    let index = 0;
    while (index + 1 < verses.length && tops[index + 1] <= y + READING_LINE) index += 1;
    return verses[index];
  }, [startIndex, verses]);

  /** Keeps the verse being read once the page has been still for a moment. One visit is one entry. */
  const settle = useCallback(() => {
    clearTimeout(visit.current.timer);
    visit.current.timer = setTimeout(() => {
      const { verse, text } = verseRead();
      const entry = verseVisit(version, book.id, reference, chapter, verse, quoteVerse(version, text));
      recordVisit(entry, visit.current.id);
      visit.current.id = entry.id;
    }, VISIT_MS);
  }, [book.id, chapter, reference, verseRead, version]);

  useFocusEffect(
    useCallback(() => {
      const now = visit.current;
      now.id = undefined;
      settle();
      void listHighlights().then((all) =>
        setMarked(new Set(all.filter((item) => item.version === version.id && item.book === book.id && item.chapter === chapter).map((item) => item.verse))),
      );
      return () => clearTimeout(now.timer);
    }, [book.id, chapter, settle, version.id]),
  );

  const land = () => {
    const top = place.current.tops[startIndex];
    if (place.current.landed || startIndex < 1 || top === undefined) return;
    place.current.landed = true;
    scroll.current?.scrollTo({ y: top, animated: false });
  };

  const onScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    place.current.y = event.nativeEvent.contentOffset.y;
    place.current.from ??= place.current.y;
    onRead(verseRead().verse);
    settle();
  };

  const act = (verse: BibleVerse) => {
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    setHeld(verse);
    setActing(true);
  };

  /** Answers whether the change was stored. When it was not, the verse goes back to how it was. */
  const toggleHighlight = async (): Promise<boolean> => {
    const { verse } = held;
    const spot = { version: version.id, book: book.id, chapter, verse };
    const adding = !marked.has(verse);
    const show = (on: boolean) => setMarked((now) => new Set(on ? [...now, verse] : [...now].filter((item) => item !== verse)));
    show(adding);
    try {
      if (adding) await addHighlight(spot, C.highlight, referenceIn(version, formatVerse(reference, verse)));
      else await removeHighlight(spot);
    } catch {
      show(!adding);
      return false;
    }
    if (adding) incrementBadge("share_verses").catch(() => {});
    return true;
  };

  return (
    <>
      <ScreenScroll
        ref={scroll}
        onScroll={onScroll}
        scrollEventThrottle={64}
        onContentSizeChange={land}
        style={{ marginTop: -10 }}
        contentContainerStyle={{ paddingTop: 5, paddingBottom: 12 }}
      >
        {verses.map((verse, index) => (
          <Pressable
            key={verse.verse}
            onLongPress={() => act(verse)}
            onLayout={(event) => {
              place.current.tops[index] = event.nativeEvent.layout.y;
              if (index === startIndex) land();
            }}
            accessibilityHint="Hold to highlight, copy or share"
            accessibilityActions={[{ name: "act", label: "Highlight, copy or share" }]}
            onAccessibilityAction={() => act(verse)}
            {...({
              onKeyDown: (event: { nativeEvent: { key?: string } }) => {
                if (event.nativeEvent.key === "Enter") act(verse);
              },
            } as object)}
            style={{
              flexDirection: "row",
              alignItems: "flex-start",
              gap: 8,
              marginHorizontal: -8,
              paddingHorizontal: 8,
              paddingVertical: 5,
              borderRadius: rounded.note,
              backgroundColor: marked.has(verse.verse) ? C.highlight : index === targetIndex ? C.paper2 : "transparent",
            }}
          >
            <Text style={[face("semibold", 14, C.rubric), { width: numberWidth }]}>{verse.verse === "0" ? "" : verse.verse}</Text>
            <Scripture version={version} size={size} color={C.ink} italic={verse.verse === "0" && book.id === "psalms"} style={{ flex: 1 }}>
              {verse.text}
            </Scripture>
          </Pressable>
        ))}
        <View style={{ alignItems: "center", gap: 10, paddingTop: 14 }}>
          <Text style={[face("italic", 13, C.ink2), { textAlign: "center" }]}>
            Hold a verse to highlight, copy or share it.{"\n"}
            {version.name}. {version.credit}.
          </Text>
          <View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: 8 }}>
            {before ? <Pill label={formatReference(book, before)} icon="back" onPress={() => onOpen(before)} accessibilityLabel={`Previous, ${formatReference(book, before)}`} /> : null}
            {after ? <Pill label={formatReference(book, after)} iconAfter="chevronRight" onPress={() => onOpen(after)} accessibilityLabel={`Next, ${formatReference(book, after)}`} /> : null}
          </View>
        </View>
      </ScreenScroll>
      <VerseSheet
        open={acting}
        version={version}
        reference={formatVerse(reference, held.verse)}
        text={held.text}
        highlighted={marked.has(held.verse)}
        onHighlight={toggleHighlight}
        onClose={() => setActing(false)}
      />
    </>
  );
}
