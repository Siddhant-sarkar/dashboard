"use client";

import { useState } from "react";
import Link from "next/link";
import type { Habit, HabitLog } from "@/lib/types";
import { WEEKDAY_LABELS, todayISO } from "@/lib/dates";

type Props = {
  habits: Habit[];
  weekDates: string[];
  initialLogs: HabitLog[];
};

export function HabitWeekGrid({ habits, weekDates, initialLogs }: Props) {
  const [done, setDone] = useState<Set<string>>(
    new Set(initialLogs.filter((l) => l.completed).map((l) => `${l.habitId}:${l.date}`)),
  );
  const [pending, setPending] = useState<Set<string>>(new Set());
  const today = todayISO();

  async function toggle(habitId: number, date: string) {
    const key = `${habitId}:${date}`;
    if (pending.has(key)) return;

    const willBeDone = !done.has(key);
    setDone((prev) => {
      const next = new Set(prev);
      if (willBeDone) next.add(key);
      else next.delete(key);
      return next;
    });
    setPending((prev) => new Set(prev).add(key));

    try {
      await fetch(`/api/habits/${habitId}/log`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ date, completed: willBeDone }),
      });
    } finally {
      setPending((prev) => {
        const next = new Set(prev);
        next.delete(key);
        return next;
      });
    }
  }

  if (habits.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-neutral-300 px-4 py-6 text-center text-sm text-neutral-500 dark:border-neutral-700 dark:text-neutral-400">
        No habits yet.{" "}
        <Link href="/habits" className="underline">
          Add your first one
        </Link>
        .
      </p>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full border-separate border-spacing-y-1 text-sm">
        <thead>
          <tr className="text-[11px] text-neutral-400 dark:text-neutral-500">
            <th className="text-left font-medium"></th>
            {weekDates.map((date, i) => (
              <th
                key={date}
                className={`w-8 pb-1 text-center font-medium ${
                  date === today ? "text-neutral-900 dark:text-neutral-100" : ""
                }`}
              >
                {WEEKDAY_LABELS[i]}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {habits.map((habit) => (
            <tr key={habit.id}>
              <td className="max-w-[7rem] truncate pr-2 text-neutral-700 dark:text-neutral-300">
                {habit.name}
              </td>
              {weekDates.map((date) => {
                const key = `${habit.id}:${date}`;
                const isDone = done.has(key);
                const isFuture = date > today;
                return (
                  <td key={date} className="text-center">
                    <button
                      type="button"
                      disabled={isFuture}
                      onClick={() => toggle(habit.id, date)}
                      aria-label={`${habit.name} on ${date}`}
                      className={`h-7 w-7 rounded-full border text-xs transition active:scale-90 disabled:opacity-30 ${
                        isDone
                          ? "border-emerald-500 bg-emerald-500 text-white"
                          : "border-neutral-300 dark:border-neutral-700"
                      } ${date === today ? "ring-1 ring-neutral-400 dark:ring-neutral-600" : ""}`}
                    >
                      {isDone ? "✓" : ""}
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
