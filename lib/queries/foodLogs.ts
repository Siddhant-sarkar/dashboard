import "server-only";
import { db } from "@/lib/db";
import type { FoodLog, Meal } from "@/lib/types";
import type { Row } from "@libsql/client";

function toFoodLog(row: Row): FoodLog {
  return {
    id: Number(row.id),
    foodId: row.food_id === null ? null : Number(row.food_id),
    name: String(row.name),
    quantity: Number(row.quantity),
    calories: Number(row.calories),
    meal: row.meal === null ? null : (row.meal as Meal),
    date: String(row.date),
    createdAt: String(row.created_at),
  };
}

export async function getFoodLogsForDate(date: string): Promise<FoodLog[]> {
  const result = await db.execute({
    sql: "SELECT * FROM food_logs WHERE date = ? ORDER BY id ASC",
    args: [date],
  });
  return result.rows.map(toFoodLog);
}

export async function getFoodLogsForRange(startDate: string, endDate: string): Promise<FoodLog[]> {
  const result = await db.execute({
    sql: "SELECT * FROM food_logs WHERE date >= ? AND date <= ? ORDER BY date DESC, id ASC",
    args: [startDate, endDate],
  });
  return result.rows.map(toFoodLog);
}

export async function createFoodLog(input: {
  foodId?: number | null;
  name: string;
  quantity: number;
  calories: number;
  meal?: Meal | null;
  date: string;
}): Promise<FoodLog> {
  const result = await db.execute({
    sql: `INSERT INTO food_logs (food_id, name, quantity, calories, meal, date)
          VALUES (?, ?, ?, ?, ?, ?)
          RETURNING *`,
    args: [
      input.foodId ?? null,
      input.name,
      input.quantity,
      input.calories,
      input.meal ?? null,
      input.date,
    ],
  });
  return toFoodLog(result.rows[0]);
}

export async function deleteFoodLog(id: number): Promise<void> {
  await db.execute({ sql: "DELETE FROM food_logs WHERE id = ?", args: [id] });
}

export async function getCalorieIntakeByDate(
  startDate: string,
  endDate: string,
): Promise<Record<string, number>> {
  const result = await db.execute({
    sql: `SELECT date, SUM(calories) AS total FROM food_logs
          WHERE date >= ? AND date <= ? GROUP BY date`,
    args: [startDate, endDate],
  });
  const totals: Record<string, number> = {};
  for (const row of result.rows) {
    totals[String(row.date)] = Number(row.total);
  }
  return totals;
}
