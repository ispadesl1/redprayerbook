import { useWindowDimensions } from "react-native";

/** True when the phone's text size is well above the usual, so parts that sit side by side need to stack. */
export function useLargeText(): boolean {
  return useWindowDimensions().fontScale > 1.3;
}
