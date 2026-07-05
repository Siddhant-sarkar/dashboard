import "server-only";
import { db } from "@/lib/db";
import type { Food } from "@/lib/types";
import type { Row } from "@libsql/client";

function toFood(row: Row): Food {
  return {
    id: Number(row.id),
    name: String(row.name),
    calories: Number(row.calories),
    servingSize: row.serving_size === null ? null : String(row.serving_size),
    proteinG: row.protein_g === null ? null : Number(row.protein_g),
    carbsG: row.carbs_g === null ? null : Number(row.carbs_g),
    fatG: row.fat_g === null ? null : Number(row.fat_g),
    createdAt: String(row.created_at),
  };
}

export async function listFoods(): Promise<Food[]> {
  const result = await db.execute("SELECT * FROM foods ORDER BY name COLLATE NOCASE ASC");
  return result.rows.map(toFood);
}

export async function getFood(id: number): Promise<Food | null> {
  const result = await db.execute({ sql: "SELECT * FROM foods WHERE id = ?", args: [id] });
  return result.rows[0] ? toFood(result.rows[0]) : null;
}

export async function createFood(input: {
  name: string;
  calories: number;
  servingSize?: string | null;
  proteinG?: number | null;
  carbsG?: number | null;
  fatG?: number | null;
}): Promise<Food> {
  const result = await db.execute({
    sql: `INSERT INTO foods (name, calories, serving_size, protein_g, carbs_g, fat_g)
          VALUES (?, ?, ?, ?, ?, ?)
          RETURNING *`,
    args: [
      input.name,
      input.calories,
      input.servingSize ?? null,
      input.proteinG ?? null,
      input.carbsG ?? null,
      input.fatG ?? null,
    ],
  });
  return toFood(result.rows[0]);
}

export async function updateFood(
  id: number,
  input: Partial<{
    name: string;
    calories: number;
    servingSize: string | null;
    proteinG: number | null;
    carbsG: number | null;
    fatG: number | null;
  }>,
): Promise<Food | null> {
  const fields: string[] = [];
  const args: (string | number | null)[] = [];

  if (input.name !== undefined) {
    fields.push("name = ?");
    args.push(input.name);
  }
  if (input.calories !== undefined) {
    fields.push("calories = ?");
    args.push(input.calories);
  }
  if (input.servingSize !== undefined) {
    fields.push("serving_size = ?");
    args.push(input.servingSize);
  }
  if (input.proteinG !== undefined) {
    fields.push("protein_g = ?");
    args.push(input.proteinG);
  }
  if (input.carbsG !== undefined) {
    fields.push("carbs_g = ?");
    args.push(input.carbsG);
  }
  if (input.fatG !== undefined) {
    fields.push("fat_g = ?");
    args.push(input.fatG);
  }

  if (fields.length === 0) return getFood(id);

  args.push(id);
  const result = await db.execute({
    sql: `UPDATE foods SET ${fields.join(", ")} WHERE id = ? RETURNING *`,
    args,
  });
  return result.rows[0] ? toFood(result.rows[0]) : null;
}

export async function deleteFood(id: number): Promise<void> {
  await db.execute({ sql: "DELETE FROM foods WHERE id = ?", args: [id] });
}
