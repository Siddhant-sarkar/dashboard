"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Achievement } from "@/lib/types";
import { formatShortDate, todayISO } from "@/lib/dates";

export function AchievementManager({ achievements }: { achievements: Achievement[] }) {
  const router = useRouter();
  const [adding, setAdding] = useState(false);

  const groups = groupByYear(achievements);

  return (
    <div className="space-y-4">
      {adding ? (
        <AddForm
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
          + Log an achievement
        </button>
      )}

      {achievements.length === 0 && (
        <p className="rounded-xl border border-dashed border-neutral-300 px-4 py-6 text-center text-sm text-neutral-500 dark:border-neutral-700 dark:text-neutral-400">
          No achievements logged yet.
        </p>
      )}

      {groups.map(([year, items]) => (
        <div key={year}>
          <h2 className="mb-2 text-xs font-semibold text-neutral-400">{year}</h2>
          <ul className="space-y-2">
            {items.map((a) => (
              <AchievementRow key={a.id} achievement={a} onChanged={() => router.refresh()} />
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

function groupByYear(achievements: Achievement[]) {
  const map = new Map<string, Achievement[]>();
  for (const a of achievements) {
    const year = a.dateAchieved.slice(0, 4);
    if (!map.has(year)) map.set(year, []);
    map.get(year)!.push(a);
  }
  return Array.from(map.entries());
}

function AddForm({ onDone, onCancel }: { onDone: () => void; onCancel: () => void }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dateAchieved, setDateAchieved] = useState(todayISO());
  const [submitting, setSubmitting] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    setSubmitting(true);
    await fetch("/api/achievements", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: title.trim(),
        description: description.trim() || null,
        dateAchieved,
      }),
    });
    setSubmitting(false);
    onDone();
  }

  return (
    <form
      onSubmit={submit}
      className="space-y-2 rounded-xl border border-neutral-200 p-3 dark:border-neutral-800"
    >
      <input
        autoFocus
        placeholder="What did you achieve?"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        className="w-full rounded-lg border border-neutral-300 bg-transparent px-3 py-2 text-sm outline-none focus:border-neutral-500 dark:border-neutral-700"
      />
      <textarea
        placeholder="Details (optional)"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        rows={2}
        className="w-full resize-none rounded-lg border border-neutral-300 bg-transparent px-3 py-2 text-sm outline-none focus:border-neutral-500 dark:border-neutral-700"
      />
      <input
        type="date"
        value={dateAchieved}
        onChange={(e) => setDateAchieved(e.target.value)}
        className="w-full rounded-lg border border-neutral-300 bg-transparent px-3 py-2 text-sm outline-none dark:border-neutral-700"
      />
      <div className="flex gap-2">
        <button
          type="submit"
          disabled={submitting || !title.trim()}
          className="flex-1 rounded-lg bg-neutral-900 py-2 text-sm font-medium text-white disabled:opacity-50 dark:bg-neutral-100 dark:text-neutral-900"
        >
          {submitting ? "Adding…" : "Add"}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 rounded-lg border border-neutral-300 py-2 text-sm dark:border-neutral-700"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}

function AchievementRow({
  achievement,
  onChanged,
}: {
  achievement: Achievement;
  onChanged: () => void;
}) {
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(achievement.title);
  const [description, setDescription] = useState(achievement.description ?? "");
  const [dateAchieved, setDateAchieved] = useState(achievement.dateAchieved);

  async function saveEdit() {
    await fetch(`/api/achievements/${achievement.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: title.trim(),
        description: description.trim() || null,
        dateAchieved,
      }),
    });
    setEditing(false);
    onChanged();
  }

  async function remove() {
    if (!confirm(`Delete "${achievement.title}"?`)) return;
    await fetch(`/api/achievements/${achievement.id}`, { method: "DELETE" });
    onChanged();
  }

  return (
    <li className="rounded-xl border border-neutral-200 p-3 dark:border-neutral-800">
      {editing ? (
        <div className="space-y-2">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full rounded-lg border border-neutral-300 bg-transparent px-3 py-2 text-sm outline-none dark:border-neutral-700"
          />
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={2}
            className="w-full resize-none rounded-lg border border-neutral-300 bg-transparent px-3 py-2 text-sm outline-none dark:border-neutral-700"
          />
          <input
            type="date"
            value={dateAchieved}
            onChange={(e) => setDateAchieved(e.target.value)}
            className="w-full rounded-lg border border-neutral-300 bg-transparent px-3 py-2 text-sm outline-none dark:border-neutral-700"
          />
          <div className="flex gap-2">
            <button
              onClick={saveEdit}
              className="flex-1 rounded-lg bg-neutral-900 py-1.5 text-sm font-medium text-white dark:bg-neutral-100 dark:text-neutral-900"
            >
              Save
            </button>
            <button
              onClick={() => setEditing(false)}
              className="flex-1 rounded-lg border border-neutral-300 py-1.5 text-sm dark:border-neutral-700"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-neutral-900 dark:text-neutral-100">
                {achievement.title}
              </p>
              {achievement.description && (
                <p className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">
                  {achievement.description}
                </p>
              )}
            </div>
            <span className="shrink-0 text-xs text-neutral-400">
              {formatShortDate(achievement.dateAchieved)}
            </span>
          </div>
          <div className="mt-2 flex justify-end gap-3 text-xs text-neutral-400">
            <button onClick={() => setEditing(true)} className="underline">
              Edit
            </button>
            <button onClick={remove} className="underline">
              Delete
            </button>
          </div>
        </>
      )}
    </li>
  );
}
