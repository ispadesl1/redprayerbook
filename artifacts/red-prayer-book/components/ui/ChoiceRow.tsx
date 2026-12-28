import { Text, View } from "react-native";
import { Icon } from "@/components/ui/Icon";
import { PressableScale } from "@/components/ui/PressableScale";
import { onSpaceKey } from "@/components/ui/manuscript";
import { usePalette } from "@/hooks/usePalette";
import { rounded } from "@/theme/spacing";
import { face } from "@/theme/typography";

/** One choice in a sheet's list. The chosen one has a check. */
export function ChoiceRow({
  title,
  detail,
  badge,
  selected,
  onPress,
  accessibilityLabel,
}: {
  title: string;
  detail: string;
  badge?: string;
  selected: boolean;
  onPress: () => void;
  accessibilityLabel?: string;
}) {
  const C = usePalette();
  return (
    <PressableScale
      accessibilityRole="radio"
      accessibilityState={{ checked: selected, selected }}
      aria-checked={selected}
      accessibilityLabel={accessibilityLabel ?? `${title}, ${detail}`}
      onPress={onPress}
      {...({ onKeyDown: onSpaceKey(onPress) } as object)}
      style={{ minHeight: 58, flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 9 }}
    >
      {badge ? (
        <View
          style={{
            minWidth: 58,
            minHeight: 32,
            alignItems: "center",
            justifyContent: "center",
            paddingHorizontal: 6,
            borderRadius: rounded.note,
            backgroundColor: selected ? C.rubric : C.paper2,
          }}
        >
          <Text style={face("semibold", 12, selected ? C.onRubric : C.rubric)}>{badge}</Text>
        </View>
      ) : null}
      <View style={{ flex: 1, gap: 1 }}>
        <Text style={face("medium", 17, C.ink, 1.2)}>{title}</Text>
        <Text style={face("italic", 13, C.ink2)}>{detail}</Text>
      </View>
      {selected ? <Icon name="check" size={20} color={C.rubric} stroke={2} /> : null}
    </PressableScale>
  );
}
