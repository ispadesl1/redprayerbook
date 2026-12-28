import { Stack } from "expo-router";
import { useStackOptions } from "@/hooks/useStackOptions";

export const unstable_settings = { initialRouteName: "bible/index" };

export default function BibleStack() {
  return <Stack screenOptions={useStackOptions()} />;
}
