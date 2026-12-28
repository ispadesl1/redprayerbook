import { useEffect, useRef, useState, type ReactNode } from "react";
import { ScrollView, Text, View } from "react-native";
import { Scripture } from "@/components/bible/Scripture";
import { useBibleVersion } from "@/components/bible/VersionSheet";
import { Eyebrow } from "@/components/ui/cards";
import { PressableScale } from "@/components/ui/PressableScale";
import { useReadingSize } from "@/components/ui/TextSizeSheet";
import { SCREEN_SIDE } from "@/components/ui/VellumScreen";
import { usePalette } from "@/hooks/usePalette";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { isKept } from "@/lib/bible-text";
import { VISIT_MS } from "@/lib/history";
import { firstReading, numbered, readingIn, recordReadingVisit } from "@/lib/readings";
import type { LiturgicalDay } from "@/lib/calendar";
import { hitTarget, rounded } from "@/theme/spacing";
import { face } from "@/theme/typography";

/** How much of the neighboring reading stays in view beside the open one. */
const PEEK = 36;

/** The day's readings in the calendar's order, with the open one below them. */
export function DayReadings({
  day,
  ymd,
  isToday,
  instead,
}: {
  day: LiturgicalDay;
  ymd: string;
  isToday: boolean;
  /** Shown where the text goes while there is none. Only the day brings the calendar's own text. The month just lists the readings. */
  instead?: ReactNode;
}) {
  const C = usePalette();
  const reduced = useReducedMotion();
  const size = useReadingSize(16);
  const [open, setOpen] = useState(() => firstReading(day));
  const [stripWidth, setStripWidth] = useState(0);
  const [listWidth, setListWidth] = useState(0);
  const strip = useRef<ScrollView>(null);
  const places = useRef<{ x: number; width: number }[]>([]);
  const view = useRef({ width: 0, offset: 0 });
  const chosen = useBibleVersion();
  const reading = day.readings[open] ?? day.readings[0];
  const text = reading ? readingIn(chosen, reading) : null;
  const shown = text?.verses.length ? text.version : null;
  const count = day.readings.length;

  useEffect(() => {
    if (!reading || !shown) return;
    const timer = setTimeout(() => recordReadingVisit(shown, reading, ymd), VISIT_MS);
    return () => clearTimeout(timer);
  }, [reading, shown, ymd]);

  const reveal = (index: number, animated: boolean) => {
    const place = places.current[index];
    const { width, offset } = view.current;
    if (!place || width === 0) return;
    const left = Math.max(0, place.x - SCREEN_SIDE - PEEK);
    const right = place.x + place.width + SCREEN_SIDE - width;
    if (offset > left) strip.current?.scrollTo({ x: left, animated });
    else if (offset < right) strip.current?.scrollTo({ x: right + PEEK, animated });
  };

  if (!reading) return <Text style={face("italic", 16, C.ink2)}>No readings are listed for this day.</Text>;
  return (
    <>
      <View style={{ gap: 6 }}>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
          <Eyebrow>{`${count} ${count === 1 ? "reading" : "readings"} ${isToday ? "today" : "this day"}`}</Eyebrow>
          {count > 1 ? <Text style={[face("italic", 13, C.ink2), { flexShrink: 1 }]}>{listWidth > stripWidth ? "Swipe and tap to open" : "Tap to open"}</Text> : null}
        </View>
        <ScrollView
          ref={strip}
          horizontal
          showsHorizontalScrollIndicator={false}
          scrollEventThrottle={32}
          onScroll={(event) => {
            view.current.offset = event.nativeEvent.contentOffset.x;
          }}
          onLayout={(event) => {
            view.current.width = event.nativeEvent.layout.width;
            setStripWidth(event.nativeEvent.layout.width);
            reveal(open, false);
          }}
          onContentSizeChange={setListWidth}
          style={{ marginHorizontal: -SCREEN_SIDE, flexGrow: 0 }}
          contentContainerStyle={{ gap: 8, paddingHorizontal: SCREEN_SIDE }}
        >
          {day.readings.map((item, index) => {
            const on = index === open;
            return (
              <PressableScale
                key={`${index}-${item.display}`}
                onPress={() => {
                  setOpen(index);
                  reveal(index, !reduced);
                }}
                onLayout={(event) => {
                  places.current[index] = event.nativeEvent.layout;
                  if (on) reveal(index, false);
                }}
                accessibilityLabel={`${item.source}, ${item.display}`}
                accessibilityState={{ selected: on }}
                {...({ "aria-pressed": on } as object)}
                style={{
                  minHeight: hitTarget,
                  minWidth: 96,
                  maxWidth: 260,
                  justifyContent: "center",
                  gap: 1,
                  paddingVertical: 3,
                  paddingHorizontal: 13,
                  borderRadius: rounded.capsule,
                  borderWidth: 1,
                  borderColor: on ? C.rubric : C.rule2,
                  backgroundColor: on ? C.rubric : C.paper,
                }}
              >
                <Text numberOfLines={1} style={face("semibold", 12, on ? C.onRubric : C.rubric, 1.15)}>
                  {item.source}
                </Text>
                <Text numberOfLines={1} style={face("regular", 14, on ? C.onRubric : C.ink, 1.25)}>
                  {item.display}
                </Text>
              </PressableScale>
            );
          })}
        </ScrollView>
      </View>
      <View style={{ gap: 4, paddingTop: 4, paddingHorizontal: 2 }}>
        <Eyebrow>{`${reading.source} · ${reading.display}`}</Eyebrow>
        {text?.verses.length ? (
          <>
            {isKept(chosen) ? (
              <Text style={face("italic", 13, C.ink2)}>
                {text.passage
                  ? [chosen.name, text.passage.renumbered ? text.passage.reference : ""].filter(Boolean).join(", ")
                  : "The calendar does not list the verses of this reading, so its own English text is shown."}
              </Text>
            ) : null}
            <Scripture version={text.version} size={size} color={C.ink} leading={1.38}>
              {numbered(text.verses)}
            </Scripture>
          </>
        ) : (
          (instead ?? <Text style={face("italic", 16, C.ink2)}>The text of this reading is not listed for this day.</Text>)
        )}
      </View>
    </>
  );
}
