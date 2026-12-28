import { router } from "expo-router";

/** Goes back, or to `fallback` when this page was opened directly. */
export function goBackOr(fallback: string) {
  if (router.canGoBack()) router.back();
  else router.replace(fallback as never);
}

export function goBack() {
  goBackOr("/(tabs)");
}
