import { useLayoutEffect, useRef, useState } from "react";
import { Platform, Text, View } from "react-native";
import { router } from "expo-router";
import { VersionPill } from "@/components/bible/VersionSheet";
import { CircleButton } from "@/components/ui/capsule";
import { Icon } from "@/components/ui/Icon";
import { PressableScale } from "@/components/ui/PressableScale";
import { useBibleVersion } from "@/components/bible/VersionSheet";
import { useLargeText } from "@/hooks/useLargeText";
import { usePalette } from "@/hooks/usePalette";
import { hitTarget, rounded } from "@/theme/spacing";
import { headlineRuns } from "@/theme/typography";

const ARROW = 16;
const ARROW_GAP = 6;
/** The title stops growing here, so that "Deuteronomy" still fits across the smallest phone. */
const TITLE_TEXT_MAX = 1.6;

/**
 * The title of a Bible page, with History and the chosen Bible beside it. They stand below the title
 * when its longest word does not fit next to them, as on a small phone or with large text.
 */
export function BibleHeader({
  title,
  onChoose,
  onVersions,
}: {
  title: string;
  /** Opens the chapters, when the title names one. */
  onChoose?: () => void;
  onVersions: () => void;
}) {
  const C = usePalette();
  const version = useBibleVersion();
  const words = useRef<View>(null);
  const [longestWord, setLongestWord] = useState(0);
  // Measured before the page is drawn, so that the title never flashes over the buttons.
  useLayoutEffect(() => {
    if (Platform.OS === "web") setLongestWord((words.current as unknown as HTMLElement).offsetWidth);
    else words.current?.measure((_x, _y, width) => setLongestWord(width));
  }, [title]);
  // Holds "1 Thessalonians" and "(Ecclesiasticus) 1" together. Large text needs every place where a line can break.
  const kept = useLargeText() ? title : title.replace(/^(\d) /, "$1\u00a0").replace(/ (\S+) (\d+)$/, " $1\u00a0$2");
  const titleText = (value: string) =>
    headlineRuns("display26", value, version.font).map((run, index) => (
      <Text key={index} style={[run.style, { color: C.ink }]}>
        {run.text}
      </Text>
    ));
  return (
    <View style={{ minHeight: hitTarget, flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
      <View
        ref={words}
        aria-hidden
        pointerEvents="none"
        onLayout={(event) => setLongestWord(event.nativeEvent.layout.width)}
        style={{ position: "absolute", top: 0, left: 0, maxWidth: "100%", paddingRight: onChoose ? ARROW_GAP + ARROW : 0, opacity: 0 }}
      >
        <Text maxFontSizeMultiplier={TITLE_TEXT_MAX} style={{ color: C.ink }}>
          {titleText(kept.replaceAll(" ", "\n"))}
        </Text>
      </View>
      <View style={{ flex: 1, minWidth: longestWord, alignItems: "flex-start" }}>
        {onChoose ? (
          <PressableScale
            onPress={onChoose}
            accessibilityLabel={`${title}, choose a chapter`}
            style={{ minHeight: hitTarget, maxWidth: "100%", flexDirection: "row", alignItems: "center", gap: ARROW_GAP, borderRadius: rounded.capsule }}
          >
            <Text maxFontSizeMultiplier={TITLE_TEXT_MAX} style={{ flexShrink: 1, color: C.ink }}>
              {titleText(kept)}
            </Text>
            <Icon name="down" size={ARROW} color={C.rubric} stroke={1.8} />
          </PressableScale>
        ) : (
          <Text accessibilityRole="header" maxFontSizeMultiplier={TITLE_TEXT_MAX} style={{ color: C.ink }}>
            {titleText(kept)}
          </Text>
        )}
      </View>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8, marginLeft: "auto" }}>
        <CircleButton icon="history" label="History" fill={C.paper2} onPress={() => router.push("/history" as never)} />
        <VersionPill onPress={onVersions} />
      </View>
    </View>
  );
}
