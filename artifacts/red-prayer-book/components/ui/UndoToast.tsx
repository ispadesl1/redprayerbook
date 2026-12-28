import { useEffect, useRef, useState } from "react";
import { AccessibilityInfo, Platform, Text } from "react-native";
import Animated, { useAnimatedStyle } from "react-native-reanimated";
import { Icon } from "@/components/ui/Icon";
import { PressableScale } from "@/components/ui/PressableScale";
import { usePalette } from "@/hooks/usePalette";
import { usePresence } from "@/hooks/usePresence";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { motion } from "@/theme/motion";
import { hitTarget, rounded } from "@/theme/spacing";
import { face } from "@/theme/typography";

const SHOWN_MS = 8000;

/** A browser cannot tell, and the web version of this call always answers yes. */
const screenReaderOn = () =>
  Platform.OS === "web" ? Promise.resolve(false) : AccessibilityInfo.isScreenReaderEnabled().catch(() => false);

/**
 * Says what was removed and offers it back. With a screen reader on it stays until it is
 * used or the page is left, because eight seconds is not long enough to reach it.
 */
export function UndoToast({
  message,
  token,
  onUndo,
  onExpire,
  bottom,
}: {
  message: string | null;
  /** Changes with each removal, so a second one restarts the clock. */
  token: number;
  onUndo: () => void;
  onExpire: () => void;
  bottom: number;
}) {
  const C = usePalette();
  const reduced = useReducedMotion();
  const { mounted, progress } = usePresence(message !== null, motion.move, motion.fade);
  const [shown, setShown] = useState(message ?? "");
  if (message !== null && message !== shown) setShown(message);
  const expire = useRef(onExpire);
  useEffect(() => {
    expire.current = onExpire;
  }, [onExpire]);

  useEffect(() => {
    if (message === null) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let left = false;
    void screenReaderOn().then((reading) => {
      if (!left && !reading) timer = setTimeout(() => expire.current(), SHOWN_MS);
    });
    return () => {
      left = true;
      if (timer) clearTimeout(timer);
    };
  }, [message, token]);

  const style = useAnimatedStyle(() => ({
    opacity: progress.value,
    transform: [{ translateY: reduced ? 0 : (1 - progress.value) * 12 }],
  }));

  if (!mounted) return null;
  return (
    <Animated.View
      pointerEvents={message === null ? "none" : "auto"}
      accessibilityLiveRegion="polite"
      {...({ role: "status" } as object)}
      style={[
        {
          position: "absolute",
          left: 16,
          right: 16,
          bottom,
          alignSelf: "center",
          minHeight: 52,
          flexDirection: "row",
          alignItems: "center",
          gap: 8,
          paddingLeft: 18,
          paddingRight: 4,
          borderRadius: rounded.capsule,
          backgroundColor: C.ink,
        },
        style,
      ]}
    >
      <Text style={[face("medium", 16, C.paper), { flex: 1 }]}>{shown}</Text>
      <PressableScale
        onPress={onUndo}
        accessibilityLabel="Undo"
        style={{
          minHeight: hitTarget,
          flexDirection: "row",
          alignItems: "center",
          gap: 6,
          paddingLeft: 12,
          paddingRight: 14,
          borderRadius: rounded.capsule,
        }}
      >
        <Icon name="undo" size={16} color={C.paper} stroke={1.8} />
        <Text style={face("semibold", 16, C.paper)}>Undo</Text>
      </PressableScale>
    </Animated.View>
  );
}
