import { useEffect, useState } from "react";
import { runOnJS, useSharedValue, withTiming, type SharedValue } from "react-native-reanimated";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { EASE_OUT } from "@/theme/motion";

/** Keeps something on screen while it fades out. `progress` runs from 0 (gone) to 1 (shown). */
export function usePresence(visible: boolean, enterMs: number, exitMs: number): { mounted: boolean; progress: SharedValue<number> } {
  const reduced = useReducedMotion();
  const [mounted, setMounted] = useState(visible);
  const progress = useSharedValue(0);
  if (visible && !mounted) setMounted(true);

  useEffect(() => {
    if (visible) {
      progress.value = withTiming(1, { duration: reduced ? 0 : enterMs, easing: EASE_OUT });
      return;
    }
    progress.value = withTiming(0, { duration: reduced ? 0 : exitMs, easing: EASE_OUT }, (finished) => {
      if (finished) runOnJS(setMounted)(false);
    });
  }, [enterMs, exitMs, progress, reduced, visible]);

  return { mounted, progress };
}
