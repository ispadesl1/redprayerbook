import { Text, type TextProps } from "react-native";
import type { BibleVersion } from "@/lib/bible-versions";
import { face } from "@/theme/typography";

/** Text of a Bible in the letters its script needs, marked with its language. */
export function Scripture({
  version,
  size,
  color,
  leading = 1.4,
  italic = false,
  style,
  ...rest
}: TextProps & {
  version: BibleVersion;
  size: number;
  color: string;
  leading?: number;
  /** Church Slavonic has no italic, so it stays upright. */
  italic?: boolean;
}) {
  // The traditional script is drawn larger than EB Garamond and has marks above its letters.
  const own =
    version.font === "slavonic"
      ? face("slavonic", size * 0.95, color, leading * 1.15)
      : face(version.font === "regular" && italic ? "italic" : version.font, size, color, leading);
  return <Text accessibilityLanguage={version.lang} {...({ lang: version.lang } as object)} {...rest} style={[own, style]} />;
}
