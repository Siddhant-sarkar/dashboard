"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Goal, GoalStatus } from "@/lib/types";
import { ProgressBar } from "@/components/ProgressBar";
import { formatShortDate } from "@/lib/dates";

const STATUS_LABELS: Record<GoalStatus, string> = {
  not_started: "Not started",
  in_progress: "In progress",
  done: "Done",
};

export function GoalManager({ goals }: { goals: Goal[] }) {
  const router = useRouter();
  const [adding, setAdding] = useState(false);

  return (
    <div className="space-y-4">
      {adding ? (
        <AddGoalForm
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
          + New goal
        </button>
      )}

      <ul className="space-y-2">
        {goals.map((goal) => (
          <GoalRow key={goal.id} goal={goal} onChanged={() => router.refresh()} />
        ))}
        {goals.length === 0 && (
          <p className="rounded-xl border border-dashed border-neutral-300 px-4 py-6 text-center text-sm text-neutral-500 dark:border-neutral-700 dark:text-neutral-400">
            No goals yet.
          </p>
        )}
      </ul>
    </div>
  );
}

function AddGoalForm({ onDone, onCancel }: { onDone: () => void; onCancel: () => void }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [targetDate, setTargetDate] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    setSubmitting(true);
    await fetch("/api/goals", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: title.trim(),
        description: description.trim() || null,
        targetDate: targetDate || null,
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
        placeholder="Goal title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        className="w-full rounded-lg border border-neutral-300 bg-transparent px-3 py-2 text-sm outline-none focus:border-neutral-500 dark:border-neutral-700"
      />
      <textarea
        placeholder="Description (optional)"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        rows={2}
        className="w-full resize-none rounded-lg border border-neutral-300 bg-transparent px-3 py-2 text-sm outline-none focus:border-neutral-500 dark:border-neutral-700"
      />
      <input
        type="date"
        value={targetDate}
        onChange={(e) => setTargetDate(e.target.value)}
        className="w-full rounded-lg border border-neutral-300 bg-transparent px-3 py-2 text-sm outline-none dark:border-neutral-700"
      />
      <div className="flex gap-2">
        <button
          type="submit"
          disabled={submitting || !title.trim()}
          className="flex-1 rounded-lg bg-neutral-900 py-2 text-sm font-medium text-white disabled:opacity-50 dark:bg-neutral-100 dark:text-neutral-900"
        >
          {submitting ? "Adding…" : "Add goal"}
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

function GoalRow({ goal, onChanged }: { goal: Goal; onChanged: () => void }) {
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(goal.title);
  const [description, setDescription] = useState(goal.description ?? "");
  const [targetDate, setTargetDate] = useState(goal.targetDate ?? "");

  async function patch(body: Record<string, unknown>) {
    await fetch(`/api/goals/${goal.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    onChanged();
  }

  async function saveEdit() {
    await patch({
      title: title.trim(),
      description: description.trim() || null,
      targetDate: targetDate || null,
    });
    setEditing(false);
  }

  async function remove() {
    if (!confirm(`Delete goal "${goal.title}"?`)) return;
    await fetch(`/api/goals/${goal.id}`, { method: "DELETE" });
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
            value={targetDate}
            onChange={(e) => setTargetDate(e.target.value)}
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
                {goal.title}
              </p>
              {goal.description && (
                <p className="mt-0.5 line-clamp-2 text-xs text-neutral-500 dark:text-neutral-400">
                  {goal.description}
                </p>
              )}
            </div>
            {goal.targetDate && (
              <span className="shrink-0 text-xs text-neutral-400">
                {formatShortDate(goal.targetDate)}
              </span>
            )}
          </div>

          <div className="mt-2 flex items-center gap-2">
            <select
              value={goal.status}
              onChange={(e) => patch({ status: e.target.value })}
              className="rounded-lg border border-neutral-300 bg-transparent px-2 py-1 text-xs outline-none dark:border-neutral-700"
            >
              {(Object.keys(STATUS_LABELS) as GoalStatus[]).map((s) => (
                <option key={s} value={s}>
                  {STATUS_LABELS[s]}
                </option>
              ))}
            </select>
            <input
              type="range"
              min={0}
              max={100}
              value={goal.progress ?? 0}
              onChange={(e) => patch({ progress: Number(e.target.value) })}
              className="flex-1"
            />
            <span className="w-9 shrink-0 text-right text-xs text-neutral-400">
              {goal.progress ?? 0}%
            </span>
          </div>
          <div className="mt-1.5">
            <ProgressBar value={goal.progress ?? 0} />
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
