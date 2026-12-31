import type { ImageSourcePropType } from "react-native";

export type SaintIcon = {
  id: string;
  /** Names the commemoration. The picture is not given a character name. */
  label: string;
  source: ImageSourcePropType;
  /** How far the picture fills the circle, and where that scale is anchored. */
  scale: number;
  origin: string;
  matches: (name: string) => boolean;
};

/**
 * The only portraits shipped with the app. Each one is drawn for a single commemoration.
 * A day that does not match keeps the ring and shows a cross, never another saint’s face.
 * Add a row here when a new portrait is made for its own feast.
 */
export const SAINT_ICONS: readonly SaintIcon[] = [
  {
    id: "obadiah",
    label: "Icon of the Prophet Obadiah",
    source: require("@/assets/saints/icon-obadiah.jpg"),
    scale: 1.25,
    origin: "50% 22%",
    matches: (name) => /\bobadiah\b/i.test(name),
  },
  {
    id: "stephen",
    label: "Icon of the Protomartyr Stephen",
    source: require("@/assets/saints/icon-stephen.jpg"),
    scale: 1.3,
    origin: "50% 25%",
    matches: (name) => /\bstephen\b/i.test(name) && /\b(protomartyr|archdeacon|first martyr)\b/i.test(name),
  },
  {
    id: "nativity",
    label: "Icon of the Nativity of Christ",
    source: require("@/assets/saints/icon-nativity.jpg"),
    scale: 1.18,
    origin: "55% 45%",
    matches: (name) =>
      /\bnativity\b/i.test(name) &&
      /\b(christ|jesus|our lord|the lord)\b/i.test(name) &&
      !/\b(theotokos|forerunner|baptist)\b/i.test(name),
  },
];

export function saintIconFor(name: string): SaintIcon | null {
  const text = name.trim();
  if (!text) return null;
  return SAINT_ICONS.find((icon) => icon.matches(text)) ?? null;
}

/** The day’s own title wins. A portrait is used for a second name only when the title has none of its own. */
export function saintIconForDay(title: string, extra = ""): SaintIcon | null {
  return saintIconFor(title) ?? saintIconFor(extra);
}
