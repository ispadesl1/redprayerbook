import { Text, View, useWindowDimensions } from "react-native";
import { PressableScale } from "@/components/ui/PressableScale";
import { SCREEN_SIDE } from "@/components/ui/VellumScreen";
import { usePalette } from "@/hooks/usePalette";
import { MONTHS, WEEKDAYS } from "@/lib/calendar";
import { localYmd } from "@/lib/prefs";
import { hitTarget, rounded } from "@/theme/spacing";
import { face } from "@/theme/typography";

const BORDER = 1;
const WEEK_WIDTH = 7 * hitTarget + BORDER * 2;

/**
 * One week, Monday first. A dot marks each day that has a feast on the chosen calendar. On the
 * narrowest phones it uses some of the side margins, so that every day keeps a full touch target.
 */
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
  const { width } = useWindowDimensions();
  const spare = (width - SCREEN_SIDE * 2 - WEEK_WIDTH) / 2;
  return (
    <View
      style={{
        flexDirection: "row",
        paddingVertical: 3,
        paddingHorizontal: Math.max(0, Math.min(3, spare)),
        marginHorizontal: Math.min(0, spare),
        borderRadius: rounded.capsule,
        borderWidth: BORDER,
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
            <View
              style={{
                flexGrow: 1,
                alignItems: "center",
                justifyContent: "center",
                gap: 1,
                paddingVertical: 3,
                borderRadius: rounded.capsule,
                backgroundColor: on ? C.rubric : "transparent",
              }}
            >
              <Text numberOfLines={1} maxFontSizeMultiplier={1.6} style={face("medium", 12, on ? C.onRubric : C.ink2, 1.2)}>
                {WEEKDAYS[date.getDay()][0]}
              </Text>
              <Text numberOfLines={1} maxFontSizeMultiplier={1.6} style={[face("semibold", 18, color, 1.2), { fontVariant: ["tabular-nums"] }]}>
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
