import { usePalette } from "@/hooks/usePalette";
import { useReducedMotion } from "@/hooks/useReducedMotion";

/** Shared by every stack of pages. Pages change without sliding when reduced motion is on. */
export function useStackOptions() {
  const C = usePalette();
  const reduced = useReducedMotion();
  return {
    headerShown: false,
    contentStyle: { backgroundColor: C.paper },
    animation: reduced ? ("none" as const) : ("default" as const),
  };
}
