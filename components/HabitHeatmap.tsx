"use client";

import { useState } from "react";
import { addDays, getWeekDates, startOfWeek, todayISO } from "@/lib/dates";

type Props = {
  habitId: number;
  initialCompletedDates: string[];
  weeks?: number;
};

export function HabitHeatmap({ habitId, initialCompletedDates, weeks = 12 }: Props) {
  const [done, setDone] = useState<Set<string>>(new Set(initialCompletedDates));
  const today = todayISO();
  const currentWeekStart = startOfWeek();

  const weekStarts = Array.from({ length: weeks }, (_, i) =>
    addDays(currentWeekStart, -7 * (weeks - 1 - i)),
  );

  async function toggle(date: string) {
    if (date > today) return;
    const willBeDone = !done.has(date);
    setDone((prev) => {
      const next = new Set(prev);
      if (willBeDone) next.add(date);
      else next.delete(date);
      return next;
    });
    await fetch(`/api/habits/${habitId}/log`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ date, completed: willBeDone }),
    });
  }

  return (
    <div className="flex gap-1 overflow-x-auto pb-1">
      {weekStarts.map((weekStart) => (
        <div key={weekStart} className="flex flex-col gap-1">
          {getWeekDates(weekStart).map((date) => {
            const isDone = done.has(date);
            const isFuture = date > today;
            return (
              <button
                key={date}
                type="button"
                disabled={isFuture}
                onClick={() => toggle(date)}
                title={date}
                aria-label={date}
                className={`h-3 w-3 rounded-sm transition disabled:opacity-0 ${
                  isDone
                    ? "bg-emerald-500"
                    : "bg-neutral-200 hover:bg-neutral-300 dark:bg-neutral-800 dark:hover:bg-neutral-700"
                }`}
              />
            );
          })}
        </div>
      ))}
    </div>
  );
}
