import { Text, View } from "react-native";
import { Pill } from "@/components/ui/capsule";
import { Card, CardRule } from "@/components/ui/cards";
import { usePalette } from "@/hooks/usePalette";
import { prayerLine } from "@/lib/rules";
import type { Prayer } from "@/lib/prayers";
import { face } from "@/theme/typography";

/** Prayers from the book, each with a button that puts it in the rule. */
export function AddCard({
  prayers,
  added = [],
  onAdd,
  onRemove,
}: {
  prayers: Prayer[];
  added?: string[];
  onAdd: (prayer: Prayer) => void;
  onRemove?: (prayer: Prayer) => void;
}) {
  const C = usePalette();
  return (
    <Card style={{ paddingVertical: 1, paddingLeft: 13, paddingRight: 7 }}>
      {prayers.map((prayer, index) => {
        const isAdded = added.includes(prayer.slug);
        const line = prayerLine(prayer);
        return (
          <View key={prayer.slug}>
            {index > 0 ? <CardRule /> : null}
            <View style={{ minHeight: 52, flexDirection: "row", alignItems: "center", gap: 10 }}>
              <View style={{ flex: 1, gap: 1, paddingVertical: 9 }}>
                <Text style={face("medium", 16, C.ink, 1.15)}>{prayer.title}</Text>
                <Text style={face("italic", 13, C.ink2)}>{line}</Text>
              </View>
              <Pill
                label={isAdded ? "Added" : "Add"}
                icon={isAdded ? "check" : "plus"}
                iconSize={15}
                height={34}
                tone={isAdded ? "filled" : "outlined"}
                accessibilityLabel={isAdded ? `Remove ${prayer.title}, ${line}` : `Add ${prayer.title}, ${line}`}
                onPress={() => (isAdded ? onRemove?.(prayer) : onAdd(prayer))}
              />
            </View>
          </View>
        );
      })}
    </Card>
  );
}
