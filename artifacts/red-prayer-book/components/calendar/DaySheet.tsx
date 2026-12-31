import { useDeferredValue } from "react";
import { Pressable, Text, View } from "react-native";
import { router } from "expo-router";
import { Scripture } from "@/components/bible/Scripture";
import { useBibleVersion } from "@/components/bible/VersionSheet";
import { FadeInBlock, SmallCaps } from "@/components/ui/manuscript";
import { usePalette } from "@/hooks/usePalette";
import { isKept } from "@/lib/bible-text";
import { dayNotes, dayTitle, fastLines, MONTHS, WEEKDAYS, type LiturgicalDay, type Reading } from "@/lib/calendar";
import { namesVerses } from "@/lib/passages";
import { localYmd, type CalendarStyle } from "@/lib/prefs";
import { readingIn } from "@/lib/readings";
import { fonts, headline } from "@/theme/typography";
import { SaintMark } from "@/components/saints/SaintMark";
import { feastFrameFor, portraitName } from "@/lib/saint-icons";

type Props = {
  date: Date;
  style: CalendarStyle;
  day: LiturgicalDay | undefined;
  loading: boolean;
  failed: boolean;
  textFailed?: boolean;
  onRetry?: () => void;
};

export function DayEntry({ date, style, day, loading, failed, textFailed, onRetry }: Props) {
  const C = usePalette();
  const chosen = useBibleVersion();
  const kept = isKept(chosen);
  const heading = day ? dayTitle(day) : "";
  const iconName = day ? portraitName(heading, day) : "";
  const notes = day ? dayNotes(day) : "";
  const fast = day ? fastLines(day) : null;
  const ymd = localYmd(date);
  const church =
    day && style === "old"
      ? `${WEEKDAYS[date.getDay()]}, ${date.getDate()} ${MONTHS[date.getMonth()]} · Old Calendar ${day.churchDay} ${MONTHS[(day.churchMonth || 1) - 1]}`
      : `${WEEKDAYS[date.getDay()]}, ${date.getDate()} ${MONTHS[date.getMonth()]}`;

  return (
    <FadeInBlock token={`${date.toDateString()}-${style}`}>
      <View style={{ marginTop: 26, borderTopWidth: 1, borderTopColor: C.rule2, paddingTop: 18 }}>
        <SmallCaps size={15}>{church}</SmallCaps>
        <View style={{ minHeight: 64, marginTop: 6, flexDirection: "row", alignItems: "center", gap: 12 }}>
          {day ? <SaintMark name={iconName} size={56} greatFeast={feastFrameFor(iconName, day)} /> : null}
          <View style={{ flex: 1 }}>
          {heading ? (
            <Text style={[headline("display22", heading), { color: C.ink }]} numberOfLines={3}>
              {heading}
            </Text>
          ) : failed ? (
            <Text style={[headline("display22", "Commemorations unavailable"), { color: C.ink }]}>Commemorations unavailable</Text>
          ) : (
            <Text style={{ fontFamily: fonts.italic, fontSize: 18, lineHeight: 28, color: C.ink2 }}>
              {loading ? "Loading the commemorations…" : "No commemoration was listed for this day."}
            </Text>
          )}
          </View>
        </View>
        {failed && !day ? (
          <Pressable onPress={onRetry} style={{ minHeight: 44, justifyContent: "center" }}>
            <Text style={{ color: C.rubric, fontFamily: fonts.regular, fontSize: 18 }}>Try again</Text>
          </Pressable>
        ) : null}
        {notes ? (
          <Text style={{ fontFamily: fonts.italic, fontSize: 17, lineHeight: 24, color: C.ink2, marginTop: 6 }} numberOfLines={3}>
            {notes}
          </Text>
        ) : null}
        {day ? (
          <View style={{ marginTop: 14, gap: 8 }}>
            {fast?.title ? <Line label="Fast" value={fast.title} /> : null}
            {fast?.detail && !fast.detail.startsWith("Abstain from") ? (
              <Text style={{ fontFamily: fonts.italic, fontSize: 17, lineHeight: 24, color: C.ink2 }}>{fast.detail}</Text>
            ) : null}
            {day.abstentions.length > 0 ? <Line label="Abstain" value={day.abstentions.join(", ")} /> : null}
            {day.tone != null ? <Line label="Tone" value={String(day.tone)} /> : null}
            <View style={{ minHeight: 240 }}>
              {day.readings.length === 0 ? (
                <Text style={{ fontFamily: fonts.italic, color: C.ink2, fontSize: 16 }}>No readings were listed.</Text>
              ) : (
                day.readings.map((reading) => (
                  <View key={`${reading.source}-${reading.display}`} style={{ marginTop: 8 }}>
                    <SmallCaps size={15}>
                      {reading.source} · {reading.display}
                    </SmallCaps>
                    <ReadingBody reading={reading} />
                  </View>
                ))
              )}
            </View>
            {kept && day.readings.length > 0 ? (
              <Text style={{ fontFamily: fonts.italic, color: C.ink2, fontSize: 16, marginTop: 8 }}>
                The text of the readings is from the {chosen.name}.
              </Text>
            ) : null}
            {textFailed && day.readings.some((reading) => reading.verses.length === 0 && !(kept && namesVerses(reading.shortDisplay))) ? (
              <Text style={{ fontFamily: fonts.italic, color: C.ink2, fontSize: 16, marginTop: 8 }}>
                The reading text could not be loaded.
              </Text>
            ) : null}
            {day.stories.slice(0, 2).map((story) => {
              const excerpt = story.story.length > 700 ? `${story.story.slice(0, 700).trimEnd()}…` : story.story;
              return (
                <View key={story.title} style={{ marginTop: 12 }}>
                  <Pressable
                    accessibilityRole="link"
                    accessibilityLabel={`Life of ${story.title}`}
                    onPress={() => router.push(`/saints/${ymd}?name=${encodeURIComponent(story.title)}` as never)}
                    style={{ minHeight: 44, justifyContent: "center" }}
                  >
                    <SmallCaps size={15}>{story.title}</SmallCaps>
                  </Pressable>
                  {excerpt ? (
                    <Text style={{ fontFamily: fonts.regular, fontSize: 16, lineHeight: 24, color: C.ink, marginTop: 4 }}>
                      {excerpt}
                    </Text>
                  ) : null}
                </View>
              );
            })}
          </View>
        ) : null}
      </View>
    </FadeInBlock>
  );
}

/**
 * The text of one reading. Some days have readings from fifteen books, and each book is unpacked the
 * first time. That waits until the day itself is on the page, so that a tap on the month is answered at once.
 */
function ReadingBody({ reading }: { reading: Reading }) {
  const C = usePalette();
  const chosen = useBibleVersion();
  const version = useDeferredValue(chosen, isKept(chosen) ? null : chosen);
  const text = version ? readingIn(version, reading) : null;
  if (!text?.verses.length) return <View style={{ minHeight: 26 }} />;
  return (
    <Scripture version={text.version} size={17} color={C.ink} leading={1.53} style={{ marginTop: 4 }}>
      {text.verses.map((verse) => verse.text).join(" ")}
    </Scripture>
  );
}

function Line({ label, value }: { label: string; value: string }) {
  const C = usePalette();
  return (
    <Text style={{ fontFamily: fonts.regular, fontSize: 17, lineHeight: 24, color: C.ink }}>
      <Text style={{ color: C.rubric, fontFamily: fonts.medium, fontVariant: ["small-caps"] }}>{label}  </Text>
      {value}
    </Text>
  );
}
