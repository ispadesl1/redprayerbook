import { useCallback, useEffect, useRef, useState } from "react";
import { Platform, Pressable, Text, View, useWindowDimensions, type NativeScrollEvent, type NativeSyntheticEvent } from "react-native";
import { useFocusEffect } from "expo-router";
import * as Haptics from "expo-haptics";
import { useAnimatedRef } from "react-native-reanimated";
import type Animated from "react-native-reanimated";
import { VerseSheet } from "@/components/bible/VerseSheet";
import { useBibleVersion } from "@/components/bible/VersionSheet";
import { Pill } from "@/components/ui/capsule";
import { ScreenScroll } from "@/components/ui/VellumScreen";
import { useReadingSize } from "@/components/ui/TextSizeSheet";
import { usePalette } from "@/hooks/usePalette";
import { incrementBadge } from "@/lib/badges";
import type { BibleVerse } from "@/lib/bible-fetch";
import { formatReference, type BibleBook } from "@/lib/bible-structure";
import { addHighlight, listHighlights, recordBibleChapter, removeHighlight } from "@/lib/db";
import { VISIT_MS, quoteVerse, recordVisit, verseVisit } from "@/lib/history";
import { rounded } from "@/theme/spacing";
import { face } from "@/theme/typography";

/** How far below the top edge a verse still counts as the one being read. */
const READING_LINE = 24;

/** The verses of one chapter. Mount it with a new `key` for each chapter. */
export function ChapterText({
  book,
  chapter,
  verses,
  target,
  onOpen,
}: {
  book: BibleBook;
  chapter: number;
  verses: BibleVerse[];
  /** The verse to open at. */
  target?: number;
  onOpen: (chapter: number) => void;
}) {
  const C = usePalette();
  const { fontScale } = useWindowDimensions();
  const version = useBibleVersion();
  const size = useReadingSize(18);
  const scroll = useAnimatedRef<Animated.ScrollView>();
  const reference = formatReference(book.id, chapter);
  const [marked, setMarked] = useState<ReadonlySet<number>>(new Set());
  const [acting, setActing] = useState(false);
  const [held, setHeld] = useState<BibleVerse>(verses[0]);
  const numberWidth = Math.max(16, String(verses.length).length * 8) * Math.max(1, fontScale);

  const visit = useRef<{ id?: string; timer?: ReturnType<typeof setTimeout> }>({});
  const targetIndex = verses.findIndex((verse) => verse.verse === target);
  /** `start` is where the page opened. It is not known until the page has moved down to its verse. */
  const place = useRef({ tops: [] as number[], y: 0, landed: false, start: targetIndex < 1 ? 0 : null });

  useEffect(() => {
    void recordBibleChapter(book.id, chapter);
  }, [book.id, chapter]);

  /** Keeps the verse being read once the page has been still for a moment. One visit is one entry. */
  const settle = useCallback(() => {
    clearTimeout(visit.current.timer);
    visit.current.timer = setTimeout(() => {
      const { tops, y, start } = place.current;
      let index = Math.max(0, targetIndex);
      if (start !== null && Math.abs(y - start) > 8) {
        index = 0;
        while (index + 1 < verses.length && tops[index + 1] <= y + READING_LINE) index += 1;
      }
      const verse = verses[index];
      const entry = verseVisit(book.id, reference, chapter, verse.verse, quoteVerse(verse.text));
      recordVisit(entry, visit.current.id);
      visit.current.id = entry.id;
    }, VISIT_MS);
  }, [book.id, chapter, reference, targetIndex, verses]);

  useFocusEffect(
    useCallback(() => {
      const now = visit.current;
      now.id = undefined;
      settle();
      void listHighlights().then((all) =>
        setMarked(new Set(all.filter((item) => item.book === book.id && item.chapter === chapter).map((item) => item.verse))),
      );
      return () => clearTimeout(now.timer);
    }, [book.id, chapter, settle]),
  );

  const land = () => {
    const top = place.current.tops[targetIndex];
    if (place.current.landed || targetIndex < 1 || top === undefined) return;
    place.current.landed = true;
    scroll.current?.scrollTo({ y: top, animated: false });
  };

  const onScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    place.current.y = event.nativeEvent.contentOffset.y;
    place.current.start ??= place.current.y;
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
    const adding = !marked.has(verse);
    const show = (on: boolean) => setMarked((now) => new Set(on ? [...now, verse] : [...now].filter((item) => item !== verse)));
    show(adding);
    try {
      if (adding) await addHighlight(book.id, chapter, verse, C.highlight, book.name);
      else await removeHighlight(book.id, chapter, verse);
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
              if (index === targetIndex) land();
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
              backgroundColor: marked.has(verse.verse) ? C.highlight : verse.verse === target ? C.paper2 : "transparent",
            }}
          >
            <Text style={[face("semibold", 14, C.rubric), { width: numberWidth }]}>{verse.verse}</Text>
            <Text style={[face("regular", size, C.ink, 1.4), { flex: 1 }]}>{verse.text}</Text>
          </Pressable>
        ))}
        <View style={{ alignItems: "center", gap: 10, paddingTop: 14 }}>
          <Text style={[face("italic", 13, C.ink2), { textAlign: "center" }]}>
            Hold a verse to highlight, copy or share it.{"\n"}
            {version.name}. {version.license}.
          </Text>
          <View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: 8 }}>
            {chapter > 1 ? <Pill label={formatReference(book.id, chapter - 1)} icon="back" onPress={() => onOpen(chapter - 1)} accessibilityLabel={`Previous, ${formatReference(book.id, chapter - 1)}`} /> : null}
            {chapter < book.chapters ? <Pill label={formatReference(book.id, chapter + 1)} iconAfter="chevronRight" onPress={() => onOpen(chapter + 1)} accessibilityLabel={`Next, ${formatReference(book.id, chapter + 1)}`} /> : null}
          </View>
        </View>
      </ScreenScroll>
      <VerseSheet
        open={acting}
        reference={`${reference}:${held.verse}`}
        text={held.text}
        highlighted={marked.has(held.verse)}
        onHighlight={toggleHighlight}
        onClose={() => setActing(false)}
      />
    </>
  );
}
