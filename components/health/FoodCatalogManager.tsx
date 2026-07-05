"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Food } from "@/lib/types";

export function FoodCatalogManager({ foods }: { foods: Food[] }) {
  const router = useRouter();
  const [adding, setAdding] = useState(false);

  return (
    <div className="space-y-3">
      {adding ? (
        <AddFoodForm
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
          + New food
        </button>
      )}

      <ul className="space-y-2">
        {foods.map((food) => (
          <FoodRow key={food.id} food={food} onChanged={() => router.refresh()} />
        ))}
        {foods.length === 0 && (
          <p className="rounded-xl border border-dashed border-neutral-300 px-4 py-6 text-center text-sm text-neutral-500 dark:border-neutral-700 dark:text-neutral-400">
            No foods in your catalog yet.
          </p>
        )}
      </ul>
    </div>
  );
}

function AddFoodForm({ onDone, onCancel }: { onDone: () => void; onCancel: () => void }) {
  const [name, setName] = useState("");
  const [calories, setCalories] = useState("");
  const [servingSize, setServingSize] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !calories) return;
    setSubmitting(true);
    await fetch("/api/foods", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: name.trim(),
        calories: Number(calories),
        servingSize: servingSize.trim() || null,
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
        placeholder="Food name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        className="w-full rounded-lg border border-neutral-300 bg-transparent px-3 py-2 text-sm outline-none dark:border-neutral-700"
      />
      <div className="flex gap-2">
        <input
          type="number"
          placeholder="Calories per serving"
          value={calories}
          onChange={(e) => setCalories(e.target.value)}
          className="flex-1 rounded-lg border border-neutral-300 bg-transparent px-3 py-2 text-sm outline-none dark:border-neutral-700"
        />
        <input
          placeholder="Serving size (optional)"
          value={servingSize}
          onChange={(e) => setServingSize(e.target.value)}
          className="flex-1 rounded-lg border border-neutral-300 bg-transparent px-3 py-2 text-sm outline-none dark:border-neutral-700"
        />
      </div>
      <div className="flex gap-2">
        <button
          type="submit"
          disabled={submitting || !name.trim() || !calories}
          className="flex-1 rounded-lg bg-neutral-900 py-2 text-sm font-medium text-white disabled:opacity-50 dark:bg-neutral-100 dark:text-neutral-900"
        >
          {submitting ? "Adding…" : "Add food"}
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

function FoodRow({ food, onChanged }: { food: Food; onChanged: () => void }) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(food.name);
  const [calories, setCalories] = useState(String(food.calories));
  const [servingSize, setServingSize] = useState(food.servingSize ?? "");

  async function saveEdit() {
    await fetch(`/api/foods/${food.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: name.trim(),
        calories: Number(calories),
        servingSize: servingSize.trim() || null,
      }),
    });
    setEditing(false);
    onChanged();
  }

  async function remove() {
    if (!confirm(`Delete "${food.name}" from your catalog?`)) return;
    await fetch(`/api/foods/${food.id}`, { method: "DELETE" });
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
          <div className="flex gap-2">
            <input
              type="number"
              value={calories}
              onChange={(e) => setCalories(e.target.value)}
              className="flex-1 rounded-lg border border-neutral-300 bg-transparent px-3 py-2 text-sm outline-none dark:border-neutral-700"
            />
            <input
              value={servingSize}
              onChange={(e) => setServingSize(e.target.value)}
              className="flex-1 rounded-lg border border-neutral-300 bg-transparent px-3 py-2 text-sm outline-none dark:border-neutral-700"
            />
          </div>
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
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-neutral-900 dark:text-neutral-100">
              {food.name}
            </p>
            <p className="text-xs text-neutral-400">
              {food.calories} cal{food.servingSize ? ` / ${food.servingSize}` : ""}
            </p>
          </div>
          <div className="flex shrink-0 gap-3 text-xs text-neutral-400">
            <button onClick={() => setEditing(true)} className="underline">
              Edit
            </button>
            <button onClick={remove} className="underline">
              Delete
            </button>
          </div>
        </div>
      )}
    </li>
  );
}
