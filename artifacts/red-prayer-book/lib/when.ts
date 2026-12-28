import { MONTHS } from "@/lib/calendar";
import { fmt12 } from "@/lib/notifications";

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
