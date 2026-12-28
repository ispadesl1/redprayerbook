import { useCallback, useState } from "react";
import { Text, View } from "react-native";
import { router, useFocusEffect } from "expo-router";
import { useLiturgicalDay } from "@/hooks/useCalendarData";
import { useToday } from "@/hooks/useToday";
import { NameSheet } from "@/components/settings/NameSheet";
import { BadgeItem } from "@/components/ui/BadgeItem";
import { EaseModal, ManuscriptScroll, Ornament, SmallCaps, TocRow } from "@/components/ui/manuscript";
import { PressableScale } from "@/components/ui/PressableScale";
import { usePalette } from "@/hooks/usePalette";
import { BADGE_DEFS, badgeProgressForDisplay, getAllBadgeProgress, vespersDays, visibleBadgeDefs } from "@/lib/badges";
import { commemorationLabel, saintOfTheDay } from "@/lib/calendar";
import { getStreakData, listActivity, recordStreakToday, type ActivityEntry, type StreakData } from "@/lib/db";
import { usePrefs } from "@/lib/prefs";
import { fonts } from "@/theme/typography";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function countLabel(count: number, singular: string, plural = `${singular}s`): string {
  return `${count} ${count === 1 ? singular : plural}`;
}

function formatWhen(at: number): string {
  const date = new Date(at);
  const hour = date.getHours();
  const minute = String(date.getMinutes()).padStart(2, "0");
  const suffix = hour < 12 ? "AM" : "PM";
  const hour12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${date.getDate()} ${MONTHS[date.getMonth()]} · ${hour12}:${minute} ${suffix}`;
}

export default function You() {
  const C = usePalette();
  const displayName = usePrefs((state) => state.displayName);
  const checks = usePrefs((state) => state.ruleChecks);
  const calendarStyle = usePrefs((state) => state.calendarStyle);
  const today = useToday();
  const dayQuery = useLiturgicalDay(today, calendarStyle);
  const todayName = dayQuery.data ? saintOfTheDay(dayQuery.data) : "";
  const todayLabel = todayName ? commemorationLabel(todayName) : "Saint of the day";
  const [streak, setStreak] = useState<StreakData>({
    currentStreak: 0,
    longestStreak: 0,
    totalDaysOpened: 0,
    prayersRead: 0,
  });
  const [badges, setBadges] = useState<Record<string, number>>({});
  const [activity, setActivity] = useState<ActivityEntry[]>([]);
  const [badgeId, setBadgeId] = useState<string | null>(null);
  const [naming, setNaming] = useState(false);
  const selected = BADGE_DEFS.find((item) => item.id === badgeId);
  const name = displayName.trim() || "You";

  const load = useCallback(async () => {
    await recordStreakToday();
    const [data, stored, log] = await Promise.all([getStreakData(), getAllBadgeProgress(), listActivity()]);
    setStreak(data);
    setBadges(badgeProgressForDisplay(stored, { streak: data.currentStreak, vespersDays: vespersDays(checks) }));
    setActivity(log);
  }, [checks]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  return (
    <View style={{ flex: 1, backgroundColor: C.paper }}>
      <ManuscriptScroll inTabs>
        <View style={{ flexDirection: "row", justifyContent: "flex-end" }}>
          <PressableScale accessibilityRole="link" onPress={() => router.push("/settings" as never)} accessibilityLabel="Settings" style={{ minHeight: 44, justifyContent: "center" }}>
            <Text style={{ color: C.rubric, fontFamily: fonts.regular, fontSize: 18 }}>Settings</Text>
          </PressableScale>
        </View>
        <Text style={{ fontFamily: fonts.medium, fontSize: 34, color: C.ink }}>{name}</Text>
        {!displayName.trim() ? (
          <PressableScale onPress={() => setNaming(true)} style={{ minHeight: 44, justifyContent: "center", alignSelf: "flex-start" }}>
            <Text style={{ fontFamily: fonts.italic, fontSize: 16, color: C.ink2 }}>Add your name</Text>
          </PressableScale>
        ) : null}
        <Ornament />
        <SmallCaps>The record</SmallCaps>
        <Text style={{ fontFamily: fonts.regular, fontSize: 18, lineHeight: 28, color: C.ink, marginTop: 8 }}>
          {countLabel(streak.currentStreak, "day")} in a row · longest {streak.longestStreak}
          {"\n"}
          {countLabel(streak.totalDaysOpened, "day")} opened · {countLabel(streak.prayersRead, "prayer")} read
        </Text>
        <Ornament />
        <TocRow title="Things on my mind" subtitle="Private notes, kept on this device" page="›" onPress={() => router.push("/notes" as never)} />
        <TocRow title="Compose a prayer" subtitle="Needs the companion service" page="›" onPress={() => router.push("/intention" as never)} />
        <TocRow title="Spiritual companion" subtitle="Needs the companion service" page="›" onPress={() => router.push("/companion" as never)} />
        <TocRow title="Bookmarks" page="›" onPress={() => router.push("/bookmarks" as never)} />
        <TocRow title="Prayers" page="›" onPress={() => router.push("/prayers" as never)} />
        <TocRow title={todayLabel} page="›" onPress={() => router.push("/saints/today" as never)} />
        <Ornament />
        <SmallCaps>{visibleBadgeDefs(badges).length} badges</SmallCaps>
        <View style={{ flexDirection: "row", flexWrap: "wrap", marginTop: 8 }}>
          {visibleBadgeDefs(badges).map((def) => (
            <BadgeItem key={def.id} def={def} progress={badges[def.id] ?? 0} onPress={() => setBadgeId(def.id)} />
          ))}
        </View>
        <Ornament />
        <SmallCaps>Activity</SmallCaps>
        {activity.length === 0 ? (
          <Text style={{ fontFamily: fonts.italic, fontSize: 18, lineHeight: 28, color: C.ink2, marginTop: 12 }}>
            Nothing recorded yet. A prayer you read, an hour you keep, a highlight, or a bookmark will be listed here.
          </Text>
        ) : (
          activity.map((item) => (
            <View key={item.id} style={{ flexDirection: "row", gap: 12, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: C.rule }}>
              <Text style={{ flex: 1, fontFamily: fonts.regular, fontSize: 17, lineHeight: 24, color: C.ink }}>{item.text}</Text>
              <Text style={{ fontFamily: fonts.regular, fontSize: 15, color: C.ink2 }}>{formatWhen(item.at)}</Text>
            </View>
          ))
        )}
      </ManuscriptScroll>

      <NameSheet open={naming} onClose={() => setNaming(false)} />
      <EaseModal visible={!!selected} onClose={() => setBadgeId(null)}>
        {selected ? (
          <View style={{ backgroundColor: C.paper, padding: 24 }}>
            <Text style={{ fontFamily: fonts.medium, fontSize: 24, color: C.ink, textAlign: "center" }}>{selected.label}</Text>
            <Text style={{ fontFamily: fonts.italic, fontSize: 17, color: C.ink2, textAlign: "center", marginTop: 8 }}>{selected.description}</Text>
            <Text style={{ fontFamily: fonts.regular, fontSize: 18, color: C.ink, textAlign: "center", marginTop: 12 }}>
              {badges[selected.id] ?? 0} / {selected.max}
            </Text>
          </View>
        ) : null}
      </EaseModal>
    </View>
  );
}
