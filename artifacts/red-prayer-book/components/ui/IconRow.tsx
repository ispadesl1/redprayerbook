import { Children, type ReactNode } from "react";
import { Text, View } from "react-native";
import { Card, CardRule } from "@/components/ui/cards";
import { Icon, type IconName } from "@/components/ui/Icon";
import { PressableScale } from "@/components/ui/PressableScale";
import { useLargeText } from "@/hooks/useLargeText";
import { usePalette } from "@/hooks/usePalette";
import { face } from "@/theme/typography";

/** Icon rows in one card, with a line between them. */
export function RowCard({ children }: { children: ReactNode }) {
  return (
    <Card style={{ paddingVertical: 1, paddingLeft: 11, paddingRight: 13 }}>
      {Children.toArray(children).map((row, index) => (
        <View key={index}>
          {index > 0 ? <CardRule /> : null}
          {row}
        </View>
      ))}
    </Card>
  );
}

const ROW = { minHeight: 50, flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 6 } as const;

/** A row that opens something, or holds a control. `icon` may be letters where no drawing says it better. */
export function IconRow({
  icon,
  title,
  detail,
  value,
  onPress,
  leaves,
  children,
}: {
  icon: IconName | { letters: string };
  title: string;
  detail?: string;
  value?: string;
  onPress?: () => void;
  /** Rubric text and no chevron, for a row that ends something. */
  leaves?: boolean;
  /** A control at the end of a row that does not open anything. */
  children?: ReactNode;
}) {
  const C = usePalette();
  const large = useLargeText();
  const below = detail ?? (large ? value : undefined);
  const content = (
    <>
      <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: C.paper, alignItems: "center", justifyContent: "center" }}>
        {typeof icon === "string" ? (
          <Icon name={icon} size={17} color={C.rubric} />
        ) : (
          <Text maxFontSizeMultiplier={1.3} style={face("semibold", 15, C.rubric)}>
            {icon.letters}
          </Text>
        )}
      </View>
      <View style={{ flex: 1, gap: 1, paddingVertical: 2 }}>
        <Text style={face("medium", 17, leaves ? C.rubric : C.ink, 1.15)}>{title}</Text>
        {below ? <Text style={face("italic", 13, C.ink2, 1.2)}>{below}</Text> : null}
      </View>
      {value && !large ? (
        <Text numberOfLines={1} style={[face("italic", 14, C.ink2), { maxWidth: 110, textAlign: "right" }]}>
          {value}
        </Text>
      ) : null}
      {children}
      {onPress && !leaves ? <Icon name="chevronRight" size={16} color={C.ink2} /> : null}
    </>
  );
  if (!onPress) return <View style={ROW}>{content}</View>;
  return (
    <PressableScale onPress={onPress} accessibilityLabel={[title, detail, value].filter(Boolean).join(", ")} style={ROW}>
      {content}
    </PressableScale>
  );
}
