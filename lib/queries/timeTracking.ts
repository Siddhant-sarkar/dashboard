import "server-only";
import { db } from "@/lib/db";
import type { TimeCategory, TimeEntry } from "@/lib/types";
import type { Row } from "@libsql/client";

function toCategory(row: Row): TimeCategory {
  return {
    id: Number(row.id),
    name: String(row.name),
    archived: Number(row.archived) === 1,
    sortOrder: Number(row.sort_order),
    createdAt: String(row.created_at),
  };
}

function toEntry(row: Row): TimeEntry {
  return {
    id: Number(row.id),
    categoryId: Number(row.category_id),
    startTime: String(row.start_time),
    endTime: row.end_time === null ? null : String(row.end_time),
    durationSeconds: row.duration_seconds === null ? null : Number(row.duration_seconds),
    createdAt: String(row.created_at),
  };
}

export async function listCategories(opts: { includeArchived?: boolean } = {}): Promise<TimeCategory[]> {
  const result = await db.execute(
    opts.includeArchived
      ? "SELECT * FROM time_categories ORDER BY sort_order ASC, id ASC"
      : "SELECT * FROM time_categories WHERE archived = 0 ORDER BY sort_order ASC, id ASC",
  );
  return result.rows.map(toCategory);
}

export async function createCategory(input: { name: string }): Promise<TimeCategory> {
  const result = await db.execute({
    sql: `INSERT INTO time_categories (name, sort_order)
          VALUES (?, (SELECT COALESCE(MAX(sort_order), -1) + 1 FROM time_categories))
          RETURNING *`,
    args: [input.name],
  });
  return toCategory(result.rows[0]);
}

export async function updateCategory(
  id: number,
  input: Partial<{ name: string; archived: boolean }>,
): Promise<TimeCategory | null> {
  const fields: string[] = [];
  const args: (string | number)[] = [];

  if (input.name !== undefined) {
    fields.push("name = ?");
    args.push(input.name);
  }
  if (input.archived !== undefined) {
    fields.push("archived = ?");
    args.push(input.archived ? 1 : 0);
  }

  if (fields.length === 0) {
    const result = await db.execute({ sql: "SELECT * FROM time_categories WHERE id = ?", args: [id] });
    return result.rows[0] ? toCategory(result.rows[0]) : null;
  }

  args.push(id);
  const result = await db.execute({
    sql: `UPDATE time_categories SET ${fields.join(", ")} WHERE id = ? RETURNING *`,
    args,
  });
  return result.rows[0] ? toCategory(result.rows[0]) : null;
}

export async function deleteCategory(id: number): Promise<void> {
  await db.execute({ sql: "DELETE FROM time_categories WHERE id = ?", args: [id] });
}

export async function getRunningEntry(): Promise<TimeEntry | null> {
  const result = await db.execute("SELECT * FROM time_entries WHERE end_time IS NULL LIMIT 1");
  return result.rows[0] ? toEntry(result.rows[0]) : null;
}

async function stopEntryAt(entryId: number, endTime: string): Promise<void> {
  const existing = await db.execute({
    sql: "SELECT * FROM time_entries WHERE id = ?",
    args: [entryId],
  });
  if (!existing.rows[0]) return;
  const entry = toEntry(existing.rows[0]);
  if (entry.endTime !== null) return; // already stopped

  const durationSeconds = Math.max(
    0,
    Math.round((new Date(endTime).getTime() - new Date(entry.startTime).getTime()) / 1000),
  );

  await db.execute({
    sql: "UPDATE time_entries SET end_time = ?, duration_seconds = ? WHERE id = ?",
    args: [endTime, durationSeconds, entryId],
  });
}

/** Starts a new timer for `categoryId`, auto-stopping whichever timer is currently running. */
export async function startTimer(categoryId: number): Promise<TimeEntry> {
  const now = new Date().toISOString();

  const running = await getRunningEntry();
  if (running) {
    await stopEntryAt(running.id, now);
  }

  const result = await db.execute({
    sql: "INSERT INTO time_entries (category_id, start_time) VALUES (?, ?) RETURNING *",
    args: [categoryId, now],
  });
  return toEntry(result.rows[0]);
}

export async function stopTimer(entryId: number): Promise<TimeEntry | null> {
  await stopEntryAt(entryId, new Date().toISOString());
  const result = await db.execute({ sql: "SELECT * FROM time_entries WHERE id = ?", args: [entryId] });
  return result.rows[0] ? toEntry(result.rows[0]) : null;
}

export async function deleteEntry(id: number): Promise<void> {
  await db.execute({ sql: "DELETE FROM time_entries WHERE id = ?", args: [id] });
}

export async function listEntriesForRange(startDate: string, endDate: string): Promise<TimeEntry[]> {
  const result = await db.execute({
    sql: `SELECT * FROM time_entries
          WHERE date(start_time) >= date(?) AND date(start_time) <= date(?)
          ORDER BY start_time DESC`,
    args: [startDate, endDate],
  });
  return result.rows.map(toEntry);
}

/** Total completed seconds per category within the date range (running entries aren't counted until stopped). */
export async function getTotalsByCategory(
  startDate: string,
  endDate: string,
): Promise<Record<number, number>> {
  const result = await db.execute({
    sql: `SELECT category_id, SUM(duration_seconds) AS total FROM time_entries
          WHERE duration_seconds IS NOT NULL
            AND date(start_time) >= date(?) AND date(start_time) <= date(?)
          GROUP BY category_id`,
    args: [startDate, endDate],
  });
  const totals: Record<number, number> = {};
  for (const row of result.rows) {
    totals[Number(row.category_id)] = Number(row.total);
  }
  return totals;
}
