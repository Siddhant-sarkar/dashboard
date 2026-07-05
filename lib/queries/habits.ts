import "server-only";
import { db } from "@/lib/db";
import type { Habit, HabitFrequency, HabitLog } from "@/lib/types";
import type { Row } from "@libsql/client";

function toHabit(row: Row): Habit {
  return {
    id: Number(row.id),
    name: String(row.name),
    frequency: row.frequency as HabitFrequency,
    customDays: row.custom_days ? JSON.parse(String(row.custom_days)) : null,
    archived: Number(row.archived) === 1,
    sortOrder: Number(row.sort_order),
    createdAt: String(row.created_at),
  };
}

function toHabitLog(row: Row): HabitLog {
  return {
    id: Number(row.id),
    habitId: Number(row.habit_id),
    date: String(row.date),
    completed: Number(row.completed) === 1,
  };
}

export async function listHabits(opts: { includeArchived?: boolean } = {}): Promise<Habit[]> {
  const result = await db.execute(
    opts.includeArchived
      ? "SELECT * FROM habits ORDER BY sort_order ASC, id ASC"
      : "SELECT * FROM habits WHERE archived = 0 ORDER BY sort_order ASC, id ASC",
  );
  return result.rows.map(toHabit);
}

export async function getHabit(id: number): Promise<Habit | null> {
  const result = await db.execute({
    sql: "SELECT * FROM habits WHERE id = ?",
    args: [id],
  });
  return result.rows[0] ? toHabit(result.rows[0]) : null;
}

export async function createHabit(input: {
  name: string;
  frequency: HabitFrequency;
  customDays?: number[] | null;
}): Promise<Habit> {
  const result = await db.execute({
    sql: `INSERT INTO habits (name, frequency, custom_days, sort_order)
          VALUES (?, ?, ?, (SELECT COALESCE(MAX(sort_order), -1) + 1 FROM habits))
          RETURNING *`,
    args: [
      input.name,
      input.frequency,
      input.customDays ? JSON.stringify(input.customDays) : null,
    ],
  });
  return toHabit(result.rows[0]);
}

export async function updateHabit(
  id: number,
  input: Partial<{
    name: string;
    frequency: HabitFrequency;
    customDays: number[] | null;
    archived: boolean;
  }>,
): Promise<Habit | null> {
  const fields: string[] = [];
  const args: (string | number | null)[] = [];

  if (input.name !== undefined) {
    fields.push("name = ?");
    args.push(input.name);
  }
  if (input.frequency !== undefined) {
    fields.push("frequency = ?");
    args.push(input.frequency);
  }
  if (input.customDays !== undefined) {
    fields.push("custom_days = ?");
    args.push(input.customDays ? JSON.stringify(input.customDays) : null);
  }
  if (input.archived !== undefined) {
    fields.push("archived = ?");
    args.push(input.archived ? 1 : 0);
  }

  if (fields.length === 0) return getHabit(id);

  args.push(id);
  const result = await db.execute({
    sql: `UPDATE habits SET ${fields.join(", ")} WHERE id = ? RETURNING *`,
    args,
  });
  return result.rows[0] ? toHabit(result.rows[0]) : null;
}

export async function deleteHabit(id: number): Promise<void> {
  await db.execute({ sql: "DELETE FROM habits WHERE id = ?", args: [id] });
}

export async function getLogsForRange(
  startDate: string,
  endDate: string,
): Promise<HabitLog[]> {
  const result = await db.execute({
    sql: "SELECT * FROM habit_logs WHERE date >= ? AND date <= ?",
    args: [startDate, endDate],
  });
  return result.rows.map(toHabitLog);
}

export async function getLogsForHabit(habitId: number): Promise<HabitLog[]> {
  const result = await db.execute({
    sql: "SELECT * FROM habit_logs WHERE habit_id = ? ORDER BY date ASC",
    args: [habitId],
  });
  return result.rows.map(toHabitLog);
}

export async function setHabitLog(
  habitId: number,
  date: string,
  completed: boolean,
): Promise<void> {
  if (completed) {
    await db.execute({
      sql: `INSERT INTO habit_logs (habit_id, date, completed) VALUES (?, ?, 1)
            ON CONFLICT (habit_id, date) DO UPDATE SET completed = 1`,
      args: [habitId, date],
    });
  } else {
    await db.execute({
      sql: "DELETE FROM habit_logs WHERE habit_id = ? AND date = ?",
      args: [habitId, date],
    });
  }
}

export async function toggleHabitLog(habitId: number, date: string): Promise<boolean> {
  const existing = await db.execute({
    sql: "SELECT completed FROM habit_logs WHERE habit_id = ? AND date = ?",
    args: [habitId, date],
  });
  const isCompleted = existing.rows.length > 0;
  await setHabitLog(habitId, date, !isCompleted);
  return !isCompleted;
}
