import { AccessibilityInfo, Platform } from "react-native";

let region: HTMLElement | null = null;

/** Tells a screen reader about a change it would not notice by itself. */
export function announce(message: string): void {
  if (Platform.OS !== "web") {
    AccessibilityInfo.announceForAccessibility(message);
    return;
  }
  if (!region) {
    region = document.createElement("div");
    region.setAttribute("aria-live", "polite");
    region.style.cssText = "position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap";
    document.body.appendChild(region);
  }
  region.textContent = message;
}
