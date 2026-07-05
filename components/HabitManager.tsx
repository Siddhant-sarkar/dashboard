"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Habit, HabitFrequency } from "@/lib/types";
import { HabitHeatmap } from "@/components/HabitHeatmap";

type HabitStats = { streak: number; completedDates: string[]; total: number };

type Props = {
  habits: Habit[];
  archivedHabits: Habit[];
  stats: Record<number, HabitStats>;
};

const FREQUENCIES: { value: HabitFrequency; label: string }[] = [
  { value: "daily", label: "Daily" },
  { value: "weekly", label: "Weekly" },
  { value: "custom", label: "Custom days" },
];

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function HabitManager({ habits, archivedHabits, stats }: Props) {
  const router = useRouter();
  const [showArchived, setShowArchived] = useState(false);
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);

  return (
    <div className="space-y-6">
      <AddHabitForm onAdded={() => router.refresh()} />

      <ul className="space-y-2">
        {habits.map((habit) => (
          <HabitRow
            key={habit.id}
            habit={habit}
            stats={stats[habit.id]}
            expanded={expandedId === habit.id}
            editing={editingId === habit.id}
            onToggleExpand={() => setExpandedId(expandedId === habit.id ? null : habit.id)}
            onToggleEdit={() => setEditingId(editingId === habit.id ? null : habit.id)}
            onChanged={() => router.refresh()}
          />
        ))}
        {habits.length === 0 && (
          <p className="rounded-xl border border-dashed border-neutral-300 px-4 py-6 text-center text-sm text-neutral-500 dark:border-neutral-700 dark:text-neutral-400">
            No habits yet. Add one above.
          </p>
        )}
      </ul>

      {archivedHabits.length > 0 && (
        <div>
          <button
            onClick={() => setShowArchived((v) => !v)}
            className="text-xs text-neutral-400 underline"
          >
            {showArchived ? "Hide" : "Show"} archived ({archivedHabits.length})
          </button>
          {showArchived && (
            <ul className="mt-2 space-y-2">
              {archivedHabits.map((habit) => (
                <HabitRow
                  key={habit.id}
                  habit={habit}
                  stats={stats[habit.id]}
                  expanded={expandedId === habit.id}
                  editing={editingId === habit.id}
                  onToggleExpand={() => setExpandedId(expandedId === habit.id ? null : habit.id)}
                  onToggleEdit={() => setEditingId(editingId === habit.id ? null : habit.id)}
                  onChanged={() => router.refresh()}
                />
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

function AddHabitForm({ onAdded }: { onAdded: () => void }) {
  const [name, setName] = useState("");
  const [frequency, setFrequency] = useState<HabitFrequency>("daily");
  const [customDays, setCustomDays] = useState<number[]>([]);
  const [submitting, setSubmitting] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    setSubmitting(true);
    await fetch("/api/habits", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: name.trim(),
        frequency,
        customDays: frequency === "custom" ? customDays : null,
      }),
    });
    setName("");
    setFrequency("daily");
    setCustomDays([]);
    setSubmitting(false);
    onAdded();
  }

  return (
    <form
      onSubmit={submit}
      className="space-y-2 rounded-xl border border-neutral-200 p-3 dark:border-neutral-800"
    >
      <input
        placeholder="New habit name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        className="w-full rounded-lg border border-neutral-300 bg-transparent px-3 py-2 text-sm outline-none focus:border-neutral-500 dark:border-neutral-700"
      />
      <div className="flex gap-2">
        <select
          value={frequency}
          onChange={(e) => setFrequency(e.target.value as HabitFrequency)}
          className="rounded-lg border border-neutral-300 bg-transparent px-2 py-2 text-sm outline-none dark:border-neutral-700"
        >
          {FREQUENCIES.map((f) => (
            <option key={f.value} value={f.value}>
              {f.label}
            </option>
          ))}
        </select>
        <button
          type="submit"
          disabled={submitting || !name.trim()}
          className="flex-1 rounded-lg bg-neutral-900 py-2 text-sm font-medium text-white disabled:opacity-50 dark:bg-neutral-100 dark:text-neutral-900"
        >
          {submitting ? "Adding…" : "Add habit"}
        </button>
      </div>
      {frequency === "custom" && (
        <div className="flex flex-wrap gap-1.5 pt-1">
          {WEEKDAYS.map((label, i) => (
            <button
              type="button"
              key={label}
              onClick={() =>
                setCustomDays((prev) =>
                  prev.includes(i) ? prev.filter((d) => d !== i) : [...prev, i],
                )
              }
              className={`rounded-full px-2.5 py-1 text-xs ${
                customDays.includes(i)
                  ? "bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900"
                  : "bg-neutral-100 text-neutral-500 dark:bg-neutral-800"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      )}
    </form>
  );
}

function HabitRow({
  habit,
  stats,
  expanded,
  editing,
  onToggleExpand,
  onToggleEdit,
  onChanged,
}: {
  habit: Habit;
  stats?: HabitStats;
  expanded: boolean;
  editing: boolean;
  onToggleExpand: () => void;
  onToggleEdit: () => void;
  onChanged: () => void;
}) {
  const [name, setName] = useState(habit.name);
  const [frequency, setFrequency] = useState<HabitFrequency>(habit.frequency);

  async function saveEdit() {
    await fetch(`/api/habits/${habit.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: name.trim(), frequency }),
    });
    onToggleEdit();
    onChanged();
  }

  async function toggleArchive() {
    await fetch(`/api/habits/${habit.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ archived: !habit.archived }),
    });
    onChanged();
  }

  async function remove() {
    if (!confirm(`Delete "${habit.name}"? This removes all its history.`)) return;
    await fetch(`/api/habits/${habit.id}`, { method: "DELETE" });
    onChanged();
  }

  return (
    <li className="rounded-xl border border-neutral-200 p-3 dark:border-neutral-800">
      {editing ? (
        <div className="space-y-2">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-lg border border-neutral-300 bg-transparent px-3 py-2 text-sm outline-none dark:border-neutral-700"
          />
          <select
            value={frequency}
            onChange={(e) => setFrequency(e.target.value as HabitFrequency)}
            className="w-full rounded-lg border border-neutral-300 bg-transparent px-2 py-2 text-sm outline-none dark:border-neutral-700"
          >
            {FREQUENCIES.map((f) => (
              <option key={f.value} value={f.value}>
                {f.label}
              </option>
            ))}
          </select>
          <div className="flex gap-2">
            <button
              onClick={saveEdit}
              className="flex-1 rounded-lg bg-neutral-900 py-1.5 text-sm font-medium text-white dark:bg-neutral-100 dark:text-neutral-900"
            >
              Save
            </button>
            <button
              onClick={onToggleEdit}
              className="flex-1 rounded-lg border border-neutral-300 py-1.5 text-sm dark:border-neutral-700"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="flex items-center justify-between gap-2">
            <button
              onClick={onToggleExpand}
              className="min-w-0 flex-1 truncate text-left text-sm font-medium text-neutral-900 dark:text-neutral-100"
            >
              {habit.name}
              {habit.archived && (
                <span className="ml-2 text-xs font-normal text-neutral-400">archived</span>
              )}
            </button>
            {stats && stats.streak > 0 && (
              <span className="shrink-0 text-xs text-emerald-600 dark:text-emerald-400">
                🔥 {stats.streak}d
              </span>
            )}
          </div>
          <div className="mt-1 flex items-center justify-between text-xs text-neutral-400">
            <span className="capitalize">{habit.frequency}</span>
            <div className="flex gap-3">
              <button onClick={onToggleEdit} className="underline">
                Edit
              </button>
              <button onClick={toggleArchive} className="underline">
                {habit.archived ? "Unarchive" : "Archive"}
              </button>
              <button onClick={remove} className="underline">
                Delete
              </button>
            </div>
          </div>
          {expanded && (
            <div className="mt-3 border-t border-neutral-100 pt-3 dark:border-neutral-800">
              <p className="mb-1.5 text-xs text-neutral-400">
                {stats?.total ?? 0} completions total
              </p>
              <HabitHeatmap
                habitId={habit.id}
                initialCompletedDates={stats?.completedDates ?? []}
              />
            </div>
          )}
        </>
      )}
    </li>
  );
}
