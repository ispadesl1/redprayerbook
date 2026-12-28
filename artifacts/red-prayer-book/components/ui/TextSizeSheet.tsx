import { Text, View } from "react-native";
import { Scripture } from "@/components/bible/Scripture";
import { CapsuleButton, Pill } from "@/components/ui/capsule";
import { Card } from "@/components/ui/cards";
import { Sheet } from "@/components/ui/Sheet";
import { usePalette } from "@/hooks/usePalette";
import { announce } from "@/lib/announce";
import { DEFAULT_BIBLE_VERSION, getBibleVersion, type BibleVersion } from "@/lib/bible-versions";
import { READ_STEP_MAX, READ_STEP_MIN, usePrefs } from "@/lib/prefs";
import { face } from "@/theme/typography";

const SIZES = READ_STEP_MAX - READ_STEP_MIN + 1;

/** The reading size chosen by the reader, for text drawn at `base` points by default. */
export function useReadingSize(base: number): number {
  return base + usePrefs((state) => state.readStep) * 1.5;
}

/** Makes the reading text smaller or larger. `sample` is a line of what is being read, from `version` when it is not English. */
export function TextSizeSheet({
  open,
  onClose,
  sample,
  version = getBibleVersion(DEFAULT_BIBLE_VERSION),
  base = 18,
}: {
  open: boolean;
  onClose: () => void;
  sample: string;
  version?: BibleVersion;
  base?: number;
}) {
  const C = usePalette();
  const step = usePrefs((state) => state.readStep);
  const setStep = usePrefs((state) => state.setReadStep);
  const size = useReadingSize(base);
  const change = (by: number) => {
    const next = Math.max(READ_STEP_MIN, Math.min(READ_STEP_MAX, step + by));
    setStep(next);
    announce(`Text size ${next - READ_STEP_MIN + 1} of ${SIZES}`);
  };
  return (
    <Sheet open={open} onClose={onClose} title="Text size" footer={<CapsuleButton label="Done" onPress={onClose} />}>
      <Card style={{ minHeight: 132, justifyContent: "center", backgroundColor: C.paper, paddingVertical: 14, paddingHorizontal: 18 }}>
        <Scripture version={version} numberOfLines={4} size={size} color={C.ink} leading={1.42}>
          {sample}
        </Scripture>
      </Card>
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
        <Pill label="A−" accessibilityLabel="Smaller text" size={16} height={44} width={88} onPress={() => change(-1)} />
        <Text style={[face("italic", 15, C.ink2), { flexShrink: 1, textAlign: "center" }]}>
          Size {step - READ_STEP_MIN + 1} of {SIZES}
        </Text>
        <Pill label="A+" accessibilityLabel="Larger text" size={20} height={44} width={88} onPress={() => change(1)} />
      </View>
    </Sheet>
  );
}
