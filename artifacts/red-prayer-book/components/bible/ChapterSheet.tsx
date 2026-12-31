import { useRef } from "react";
import { ScrollView, Text, View } from "react-native";
import { PressableScale } from "@/components/ui/PressableScale";
import { Sheet } from "@/components/ui/Sheet";
import { usePalette } from "@/hooks/usePalette";
import { formatReference, type BibleBook } from "@/lib/bible-structure";
import { readerHeading } from "@/lib/bible-text";
import { rounded } from "@/theme/spacing";
import { face } from "@/theme/typography";

const PER_ROW = 6;
const CELL = 54;

/** The chapters of one book. It opens near the chapter being read. */
export function ChapterSheet({
  book,
  open,
  current,
  onClose,
  onChoose,
}: {
  book: BibleBook;
  open: boolean;
  current?: number;
  onClose: () => void;
  onChoose: (chapter: number) => void;
}) {
  const C = usePalette();
  const scroll = useRef<ScrollView>(null);
  const rowsAbove = current ? Math.floor(book.chapters.indexOf(current) / PER_ROW) - 2 : 0;
  return (
    <Sheet open={open} onClose={onClose} title={readerHeading(book)} scrollRef={scroll}>
      <View
        onLayout={() => {
          if (rowsAbove > 0) scroll.current?.scrollTo({ y: rowsAbove * CELL, animated: false });
        }}
        style={{ flexDirection: "row", flexWrap: "wrap", paddingBottom: 4 }}
      >
        {book.chapters.map((chapter) => {
          const on = chapter === current;
          return (
            <View key={chapter} style={{ width: `${100 / PER_ROW}%`, minHeight: CELL, alignItems: "center", justifyContent: "center" }}>
              <PressableScale
                onPress={() => onChoose(chapter)}
                haptic
                accessibilityLabel={formatReference(book, chapter)}
                accessibilityState={{ selected: on }}
                {...(on ? ({ "aria-current": "page" } as object) : null)}
                style={{
                  minWidth: 46,
                  minHeight: 46,
                  alignItems: "center",
                  justifyContent: "center",
                  borderRadius: rounded.capsule,
                  borderWidth: 1,
                  borderColor: on ? C.rubric : C.rule,
                  backgroundColor: on ? C.rubric : C.paper,
                }}
              >
                <Text style={face(on ? "semibold" : "medium", 17, on ? C.onRubric : C.ink)}>{chapter}</Text>
              </PressableScale>
            </View>
          );
        })}
      </View>
    </Sheet>
  );
}
