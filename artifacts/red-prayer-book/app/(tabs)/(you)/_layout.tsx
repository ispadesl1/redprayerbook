import { Stack } from "expo-router";
import { useStackOptions } from "@/hooks/useStackOptions";

export const unstable_settings = { initialRouteName: "you" };

export default function YouStack() {
  return <Stack screenOptions={useStackOptions()} />;
}
