import type { ImageSourcePropType } from "react-native";
import { isSeasonLabel, saintOfTheDay, type LiturgicalDay } from "@/lib/calendar";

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
      !/\b(theotokos|forerunner|baptist|eve|forefeast|afterfeast|leavetaking|leave-taking)\b/i.test(name),
  },
  {
    id: "nicholas",
    label: "Icon of St Nicholas the Wonderworker",
    source: require("@/assets/images/saint-nicholas.png"),
    scale: 1.12,
    origin: "50% 22%",
    matches: (name) => /Nicholas.*(Myra|Wonderworker)|Wonderworker.*Nicholas/i.test(name),
  },
];

/**
 * The name a portrait may use. A season heading such as “Sunday after Nativity” uses the saint of
 * the day. Any other heading, including another saint’s name, is used as it stands.
 */
export function portraitName(heading: string, day: LiturgicalDay | undefined): string {
  if (!day || !isSeasonLabel(heading)) return heading;
  return saintOfTheDay(day) || heading;
}

/** A portrait for this one name, or null. Secondary names are never consulted. */
export function saintIconFor(name: string): SaintIcon | null {
  const text = name.trim();
  if (!text) return null;
  return SAINT_ICONS.find((icon) => icon.matches(text)) ?? null;
}

/** The gold frame belongs to the feast named beside the icon, not to every saint that day. */
export function feastFrameFor(displayed: string, day: { greatFeast: boolean; feasts: string[] } | undefined): boolean {
  const name = displayed.trim();
  return !!day?.greatFeast && !!name && day.feasts.includes(name);
}
