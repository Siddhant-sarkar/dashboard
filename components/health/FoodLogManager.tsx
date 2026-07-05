"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Food, FoodLog, Meal } from "@/lib/types";
import { todayISO } from "@/lib/dates";

const MEAL_LABELS: Record<Meal, string> = {
  breakfast: "Breakfast",
  lunch: "Lunch",
  dinner: "Dinner",
  snack: "Snack",
};

export function FoodLogManager({
  date,
  logs,
  foods,
}: {
  date: string;
  logs: FoodLog[];
  foods: Food[];
}) {
  const router = useRouter();
  const totalCalories = logs.reduce((sum, l) => sum + l.calories, 0);

  function changeDate(newDate: string) {
    router.push(`/health/food?date=${newDate}`);
  }

  async function remove(id: number) {
    await fetch(`/api/food-logs/${id}`, { method: "DELETE" });
    router.refresh();
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <input
          type="date"
          value={date}
          max={todayISO()}
          onChange={(e) => changeDate(e.target.value)}
          className="rounded-lg border border-neutral-300 bg-transparent px-3 py-2 text-sm outline-none dark:border-neutral-700"
        />
        <span className="text-sm font-medium text-neutral-700 dark:text-neutral-300">
          {totalCalories} cal total
        </span>
      </div>

      <AddEntryForm date={date} foods={foods} onAdded={() => router.refresh()} />

      <ul className="space-y-2">
        {logs.map((log) => (
          <li
            key={log.id}
            className="flex items-center justify-between gap-2 rounded-xl border border-neutral-200 p-3 dark:border-neutral-800"
          >
            <div className="min-w-0">
              <p className="truncate text-sm text-neutral-900 dark:text-neutral-100">
                {log.name}
                {log.quantity !== 1 && (
                  <span className="text-neutral-400"> ×{log.quantity}</span>
                )}
              </p>
              {log.meal && (
                <p className="text-xs text-neutral-400">{MEAL_LABELS[log.meal]}</p>
              )}
            </div>
            <div className="flex shrink-0 items-center gap-3">
              <span className="text-sm text-neutral-500 dark:text-neutral-400">
                {log.calories} cal
              </span>
              <button onClick={() => remove(log.id)} className="text-xs text-neutral-400 underline">
                Delete
              </button>
            </div>
          </li>
        ))}
        {logs.length === 0 && (
          <p className="rounded-xl border border-dashed border-neutral-300 px-4 py-6 text-center text-sm text-neutral-500 dark:border-neutral-700 dark:text-neutral-400">
            Nothing logged for this day.
          </p>
        )}
      </ul>
    </div>
  );
}

function AddEntryForm({
  date,
  foods,
  onAdded,
}: {
  date: string;
  foods: Food[];
  onAdded: () => void;
}) {
  const [mode, setMode] = useState<"catalog" | "freeform">(foods.length > 0 ? "catalog" : "freeform");
  const [foodId, setFoodId] = useState<string>(foods[0] ? String(foods[0].id) : "");
  const [quantity, setQuantity] = useState("1");
  const [name, setName] = useState("");
  const [calories, setCalories] = useState("");
  const [meal, setMeal] = useState<Meal | "">("");
  const [submitting, setSubmitting] = useState(false);

  const selectedFood = foods.find((f) => String(f.id) === foodId);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);

    const body: Record<string, unknown> = {
      date,
      quantity: Number(quantity) || 1,
      meal: meal || null,
    };
    if (mode === "catalog" && selectedFood) {
      body.foodId = selectedFood.id;
    } else {
      body.name = name.trim();
      body.calories = Number(calories);
    }

    await fetch("/api/food-logs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    setSubmitting(false);
    setName("");
    setCalories("");
    setQuantity("1");
    onAdded();
  }

  const canSubmit =
    mode === "catalog" ? Boolean(selectedFood) : Boolean(name.trim() && Number(calories) > 0);

  return (
    <form
      onSubmit={submit}
      className="space-y-2 rounded-xl border border-neutral-200 p-3 dark:border-neutral-800"
    >
      <div className="flex gap-1 rounded-lg bg-neutral-100 p-1 text-sm dark:bg-neutral-800">
        <button
          type="button"
          onClick={() => setMode("catalog")}
          className={`flex-1 rounded-md py-1 ${mode === "catalog" ? "bg-white shadow-sm dark:bg-neutral-700" : "text-neutral-500"}`}
        >
          From catalog
        </button>
        <button
          type="button"
          onClick={() => setMode("freeform")}
          className={`flex-1 rounded-md py-1 ${mode === "freeform" ? "bg-white shadow-sm dark:bg-neutral-700" : "text-neutral-500"}`}
        >
          Freeform
        </button>
      </div>

      {mode === "catalog" ? (
        foods.length === 0 ? (
          <p className="text-xs text-neutral-400">
            No foods in your catalog yet — add one below, or log a freeform entry.
          </p>
        ) : (
          <select
            value={foodId}
            onChange={(e) => setFoodId(e.target.value)}
            className="w-full rounded-lg border border-neutral-300 bg-transparent px-3 py-2 text-sm outline-none dark:border-neutral-700"
          >
            {foods.map((f) => (
              <option key={f.id} value={f.id}>
                {f.name} ({f.calories} cal{f.servingSize ? ` / ${f.servingSize}` : ""})
              </option>
            ))}
          </select>
        )
      ) : (
        <div className="flex gap-2">
          <input
            placeholder="Food name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="min-w-0 flex-[2] rounded-lg border border-neutral-300 bg-transparent px-3 py-2 text-sm outline-none dark:border-neutral-700"
          />
          <input
            type="number"
            placeholder="Calories"
            value={calories}
            onChange={(e) => setCalories(e.target.value)}
            className="w-24 min-w-0 rounded-lg border border-neutral-300 bg-transparent px-3 py-2 text-sm outline-none dark:border-neutral-700"
          />
        </div>
      )}

      <div className="flex gap-2">
        <input
          type="number"
          min={0}
          step="0.5"
          placeholder="Servings"
          value={quantity}
          onChange={(e) => setQuantity(e.target.value)}
          className="w-24 rounded-lg border border-neutral-300 bg-transparent px-3 py-2 text-sm outline-none dark:border-neutral-700"
        />
        <select
          value={meal}
          onChange={(e) => setMeal(e.target.value as Meal | "")}
          className="flex-1 rounded-lg border border-neutral-300 bg-transparent px-3 py-2 text-sm outline-none dark:border-neutral-700"
        >
          <option value="">No meal</option>
          {(Object.keys(MEAL_LABELS) as Meal[]).map((m) => (
            <option key={m} value={m}>
              {MEAL_LABELS[m]}
            </option>
          ))}
        </select>
      </div>

      <button
        type="submit"
        disabled={submitting || !canSubmit}
        className="w-full rounded-lg bg-neutral-900 py-2 text-sm font-medium text-white disabled:opacity-50 dark:bg-neutral-100 dark:text-neutral-900"
      >
        {submitting ? "Adding…" : "Add to log"}
      </button>
    </form>
  );
}
