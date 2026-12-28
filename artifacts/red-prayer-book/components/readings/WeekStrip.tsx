import { Text, View } from "react-native";
import { PressableScale } from "@/components/ui/PressableScale";
import { usePalette } from "@/hooks/usePalette";
import { MONTHS, WEEKDAYS } from "@/lib/calendar";
import { localYmd } from "@/lib/prefs";
import { rounded } from "@/theme/spacing";
import { face } from "@/theme/typography";

/** One week, Monday first. A dot marks each day that has a feast on the chosen calendar. */
export function WeekStrip({
  days,
  selected,
  today,
  hasFeast,
  onSelect,
}: {
  days: Date[];
  selected: Date;
  today: Date;
  hasFeast: (date: Date) => boolean;
  onSelect: (date: Date) => void;
}) {
  const C = usePalette();
  return (
    <View
      style={{
        flexDirection: "row",
        padding: 3,
        borderRadius: rounded.capsule,
        borderWidth: 1,
        borderColor: C.rule,
        backgroundColor: C.paper2,
      }}
    >
      {days.map((date) => {
        const ymd = localYmd(date);
        const on = ymd === localYmd(selected);
        const feast = hasFeast(date);
        const color = on ? C.onRubric : C.ink;
        const label = [
          `${WEEKDAYS[date.getDay()]} ${date.getDate()} ${MONTHS[date.getMonth()]}`,
          ymd === localYmd(today) ? "today" : "",
          feast ? "a feast" : "",
        ];
        return (
          <PressableScale
            key={ymd}
            onPress={() => onSelect(date)}
            accessibilityLabel={label.filter(Boolean).join(", ")}
            accessibilityState={{ selected: on }}
            {...({ "aria-pressed": on } as object)}
            style={{ flex: 1, minHeight: 50, paddingHorizontal: 1, borderRadius: rounded.capsule }}
          >
            <View style={{ flex: 1, alignItems: "center", justifyContent: "center", gap: 1, borderRadius: rounded.capsule, backgroundColor: on ? C.rubric : "transparent" }}>
              <Text numberOfLines={1} maxFontSizeMultiplier={1.6} style={face("medium", 12, on ? C.onRubric : C.ink2, 1.2)}>
                {WEEKDAYS[date.getDay()][0]}
              </Text>
              <Text numberOfLines={1} maxFontSizeMultiplier={1.6} style={face("semibold", 18, color, 1.2)}>
                {date.getDate()}
              </Text>
              <View style={{ width: 5, height: 5, borderRadius: 3, backgroundColor: feast ? (on ? C.onRubric : C.rubric) : "transparent" }} />
            </View>
          </PressableScale>
        );
      })}
    </View>
  );
}
