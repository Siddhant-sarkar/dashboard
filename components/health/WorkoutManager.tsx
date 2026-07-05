"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Workout, WeightUnit } from "@/lib/types";
import { formatShortDate, todayISO } from "@/lib/dates";

type DraftSet = { exerciseName: string; weight: string; weightUnit: WeightUnit; reps: string };

const emptySet: DraftSet = { exerciseName: "", weight: "", weightUnit: "lb", reps: "" };

export function WorkoutManager({ workouts }: { workouts: Workout[] }) {
  const router = useRouter();
  const [adding, setAdding] = useState(false);

  return (
    <div className="space-y-4">
      {adding ? (
        <AddWorkoutForm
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
          + Log a workout
        </button>
      )}

      <ul className="space-y-2">
        {workouts.map((workout) => (
          <WorkoutRow key={workout.id} workout={workout} onChanged={() => router.refresh()} />
        ))}
        {workouts.length === 0 && (
          <p className="rounded-xl border border-dashed border-neutral-300 px-4 py-6 text-center text-sm text-neutral-500 dark:border-neutral-700 dark:text-neutral-400">
            No workouts logged yet.
          </p>
        )}
      </ul>
    </div>
  );
}

function AddWorkoutForm({ onDone, onCancel }: { onDone: () => void; onCancel: () => void }) {
  const [date, setDate] = useState(todayISO());
  const [name, setName] = useState("");
  const [caloriesBurned, setCaloriesBurned] = useState("");
  const [sets, setSets] = useState<DraftSet[]>([{ ...emptySet }]);
  const [submitting, setSubmitting] = useState(false);

  function updateSet(index: number, patch: Partial<DraftSet>) {
    setSets((prev) => prev.map((s, i) => (i === index ? { ...s, ...patch } : s)));
  }

  function addSetRow() {
    setSets((prev) => [...prev, { ...emptySet }]);
  }

  function removeSetRow(index: number) {
    setSets((prev) => prev.filter((_, i) => i !== index));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const validSets = sets
      .filter((s) => s.exerciseName.trim() && s.reps)
      .map((s) => ({
        exerciseName: s.exerciseName.trim(),
        weight: s.weight ? Number(s.weight) : null,
        weightUnit: s.weightUnit,
        reps: Number(s.reps),
      }));
    if (validSets.length === 0) return;

    setSubmitting(true);
    await fetch("/api/workouts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        date,
        name: name.trim() || null,
        caloriesBurned: caloriesBurned ? Number(caloriesBurned) : null,
        sets: validSets,
      }),
    });
    setSubmitting(false);
    onDone();
  }

  return (
    <form
      onSubmit={submit}
      className="space-y-3 rounded-xl border border-neutral-200 p-3 dark:border-neutral-800"
    >
      <div className="flex gap-2">
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="flex-1 rounded-lg border border-neutral-300 bg-transparent px-3 py-2 text-sm outline-none dark:border-neutral-700"
        />
        <input
          placeholder="Name (optional)"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="flex-1 rounded-lg border border-neutral-300 bg-transparent px-3 py-2 text-sm outline-none dark:border-neutral-700"
        />
      </div>

      <input
        type="number"
        min={0}
        placeholder="Calories burned (optional)"
        value={caloriesBurned}
        onChange={(e) => setCaloriesBurned(e.target.value)}
        className="w-full rounded-lg border border-neutral-300 bg-transparent px-3 py-2 text-sm outline-none dark:border-neutral-700"
      />

      <div className="space-y-2">
        <p className="text-xs text-neutral-400">Sets</p>
        {sets.map((set, i) => (
          <div key={i} className="flex items-center gap-1.5">
            <input
              placeholder="Exercise"
              value={set.exerciseName}
              onChange={(e) => updateSet(i, { exerciseName: e.target.value })}
              className="min-w-0 flex-[2] rounded-lg border border-neutral-300 bg-transparent px-2 py-1.5 text-sm outline-none dark:border-neutral-700"
            />
            <input
              type="number"
              placeholder="Wt"
              value={set.weight}
              onChange={(e) => updateSet(i, { weight: e.target.value })}
              className="w-14 min-w-0 rounded-lg border border-neutral-300 bg-transparent px-2 py-1.5 text-sm outline-none dark:border-neutral-700"
            />
            <select
              value={set.weightUnit}
              onChange={(e) => updateSet(i, { weightUnit: e.target.value as WeightUnit })}
              className="rounded-lg border border-neutral-300 bg-transparent px-1 py-1.5 text-sm outline-none dark:border-neutral-700"
            >
              <option value="lb">lb</option>
              <option value="kg">kg</option>
            </select>
            <input
              type="number"
              placeholder="Reps"
              value={set.reps}
              onChange={(e) => updateSet(i, { reps: e.target.value })}
              className="w-14 min-w-0 rounded-lg border border-neutral-300 bg-transparent px-2 py-1.5 text-sm outline-none dark:border-neutral-700"
            />
            <button
              type="button"
              onClick={() => removeSetRow(i)}
              aria-label="Remove set"
              className="shrink-0 text-neutral-400"
            >
              ✕
            </button>
          </div>
        ))}
        <button
          type="button"
          onClick={addSetRow}
          className="text-xs text-neutral-500 underline dark:text-neutral-400"
        >
          + Add set
        </button>
      </div>

      <div className="flex gap-2">
        <button
          type="submit"
          disabled={submitting}
          className="flex-1 rounded-lg bg-neutral-900 py-2 text-sm font-medium text-white disabled:opacity-50 dark:bg-neutral-100 dark:text-neutral-900"
        >
          {submitting ? "Saving…" : "Save workout"}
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

function WorkoutRow({ workout, onChanged }: { workout: Workout; onChanged: () => void }) {
  async function remove() {
    if (!confirm(`Delete this workout${workout.name ? ` (${workout.name})` : ""}?`)) return;
    await fetch(`/api/workouts/${workout.id}`, { method: "DELETE" });
    onChanged();
  }

  const exerciseGroups = groupSetsByExercise(workout.sets);

  return (
    <li className="rounded-xl border border-neutral-200 p-3 dark:border-neutral-800">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-sm font-medium text-neutral-900 dark:text-neutral-100">
            {workout.name || "Workout"}
          </p>
          <p className="text-xs text-neutral-400">{formatShortDate(workout.date)}</p>
        </div>
        {workout.caloriesBurned !== null && (
          <span className="shrink-0 text-xs text-orange-600 dark:text-orange-400">
            🔥 {workout.caloriesBurned} cal
          </span>
        )}
      </div>

      <div className="mt-2 space-y-1">
        {exerciseGroups.map(([exerciseName, sets]) => (
          <div key={exerciseName} className="text-xs text-neutral-600 dark:text-neutral-300">
            <span className="font-medium">{exerciseName}</span>{" "}
            <span className="text-neutral-400">
              {sets
                .map((s) => (s.weight !== null ? `${s.weight}${s.weightUnit}×${s.reps}` : `${s.reps} reps`))
                .join(", ")}
            </span>
          </div>
        ))}
      </div>

      <div className="mt-2 flex justify-end">
        <button onClick={remove} className="text-xs text-neutral-400 underline">
          Delete
        </button>
      </div>
    </li>
  );
}

function groupSetsByExercise(sets: Workout["sets"]) {
  const map = new Map<string, Workout["sets"]>();
  for (const set of sets) {
    if (!map.has(set.exerciseName)) map.set(set.exerciseName, []);
    map.get(set.exerciseName)!.push(set);
  }
  return Array.from(map.entries());
}
