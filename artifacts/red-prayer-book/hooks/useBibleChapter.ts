import { useQuery } from "@tanstack/react-query";
import { fetchChapter } from "@/lib/bible-fetch";

/** A chapter of the Bible, read from the device when it has been opened before. */
export function useBibleChapter(bookId: string, chapter: number) {
  return useQuery({
    queryKey: ["bible", bookId, chapter],
    queryFn: () => fetchChapter(bookId, chapter),
    // Saved chapters are read first, so a phone with no connection still runs the query.
    networkMode: "always",
    retry: false,
    staleTime: Infinity,
  });
}
