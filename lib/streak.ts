import { addDays, todayISO } from "@/lib/dates";

/** Consecutive-day streak ending today (or yesterday, if today isn't logged yet). */
export function computeStreak(completedDates: string[]): number {
  const set = new Set(completedDates);
  const today = todayISO();
  let cursor = set.has(today) ? today : addDays(today, -1);

  let streak = 0;
  while (set.has(cursor)) {
    streak++;
    cursor = addDays(cursor, -1);
  }
  return streak;
}
