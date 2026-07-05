"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { TimeCategory, TimeEntry } from "@/lib/types";
import { formatDuration } from "@/lib/dates";

type Props = {
  categories: TimeCategory[];
  archivedCategories: TimeCategory[];
  runningEntry: TimeEntry | null;
  todayTotals: Record<number, number>;
  weekTotals: Record<number, number>;
  recentEntries: TimeEntry[];
};

export function TimeTracker({
  categories,
  archivedCategories,
  runningEntry: initialRunningEntry,
  todayTotals,
  weekTotals,
  recentEntries,
}: Props) {
  const router = useRouter();
  const [running, setRunning] = useState(initialRunningEntry);
  const [busy, setBusy] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [adding, setAdding] = useState(false);
  const [showArchived, setShowArchived] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  useEffect(() => {
    // elapsedSeconds is only read while `running` is set, so no reset needed here —
    // the next run of this effect (when a new timer starts) computes a fresh value immediately.
    if (!running) return;
    const startMs = new Date(running.startTime).getTime();
    function updateElapsed() {
      setElapsedSeconds(Math.max(0, Math.floor((Date.now() - startMs) / 1000)));
    }
    updateElapsed();
    const id = setInterval(updateElapsed, 1000);
    return () => clearInterval(id);
  }, [running]);

  async function start(categoryId: number) {
    if (busy) return;
    setBusy(true);
    const res = await fetch("/api/time-entries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ categoryId }),
    });
    const data = await res.json();
    setRunning(data.entry);
    setBusy(false);
    router.refresh();
  }

  async function stop() {
    if (busy || !running) return;
    setBusy(true);
    await fetch(`/api/time-entries/${running.id}/stop`, { method: "POST" });
    setRunning(null);
    setBusy(false);
    router.refresh();
  }

  async function removeEntry(id: number) {
    await fetch(`/api/time-entries/${id}`, { method: "DELETE" });
    router.refresh();
  }

  return (
    <div className="space-y-6">
      {adding ? (
        <AddCategoryForm
          onDone={() => {
            setAdding(false);
            router.refresh();
          }}
          onCancel={() => setAdding(false)}
        />
      ) : (
        <button
          onClick={() => setAdding(true)}
          className="w-full rounded-xl border border-dashed border-neutral-300 py-3 text-sm text-neutral-500 dark:border-neutral-700 dark:text-neutral-400"
        >
          + New topic
        </button>
      )}

      <ul className="space-y-2">
        {categories.map((category) => {
          const isRunning = running?.categoryId === category.id;
          return (
            <li
              key={category.id}
              className={`rounded-xl border p-3 transition ${
                isRunning
                  ? "border-emerald-400 bg-emerald-50 dark:border-emerald-700 dark:bg-emerald-950/40"
                  : "border-neutral-200 dark:border-neutral-800"
              }`}
            >
              {editingId === category.id ? (
                <CategoryEditForm
                  category={category}
                  onDone={() => {
                    setEditingId(null);
                    router.refresh();
                  }}
                  onCancel={() => setEditingId(null)}
                />
              ) : (
                <>
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-neutral-900 dark:text-neutral-100">
                        {category.name}
                      </p>
                      <p className="text-xs text-neutral-400">
                        Today {formatDuration(todayTotals[category.id] ?? 0)} · Week{" "}
                        {formatDuration(weekTotals[category.id] ?? 0)}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      {isRunning && (
                        <span className="tabular-nums text-sm font-medium text-emerald-700 dark:text-emerald-400">
                          {formatDuration(elapsedSeconds)}
                        </span>
                      )}
                      <button
                        onClick={() => (isRunning ? stop() : start(category.id))}
                        disabled={busy}
                        className={`rounded-lg px-3 py-1.5 text-sm font-medium transition disabled:opacity-50 ${
                          isRunning
                            ? "bg-emerald-600 text-white"
                            : "bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900"
                        }`}
                      >
                        {isRunning ? "Stop" : "Start"}
                      </button>
                    </div>
                  </div>
                  <div className="mt-1.5 flex justify-end gap-3 text-xs text-neutral-400">
                    <button onClick={() => setEditingId(category.id)} className="underline">
                      Edit
                    </button>
                    <button
                      onClick={async () => {
                        await fetch(`/api/time-categories/${category.id}`, {
                          method: "PATCH",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({ archived: true }),
                        });
                        router.refresh();
                      }}
                      className="underline"
                    >
                      Archive
                    </button>
                  </div>
                </>
              )}
            </li>
          );
        })}
        {categories.length === 0 && (
          <p className="rounded-xl border border-dashed border-neutral-300 px-4 py-6 text-center text-sm text-neutral-500 dark:border-neutral-700 dark:text-neutral-400">
            No topics yet. Add one above.
          </p>
        )}
      </ul>

      {archivedCategories.length > 0 && (
        <div>
          <button
            onClick={() => setShowArchived((v) => !v)}
            className="text-xs text-neutral-400 underline"
          >
            {showArchived ? "Hide" : "Show"} archived ({archivedCategories.length})
          </button>
          {showArchived && (
            <ul className="mt-2 space-y-2">
              {archivedCategories.map((category) => (
                <li
                  key={category.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-neutral-200 p-3 dark:border-neutral-800"
                >
                  <span className="text-sm text-neutral-500">{category.name}</span>
                  <button
                    onClick={async () => {
                      await fetch(`/api/time-categories/${category.id}`, {
                        method: "PATCH",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ archived: false }),
                      });
                      router.refresh();
                    }}
                    className="text-xs text-neutral-400 underline"
                  >
                    Unarchive
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      <div>
        <h2 className="mb-2 text-sm font-semibold text-neutral-500 dark:text-neutral-400">
          Recent entries
        </h2>
        <ul className="space-y-2">
          {recentEntries.map((entry) => {
            const category = [...categories, ...archivedCategories].find(
              (c) => c.id === entry.categoryId,
            );
            return (
              <li
                key={entry.id}
                className="flex items-center justify-between gap-2 rounded-xl border border-neutral-200 p-3 text-sm dark:border-neutral-800"
              >
                <div className="min-w-0">
                  <p className="truncate text-neutral-900 dark:text-neutral-100">
                    {category?.name ?? "Unknown"}
                  </p>
                  <p className="text-xs text-neutral-400">
                    {formatTimeRange(entry.startTime, entry.endTime)}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <span className="text-neutral-500 dark:text-neutral-400">
                    {entry.durationSeconds !== null ? formatDuration(entry.durationSeconds) : "running"}
                  </span>
                  <button
                    onClick={() => removeEntry(entry.id)}
                    className="text-xs text-neutral-400 underline"
                  >
                    Delete
                  </button>
                </div>
              </li>
            );
          })}
          {recentEntries.length === 0 && (
            <p className="rounded-xl border border-dashed border-neutral-300 px-4 py-6 text-center text-sm text-neutral-500 dark:border-neutral-700 dark:text-neutral-400">
              No time logged yet this week.
            </p>
          )}
        </ul>
      </div>
    </div>
  );
}

function formatTimeRange(startIso: string, endIso: string | null) {
  const fmt = (iso: string) =>
    new Date(iso).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
  return endIso ? `${fmt(startIso)} – ${fmt(endIso)}` : `${fmt(startIso)} – now`;
}

function AddCategoryForm({ onDone, onCancel }: { onDone: () => void; onCancel: () => void }) {
  const [name, setName] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    setSubmitting(true);
    await fetch("/api/time-categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: name.trim() }),
    });
    setSubmitting(false);
    onDone();
  }

  return (
    <form
      onSubmit={submit}
      className="flex gap-2 rounded-xl border border-neutral-200 p-3 dark:border-neutral-800"
    >
      <input
        autoFocus
        placeholder="e.g. Gym, Reading, Deep work"
        value={name}
        onChange={(e) => setName(e.target.value)}
        className="min-w-0 flex-1 rounded-lg border border-neutral-300 bg-transparent px-3 py-2 text-sm outline-none focus:border-neutral-500 dark:border-neutral-700"
      />
      <button
        type="submit"
        disabled={submitting || !name.trim()}
        className="shrink-0 rounded-lg bg-neutral-900 px-3 py-2 text-sm font-medium text-white disabled:opacity-50 dark:bg-neutral-100 dark:text-neutral-900"
      >
        Add
      </button>
      <button
        type="button"
        onClick={onCancel}
        className="shrink-0 rounded-lg border border-neutral-300 px-3 py-2 text-sm dark:border-neutral-700"
      >
        Cancel
      </button>
    </form>
  );
}

function CategoryEditForm({
  category,
  onDone,
  onCancel,
}: {
  category: TimeCategory;
  onDone: () => void;
  onCancel: () => void;
}) {
  const [name, setName] = useState(category.name);
  const [submitting, setSubmitting] = useState(false);

  async function save() {
    if (!name.trim()) return;
    setSubmitting(true);
    await fetch(`/api/time-categories/${category.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: name.trim() }),
    });
    setSubmitting(false);
    onDone();
  }

  async function remove() {
    if (!confirm(`Delete "${category.name}"? This removes all its logged time.`)) return;
    await fetch(`/api/time-categories/${category.id}`, { method: "DELETE" });
    onDone();
  }

  return (
    <div className="space-y-2">
      <input
        value={name}
        onChange={(e) => setName(e.target.value)}
        className="w-full rounded-lg border border-neutral-300 bg-transparent px-3 py-2 text-sm outline-none dark:border-neutral-700"
      />
      <div className="flex gap-2">
        <button
          onClick={save}
          disabled={submitting}
          className="flex-1 rounded-lg bg-neutral-900 py-1.5 text-sm font-medium text-white disabled:opacity-50 dark:bg-neutral-100 dark:text-neutral-900"
        >
          Save
        </button>
        <button
          onClick={onCancel}
          className="flex-1 rounded-lg border border-neutral-300 py-1.5 text-sm dark:border-neutral-700"
        >
          Cancel
        </button>
        <button onClick={remove} className="shrink-0 px-2 text-xs text-neutral-400 underline">
          Delete
        </button>
      </div>
    </div>
  );
}
