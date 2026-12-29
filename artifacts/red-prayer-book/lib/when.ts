import { MONTHS } from "@/lib/calendar";
import { fmt12 } from "@/lib/notifications";

/** The local day as "2026-12-27". */
export function localYmd(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** "Today", "Yesterday", "14 December", or "14 December 2025" in another year. */
export function dayLabel(at: number, today: Date): string {
  const date = new Date(at);
  const midnight = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const days = Math.round((midnight.getTime() - new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime()) / 86400000);
  if (days === 0) return "Today";
  if (days === 1) return "Yesterday";
  const label = `${date.getDate()} ${MONTHS[date.getMonth()]}`;
  return date.getFullYear() === today.getFullYear() ? label : `${label} ${date.getFullYear()}`;
}

export function timeLabel(at: number): string {
  const date = new Date(at);
  return fmt12(date.getHours(), date.getMinutes());
}
