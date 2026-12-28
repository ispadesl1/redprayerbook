import { useQuery } from "@tanstack/react-query";
import { fetchChapter } from "@/lib/bible-fetch";
import { bookIn, isKept, keptChapter } from "@/lib/bible-text";
import type { BibleVersion } from "@/lib/bible-versions";

/** A chapter of a Bible. The King James Version is read from the device when it has been opened before. */
export function useBibleChapter(version: BibleVersion, bookId: string, chapter: number) {
  const kept = isKept(version);
  return useQuery({
    queryKey: ["bible", version.id, bookId, chapter],
    queryFn: () => fetchChapter(bookId, chapter),
    initialData: kept ? () => keptChapter(version, bookId, chapter) : undefined,
    enabled: !kept && (bookIn(version, bookId)?.chapters.includes(chapter) ?? false),
    // Saved chapters are read first, so a phone with no connection still runs the query.
    networkMode: "always",
    retry: false,
    staleTime: Infinity,
  });
}
