import { useState } from "react";
import { Text, useWindowDimensions, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { useBibleVersion } from "@/components/bible/VersionSheet";
import { DayReadings } from "@/components/readings/DayReadings";
import { WeekStrip } from "@/components/readings/WeekStrip";
import { CapsuleButton, Pill, Segmented } from "@/components/ui/capsule";
import { Card, EmptyCard, Eyebrow } from "@/components/ui/cards";
import { TextSizeSheet } from "@/components/ui/TextSizeSheet";
import { ScreenScroll, TopBar, VellumScreen, useHomeInset, useRoomForFixedHeader } from "@/components/ui/VellumScreen";
import { useLiturgicalDay, useLiturgicalMonth } from "@/hooks/useCalendarData";
import { usePalette } from "@/hooks/usePalette";
import { useToday } from "@/hooks/useToday";
import { dayTitle, fastSummary, formatCivilDate, type LiturgicalDay } from "@/lib/calendar";
import { goBackOr, placeFrom } from "@/lib/navigation";
import { localYmd, usePrefs, type CalendarStyle } from "@/lib/prefs";
import { CALENDAR_NAMES, churchDate, dateFromYmd, dayNames, firstReading, numbered, otherCalendar, readingIn, weekOf } from "@/lib/readings";
import { rounded } from "@/theme/spacing";
import { face, headline, type } from "@/theme/typography";
import { SaintMark } from "@/components/saints/SaintMark";
import { feastFrameFor, portraitName } from "@/lib/saint-icons";

const CALENDARS = (["new", "old"] as const).map((value) => ({ value, label: CALENDAR_NAMES[value] }));

export default function ReadingsScreen() {
  const C = usePalette();
  const params = useLocalSearchParams<{ date?: string; from?: string }>();
  const back = placeFrom(params.from, "calendar");
  const bottom = useHomeInset();
  const fixedHeader = useRoomForFixedHeader();
  const today = useToday();
  const date = dateFromYmd(params.date) ?? today;
  const ymd = localYmd(date);
  const style = usePrefs((state) => state.calendarStyle);
  const setStyle = usePrefs((state) => state.setCalendarStyle);
  const version = useBibleVersion();
  const [sizing, setSizing] = useState(false);

  const week = weekOf(date);
  const dayQuery = useLiturgicalDay(date, style);
  const otherQuery = useLiturgicalDay(date, otherCalendar(style));
  // A week can begin in one month and end in the next.
  const firstMonth = useLiturgicalMonth(week[0].getFullYear(), week[0].getMonth(), style);
  const lastMonth = useLiturgicalMonth(week[6].getFullYear(), week[6].getMonth(), style);
  const listed = (at: Date) =>
    [...(firstMonth.data ?? []), ...(lastMonth.data ?? [])].find(
      (item) => item.civilDay === at.getDate() && item.civilMonth === at.getMonth() && item.civilYear === at.getFullYear(),
    );
  const day = dayQuery.data ?? listed(date);
  const failed = dayQuery.isError && !dayQuery.data;
  const listsReadings = day !== undefined && day.readings.length > 0;
  const first = day?.readings[firstReading(day)];
  const sample = first ? readingIn(version, first) : null;

  const header = (
    <View style={{ gap: 7 }}>
      <View style={{ gap: 2 }}>
        <Eyebrow>Daily readings</Eyebrow>
        <Text accessibilityRole="header" style={[type.display26, { color: C.ink }]}>
          {formatCivilDate(date)}
        </Text>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
          <View style={{ width: 5, height: 5, borderRadius: 3, backgroundColor: C.rubric }} />
          <Text style={[face("italic", 12, C.ink2), { flexShrink: 1 }]}>A dot on the week marks a feast on this calendar</Text>
        </View>
      </View>
      <Segmented options={CALENDARS} value={style} onChange={setStyle} label="Which calendar" />
      <WeekStrip
        days={week}
        selected={date}
        today={today}
        hasFeast={(at) => (listed(at)?.feasts.length ?? 0) > 0}
        onSelect={(next) => router.setParams({ date: localYmd(next) })}
      />
    </View>
  );

  const couldNotLoad = (
    <EmptyCard
      icon="alert"
      title={listsReadings ? "The text could not be loaded" : "The day’s readings could not be loaded"}
      body="Check your connection and try again."
      action={{
        label: dayQuery.isFetching ? "Trying again…" : "Try again",
        icon: "refresh",
        onPress: () => {
          for (const query of [dayQuery, otherQuery, firstMonth, lastMonth]) void query.refetch();
        },
      }}
    />
  );

  return (
    <VellumScreen bottom={bottom} gap={7}>
      <TopBar back={back.label} onBack={() => goBackOr(back.href)}>
        <Pill label="Aa" tone="plain" accessibilityLabel="Text size" onPress={() => setSizing(true)} />
      </TopBar>
      {fixedHeader ? header : null}
      <ScreenScroll contentContainerStyle={{ gap: 8, paddingBottom: 8 }}>
        {fixedHeader ? null : header}
        {day ? <DayOfTheChurch day={day} other={otherQuery.data} style={style} /> : null}
        {day && (listsReadings || !failed) ? (
          <DayReadings
            key={`${ymd}-${style}`}
            day={day}
            ymd={ymd}
            isToday={ymd === localYmd(today)}
            instead={dayQuery.data ? undefined : failed ? couldNotLoad : <Text style={face("italic", 16, C.ink2)}>Opening the reading…</Text>}
          />
        ) : failed ? (
          couldNotLoad
        ) : (
          <Text style={face("italic", 16, C.ink2)}>Opening the day’s readings…</Text>
        )}
      </ScreenScroll>
      <CapsuleButton label="Return to the day’s prayers" height={48} size={17} onPress={() => router.push("/rule?from=readings" as never)} />
      <TextSizeSheet
        open={sizing}
        onClose={() => setSizing(false)}
        sample={sample?.verses.length ? numbered(sample.verses) : "The readings of the day."}
        version={sample?.version}
        base={16}
      />
    </VellumScreen>
  );
}

/** The church date, feast and fast, and where the other calendar stands on the same day. */
function DayOfTheChurch({ day, other, style }: { day: LiturgicalDay; other: LiturgicalDay | undefined; style: CalendarStyle }) {
  const C = usePalette();
  const night = usePrefs((state) => state.appearance) === "night";
  const { width } = useWindowDimensions();
  const { heading, also } = dayNames(day);
  const iconName = portraitName(heading, day);
  const dateColor = day.greatFeast ? (night ? C.ornamentGold : C.oxblood) : C.rubric;
  return (
    <View accessibilityLiveRegion="polite" style={{ gap: 8 }}>
      <Card
        style={{
          gap: 3,
          paddingVertical: 8,
          paddingHorizontal: 13,
          marginTop: day.greatFeast ? 12 : 0,
          borderColor: day.greatFeast ? C.ornamentGold : C.rule,
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
          <SaintMark name={iconName} size={width < 360 ? 56 : 72} greatFeast={feastFrameFor(iconName, day)} />
          <View style={{ flex: 1, gap: 3 }}>
            <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
              <Text style={[face("semibold", 14, dateColor), { flexShrink: 1 }]}>
                Church date {churchDate(day)}
              </Text>
              {day.tone === null ? null : <Text style={face("medium", 14, C.ink2)}>Tone {day.tone}</Text>}
            </View>
            {heading ? (
              <Text accessibilityRole="header" style={[headline("display22Close", heading), { color: C.ink }]}>
                {heading}
              </Text>
            ) : null}
            {also ? <Text style={face("italic", 14, C.ink2, 1.25)}>{also}</Text> : null}
            <View style={{ flexDirection: "row", alignItems: "baseline", gap: 10 }}>
              <Text style={[face("semibold", 11, C.liturgicalGreen), { letterSpacing: 1.1 }]}>FAST</Text>
              <Text style={[face("regular", 14, C.ink), { flex: 1 }]}>{fastSummary(day)}</Text>
            </View>
          </View>
        </View>
      </Card>
      {other ? (
        <View style={{ paddingVertical: 8, paddingHorizontal: 12, borderRadius: rounded.note, backgroundColor: C.paper2 }}>
          <Text style={face("italic", 13, C.ink2, 1.25)}>
            Same day on the {CALENDAR_NAMES[otherCalendar(style)]}: {[churchDate(other), dayTitle(other)].filter(Boolean).join(", ")}.
          </Text>
        </View>
      ) : null}
    </View>
  );
}
