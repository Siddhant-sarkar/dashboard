"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { BodyMeasurement, WeightUnit } from "@/lib/types";
import { formatShortDate, todayISO } from "@/lib/dates";

export function BodyMeasurementManager({ measurements }: { measurements: BodyMeasurement[] }) {
  const router = useRouter();
  const latest = measurements[0];

  const [date, setDate] = useState(todayISO());
  const [weight, setWeight] = useState(latest?.date === todayISO() ? String(latest.weight ?? "") : "");
  const [weightUnit, setWeightUnit] = useState<WeightUnit>(latest?.weightUnit ?? "lb");
  const [bodyFatPct, setBodyFatPct] = useState(
    latest?.date === todayISO() ? String(latest.bodyFatPct ?? "") : "",
  );
  const [submitting, setSubmitting] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    await fetch("/api/body-measurements", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        date,
        weight: weight ? Number(weight) : null,
        weightUnit,
        bodyFatPct: bodyFatPct ? Number(bodyFatPct) : null,
      }),
    });
    setSubmitting(false);
    router.refresh();
  }

  async function remove(id: number) {
    await fetch(`/api/body-measurements/${id}`, { method: "DELETE" });
    router.refresh();
  }

  return (
    <div className="space-y-4">
      <form
        onSubmit={submit}
        className="space-y-2 rounded-xl border border-neutral-200 p-3 dark:border-neutral-800"
      >
        <input
          type="date"
          value={date}
          max={todayISO()}
          onChange={(e) => setDate(e.target.value)}
          className="w-full rounded-lg border border-neutral-300 bg-transparent px-3 py-2 text-sm outline-none dark:border-neutral-700"
        />
        <div className="flex gap-2">
          <input
            type="number"
            step="0.1"
            placeholder="Weight"
            value={weight}
            onChange={(e) => setWeight(e.target.value)}
            className="flex-1 rounded-lg border border-neutral-300 bg-transparent px-3 py-2 text-sm outline-none dark:border-neutral-700"
          />
          <select
            value={weightUnit}
            onChange={(e) => setWeightUnit(e.target.value as WeightUnit)}
            className="rounded-lg border border-neutral-300 bg-transparent px-2 py-2 text-sm outline-none dark:border-neutral-700"
          >
            <option value="lb">lb</option>
            <option value="kg">kg</option>
          </select>
          <input
            type="number"
            step="0.1"
            placeholder="Body fat %"
            value={bodyFatPct}
            onChange={(e) => setBodyFatPct(e.target.value)}
            className="flex-1 rounded-lg border border-neutral-300 bg-transparent px-3 py-2 text-sm outline-none dark:border-neutral-700"
          />
        </div>
        <button
          type="submit"
          disabled={submitting || (!weight && !bodyFatPct)}
          className="w-full rounded-lg bg-neutral-900 py-2 text-sm font-medium text-white disabled:opacity-50 dark:bg-neutral-100 dark:text-neutral-900"
        >
          {submitting ? "Saving…" : "Save"}
        </button>
      </form>

      <ul className="space-y-2">
        {measurements.map((m) => (
          <li
            key={m.id}
            className="flex items-center justify-between gap-2 rounded-xl border border-neutral-200 p-3 dark:border-neutral-800"
          >
            <span className="text-xs text-neutral-400">{formatShortDate(m.date)}</span>
            <div className="flex items-center gap-3 text-sm text-neutral-800 dark:text-neutral-200">
              {m.weight !== null && (
                <span>
                  {m.weight} {m.weightUnit}
                </span>
              )}
              {m.bodyFatPct !== null && <span>{m.bodyFatPct}% BF</span>}
              <button onClick={() => remove(m.id)} className="text-xs text-neutral-400 underline">
                Delete
              </button>
            </div>
          </li>
        ))}
        {measurements.length === 0 && (
          <p className="rounded-xl border border-dashed border-neutral-300 px-4 py-6 text-center text-sm text-neutral-500 dark:border-neutral-700 dark:text-neutral-400">
            No measurements logged yet.
          </p>
        )}
      </ul>
    </div>
  );
}
