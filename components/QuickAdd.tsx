"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { Habit } from "@/lib/types";
import { todayISO } from "@/lib/dates";

type Tab = "habit" | "goal" | "achievement";

export function QuickAdd() {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<Tab>("habit");
  const router = useRouter();

  function close() {
    setOpen(false);
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Quick add"
        className="fixed bottom-16 left-1/2 z-40 flex h-14 w-14 -translate-x-1/2 items-center justify-center rounded-full bg-neutral-900 text-2xl font-light text-white shadow-lg transition active:scale-95 dark:bg-white dark:text-neutral-900"
      >
        +
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 sm:items-center">
          <div
            className="max-h-[85dvh] w-full max-w-md overflow-y-auto rounded-t-2xl bg-white p-5 pb-[calc(1.5rem+env(safe-area-inset-bottom))] shadow-xl sm:rounded-2xl dark:bg-neutral-900"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-semibold text-neutral-900 dark:text-neutral-100">
                Quick add
              </h2>
              <button
                onClick={close}
                aria-label="Close"
                className="text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-300"
              >
                ✕
              </button>
            </div>

            <div className="mb-4 flex gap-1 rounded-lg bg-neutral-100 p-1 dark:bg-neutral-800">
              {(["habit", "goal", "achievement"] as Tab[]).map((t) => (
                <button
                  key={t}
                  onClick={() => setTab(t)}
                  className={`flex-1 rounded-md py-1.5 text-sm font-medium capitalize transition ${
                    tab === t
                      ? "bg-white text-neutral-900 shadow-sm dark:bg-neutral-700 dark:text-neutral-100"
                      : "text-neutral-500 dark:text-neutral-400"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>

            {tab === "habit" && <LogHabitForm onDone={close} router={router} />}
            {tab === "goal" && <AddGoalForm onDone={close} router={router} />}
            {tab === "achievement" && <AddAchievementForm onDone={close} router={router} />}
          </div>
          {/* click outside to close */}
          <button
            className="fixed inset-0 -z-10 cursor-default"
            aria-label="Dismiss"
            onClick={close}
          />
        </div>
      )}
    </>
  );
}

type FormProps = { onDone: () => void; router: ReturnType<typeof useRouter> };

function LogHabitForm({ onDone, router }: FormProps) {
  const [habits, setHabits] = useState<Habit[] | null>(null);
  const [loggedIds, setLoggedIds] = useState<Set<number>>(new Set());

  useEffect(() => {
    fetch("/api/habits")
      .then((r) => r.json())
      .then((data) => setHabits(data.habits));
  }, []);

  async function logHabit(habitId: number) {
    await fetch(`/api/habits/${habitId}/log`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ date: todayISO(), completed: true }),
    });
    setLoggedIds((prev) => new Set(prev).add(habitId));
    router.refresh();
  }

  if (habits === null) {
    return <p className="py-6 text-center text-sm text-neutral-400">Loading…</p>;
  }

  if (habits.length === 0) {
    return (
      <p className="py-6 text-center text-sm text-neutral-500 dark:text-neutral-400">
        No habits yet. Add one from the Habits page.
      </p>
    );
  }

  return (
    <div className="space-y-1.5">
      <p className="mb-2 text-sm text-neutral-500 dark:text-neutral-400">
        Mark done for today
      </p>
      {habits.map((habit) => {
        const done = loggedIds.has(habit.id);
        return (
          <button
            key={habit.id}
            onClick={() => !done && logHabit(habit.id)}
            disabled={done}
            className={`flex w-full items-center justify-between rounded-lg border px-3 py-2.5 text-left text-sm transition ${
              done
                ? "border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-400"
                : "border-neutral-200 text-neutral-800 active:bg-neutral-50 dark:border-neutral-700 dark:text-neutral-200 dark:active:bg-neutral-800"
            }`}
          >
            <span>{habit.name}</span>
            <span>{done ? "✓ Done" : "Mark done"}</span>
          </button>
        );
      })}
      <button
        onClick={onDone}
        className="mt-2 w-full rounded-lg bg-neutral-900 py-2.5 text-sm font-medium text-white dark:bg-neutral-100 dark:text-neutral-900"
      >
        Close
      </button>
    </div>
  );
}

function AddGoalForm({ onDone, router }: FormProps) {
  const [title, setTitle] = useState("");
  const [targetDate, setTargetDate] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    setSubmitting(true);
    await fetch("/api/goals", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: title.trim(), targetDate: targetDate || null }),
    });
    setSubmitting(false);
    router.refresh();
    onDone();
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <input
        autoFocus
        placeholder="What do you want to achieve?"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        className="w-full rounded-lg border border-neutral-300 bg-transparent px-3 py-2.5 text-base outline-none focus:border-neutral-500 dark:border-neutral-700"
      />
      <input
        type="date"
        value={targetDate}
        onChange={(e) => setTargetDate(e.target.value)}
        className="w-full rounded-lg border border-neutral-300 bg-transparent px-3 py-2.5 text-base outline-none focus:border-neutral-500 dark:border-neutral-700"
      />
      <button
        type="submit"
        disabled={submitting || !title.trim()}
        className="w-full rounded-lg bg-neutral-900 py-2.5 text-sm font-medium text-white disabled:opacity-50 dark:bg-neutral-100 dark:text-neutral-900"
      >
        {submitting ? "Adding…" : "Add goal"}
      </button>
    </form>
  );
}

function AddAchievementForm({ onDone, router }: FormProps) {
  const [title, setTitle] = useState("");
  const [dateAchieved, setDateAchieved] = useState(todayISO());
  const [submitting, setSubmitting] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    setSubmitting(true);
    await fetch("/api/achievements", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: title.trim(), dateAchieved }),
    });
    setSubmitting(false);
    router.refresh();
    onDone();
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <input
        autoFocus
        placeholder="What did you achieve?"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        className="w-full rounded-lg border border-neutral-300 bg-transparent px-3 py-2.5 text-base outline-none focus:border-neutral-500 dark:border-neutral-700"
      />
      <input
        type="date"
        value={dateAchieved}
        onChange={(e) => setDateAchieved(e.target.value)}
        className="w-full rounded-lg border border-neutral-300 bg-transparent px-3 py-2.5 text-base outline-none focus:border-neutral-500 dark:border-neutral-700"
      />
      <button
        type="submit"
        disabled={submitting || !title.trim()}
        className="w-full rounded-lg bg-neutral-900 py-2.5 text-sm font-medium text-white disabled:opacity-50 dark:bg-neutral-100 dark:text-neutral-900"
      >
        {submitting ? "Adding…" : "Add achievement"}
      </button>
    </form>
  );
}
