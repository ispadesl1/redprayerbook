import { useDeferredValue } from "react";
import { Text, View, type StyleProp, type ViewStyle } from "react-native";
import { Scripture } from "@/components/bible/Scripture";
import { useBibleVersion } from "@/components/bible/VersionSheet";
import { usePalette } from "@/hooks/usePalette";
import { DEFAULT_BIBLE_VERSION, getBibleVersion, inQuotes, referenceIn } from "@/lib/bible-versions";
import { passageIn } from "@/lib/passages";
import { face } from "@/theme/typography";

/** A verse quoted on a page. With the King James Version chosen, the page's own `words` and `reference` stand. */
export function VerseQuote({
  passage,
  words,
  reference,
  size = 19,
  color,
  centered = false,
  style,
}: {
  /** The verse with the numbers of the Septuagint, as `lib/passages.ts` reads them. */
  passage: string;
  words: string;
  reference: string;
  size?: number;
  color?: string;
  centered?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const C = usePalette();
  // The page may be behind the one where the Bible is chosen, so its verse must not hold up that tap.
  const version = useDeferredValue(useBibleVersion());
  const own = passageIn(version, passage);
  const align = { textAlign: centered ? ("center" as const) : ("left" as const) };
  return (
    <View style={style}>
      <Scripture version={own ? version : getBibleVersion(DEFAULT_BIBLE_VERSION)} size={size} color={color ?? C.ink} leading={1.47} italic style={align}>
        {own ? inQuotes(version, own.verses.map((verse) => verse.text).join(" ")) : `“${words}”`}
      </Scripture>
      <Text style={[face("regular", 15, C.ink2), align, { marginTop: 2 }]}>{own ? referenceIn(version, own.reference) : reference}</Text>
    </View>
  );
}
