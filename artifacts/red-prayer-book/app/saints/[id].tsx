import { Pressable, Text, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { ManuscriptScroll, Ornament, ReadingText, SmallCaps, StackBar } from "@/components/ui/manuscript";
import { useLiturgicalDay } from "@/hooks/useCalendarData";
import { usePalette } from "@/hooks/usePalette";
import { commemorationLabel, lifeForName, saintOfTheDay, CALENDAR_CREDIT, MONTHS } from "@/lib/calendar";
import { usePrefs } from "@/lib/prefs";
import { fonts, headline } from "@/theme/typography";
import { SaintMark } from "@/components/saints/SaintMark";
import { feastFrameFor, portraitName } from "@/lib/saint-icons";

function dateFromId(id: string | undefined): Date {
  if (id && /^\d{4}-\d{2}-\d{2}$/.test(id)) {
    const [year, month, day] = id.split("-").map(Number);
    return new Date(year, month - 1, day);
  }
  return new Date();
}

export default function SaintDetail() {
  const { id, name } = useLocalSearchParams<{ id: string; name?: string }>();
  const C = usePalette();
  const style = usePrefs((state) => state.calendarStyle);
  const date = dateFromId(id);
  const dayQuery = useLiturgicalDay(date, style);
  const day = dayQuery.data;
  const requested = (typeof name === "string" ? name : "").trim() || (day ? saintOfTheDay(day) : "");
  const life = day && requested ? lifeForName(day.stories, requested) : null;
  const loading = dayQuery.isLoading && !day;
  const failed = dayQuery.isError && !day;
  const heading = life?.title || requested || "This commemoration";
  const saint = day ? saintOfTheDay(day) : "";
  const ownLife = day && saint ? lifeForName(day.stories, saint) : null;
  const framed = feastFrameFor(saint, day) && (requested === saint || (!!life && life === ownLife));

  return (
    <View style={{ flex: 1, backgroundColor: C.paper }}>
      <StackBar title="Lives of the Saints" onBack={() => router.back()} />
      <ManuscriptScroll>
        <SaintMark name={portraitName(heading, day)} size={112} greatFeast={framed} />
        <SmallCaps>{requested ? commemorationLabel(requested) : "Saint of the day"}</SmallCaps>
        <SmallCaps>
          {date.getDate()} {MONTHS[date.getMonth()]} {date.getFullYear()}
        </SmallCaps>
        <Text style={[headline("display32", heading), { color: C.ink, marginTop: 8 }]}>{heading}</Text>
        {loading ? (
          <Text style={{ fontFamily: fonts.italic, fontSize: 18, lineHeight: 28, color: C.ink2, marginTop: 16 }}>
            Loading the life…
          </Text>
        ) : null}
        {failed ? (
          <View style={{ marginTop: 16 }}>
            <Text style={{ fontFamily: fonts.italic, fontSize: 18, lineHeight: 28, color: C.ink2 }}>
              The life could not be loaded from orthocal.info.
            </Text>
            <Pressable onPress={() => dayQuery.refetch()} style={{ minHeight: 44, justifyContent: "center" }}>
              <Text style={{ color: C.rubric, fontFamily: fonts.regular, fontSize: 18 }}>Try again</Text>
            </Pressable>
          </View>
        ) : null}
        {!loading && !failed && life ? (
          <>
            <Ornament />
            <ReadingText text={life.story} size={20} dropCap />
            <Text style={{ fontFamily: fonts.italic, fontSize: 16, lineHeight: 24, color: C.ink2, marginTop: 22 }}>
              {CALENDAR_CREDIT}
            </Text>
          </>
        ) : null}
        {!loading && !failed && !life ? (
          <Text style={{ fontFamily: fonts.italic, fontSize: 18, lineHeight: 28, color: C.ink2, marginTop: 16 }}>
            {requested
              ? `orthocal.info did not include a life for ${requested}.`
              : "No commemoration was listed for this day, so there is no life to show."}
          </Text>
        ) : null}
      </ManuscriptScroll>
    </View>
  );
}
