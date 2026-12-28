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
  settings: { label: "Settings", href: "/settings" },
} as const;

type Place = keyof typeof PLACES;

/** The page a Back button names, from the `from` in the address. */
export function placeFrom(from: unknown, usual: Place) {
  const named = (Object.keys(PLACES) as Place[]).find((place) => place === from);
  return PLACES[named ?? usual];
}
