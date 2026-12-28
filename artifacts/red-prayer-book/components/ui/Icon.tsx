import Svg, { Path } from "react-native-svg";

const PATHS = {
  back: "M15 5 L8 12 L15 19",
  chevronRight: "M9 5 L16 12 L9 19",
  up: "M6 15 L12 9 L18 15",
  down: "M6 9 L12 15 L18 9",
  check: "M5 12.5 L10 17 L19 7",
  plus: "M12 5 V19 M5 12 H19",
  minus: "M5 12 H19",
  close: "M6 6 L18 18 M18 6 L6 18",
  grip: "M9 6h.01 M15 6h.01 M9 12h.01 M15 12h.01 M9 18h.01 M15 18h.01",
  bell: "M6 16 V11 a6 6 0 0 1 12 0 V16 L19.5 18 H4.5 Z M10 20.5 a2 2 0 0 0 4 0",
  clock: "M12 21 a9 9 0 1 0 0 -18 a9 9 0 0 0 0 18 Z M12 7 V12 L15.5 14",
  noon: "M12 15 a3.5 3.5 0 1 0 0 -7 a3.5 3.5 0 0 0 0 7 Z M12 3 V5.5 M3 12 H5.5 M18.5 12 H21 M4 19.5 H20",
  moon: "M19.5 14.5 A8 8 0 1 1 9.5 4.5 A6.5 6.5 0 0 0 19.5 14.5 Z",
  lock: "M7 11 V8 a5 5 0 0 1 10 0 V11 M5.5 11 H18.5 V20 H5.5 Z",
  search: "M11 18 a7 7 0 1 0 0 -14 a7 7 0 0 0 0 14 Z M16 16 L20.5 20.5",
  undo: "M9 14 L4 9 L9 4 M4 9 H15 a5 5 0 0 1 0 10 H10",
  note: "M5 3.5 H19 V20.5 H5 Z M8.5 8 H15.5 M8.5 12 H15.5 M8.5 16 H12.5",
  page: "M6 3 H15 L19 7 V21 H6 Z M15 3 V7 H19",
  document: "M6 3 H14 L19 8 V21 H6 Z M14 3 V8 H19 M9 13 H16 M9 17 H16",
  trash: "M4 7 H20 M9 7 V4.5 H15 V7 M6.5 7 L7.5 20.5 H16.5 L17.5 7 M10 11 V17 M14 11 V17",
  alert: "M12 3 L22 20 H2 Z M12 9 V14 M12 17h.01",
  refresh: "M20 12 a8 8 0 1 1 -2.4 -5.7 M20 4 V8 H16",
  history: "M4 12 a8 8 0 1 0 2.4 -5.7 M4 4 V8 H8 M12 8 V12 L15 14",
  book: "M3 5.5 C6 4.5 9.5 4.8 12 7 C14.5 4.8 18 4.5 21 5.5 V19 C18 18 14.5 18.3 12 20.5 C9.5 18.3 6 18 3 19 Z M12 7 V20.5",
  home: "M4 11 L12 4 L20 11 V20 H14.5 V14.5 H9.5 V20 H4 Z",
  cross: "M12 3 V21 M7 8 H17",
  calendar: "M4 6 H20 V20 H4 Z M4 10 H20 M8 3.5 V7 M16 3.5 V7",
  person: "M12 12 a4 4 0 1 0 0 -8 a4 4 0 0 0 0 8 Z M4.5 20.5 C5.5 16.5 8.5 15 12 15 C15.5 15 18.5 16.5 19.5 20.5",
  mail: "M3.5 6 H20.5 V18 H3.5 Z M3.5 6.5 L12 13 L20.5 6.5",
  heart: "M12 20 C5 15 3 11.5 3 9 A4.5 4.5 0 0 1 12 7 A4.5 4.5 0 0 1 21 9 C21 11.5 19 15 12 20 Z",
  shield: "M12 3 L19.5 6 V11.5 C19.5 16 16.3 19.3 12 21 C7.7 19.3 4.5 16 4.5 11.5 V6 Z",
  signOut: "M10 4 H5 V20 H10 M10 12 H20 M16 8 L20 12 L16 16",
} as const;

export type IconName = keyof typeof PATHS;

/** `stroke` is the drawn line width in points, whatever the icon size. */
export function Icon({
  name,
  color,
  size = 18,
  stroke = 1.7,
}: {
  name: IconName;
  color: string;
  size?: number;
  stroke?: number;
}) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d={PATHS[name]} stroke={color} strokeWidth={(stroke * 24) / size} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}
