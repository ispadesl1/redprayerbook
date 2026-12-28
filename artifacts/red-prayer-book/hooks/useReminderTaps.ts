import { useEffect } from "react";
import { Platform } from "react-native";
import { router } from "expo-router";
import type { NotificationResponse } from "expo-notifications";
import { usePrefs } from "@/lib/prefs";
import { isRuleId } from "@/lib/rules";

/** Where a tapped reminder leads. An empty rule opens in the editor, since there is nothing to pray. */
function reminderHref(data: Record<string, unknown> | undefined): string | null {
  if (data?.screen === "rule" && isRuleId(data.rule)) {
    const empty = usePrefs.getState().rules[data.rule].length === 0;
    return `/${empty ? "rule" : "pray"}?rule=${data.rule}`;
  }
  // Reminders scheduled before rules could be edited still name a prayer.
  if (data?.screen === "prayer" && data.slug) return `/prayers/${data.slug}`;
  return null;
}

/** Follows tapped reminders once `ready`, when the pages are mounted and the stored rules are read. */
export function useReminderTaps(ready: boolean): void {
  useEffect(() => {
    if (!ready || Platform.OS === "web") return;
    let left = false;
    let listener: { remove: () => void } | undefined;
    import("expo-notifications")
      .then((N) => {
        if (left) return;
        const follow = (response: NotificationResponse) => {
          // The phone keeps the last tap until it is cleared, and would give it again at the next start.
          N.clearLastNotificationResponse();
          const href = reminderHref(response.notification.request.content.data);
          if (href) setTimeout(() => router.push(href as never), 300);
        };
        // A tap that opened the app came before there was anything to listen for it.
        const opener = N.getLastNotificationResponse();
        if (opener) follow(opener);
        listener = N.addNotificationResponseReceivedListener(follow);
      })
      .catch(() => {
        // Notifications are unavailable on this platform.
      });
    return () => {
      left = true;
      listener?.remove();
    };
  }, [ready]);
}
