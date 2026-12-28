import { useEffect, useRef } from "react";
import { View } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { BookView } from "@/components/book/BookView";
import { StackBar } from "@/components/ui/manuscript";
import { usePalette } from "@/hooks/usePalette";
import { VISIT_MS, bookPageVisit, recordVisit } from "@/lib/history";
import { goBack } from "@/lib/navigation";
import { useBookStore } from "@/lib/store";

export default function BookScreen() {
  const C = usePalette();
  const { page } = useLocalSearchParams<{ page?: string }>();
  const index = useBookStore((state) => state.currentIndex);
  const jumpTo = useBookStore((state) => state.jumpTo);
  const kept = useRef<number | null>(null);

  useEffect(() => {
    const wanted = Number(page);
    if (Number.isInteger(wanted) && wanted > 0) jumpTo(wanted - 1);
  }, [jumpTo, page]);

  // Turning on to the next page moves the entry along. A jump to another page starts a new one.
  useEffect(() => {
    const timer = setTimeout(() => {
      const last = kept.current;
      recordVisit(bookPageVisit(index + 1), last !== null && Math.abs(index - last) === 1 ? bookPageVisit(last + 1).id : undefined);
      kept.current = index;
    }, VISIT_MS);
    return () => clearTimeout(timer);
  }, [index]);

  return (
    <View style={{ flex: 1, backgroundColor: C.paper }}>
      <StackBar title="The printed book" onBack={goBack} />
      <BookView />
    </View>
  );
}
