import { router } from "expo-router";

/** Goes back, or to `fallback` when this page was opened directly. */
export function goBackOr(fallback: string) {
  if (router.canGoBack()) router.back();
  else router.replace(fallback as never);
}

export function goBack() {
  goBackOr("/(tabs)");
}

const PLACES = {
  home: { label: "Home", href: "/" },
  prayers: { label: "Prayers", href: "/prayers" },
  calendar: { label: "Calendar", href: "/calendar" },
  readings: { label: "Daily readings", href: "/readings" },
  bible: { label: "Bible", href: "/bible" },
  you: { label: "You", href: "/you" },
  settings: { label: "Settings", href: "/settings" },
} as const;

export type Place = keyof typeof PLACES;

/** The page a Back button names, from the `from` in the address. */
export function placeFrom(from: unknown, usual: Place) {
  return PLACES[typeof from === "string" && from in PLACES ? (from as Place) : usual];
}
