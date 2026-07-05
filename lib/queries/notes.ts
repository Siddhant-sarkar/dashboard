import "server-only";
import { db } from "@/lib/db";
import type { WeeklyNote } from "@/lib/types";
import type { Row } from "@libsql/client";

function toNote(row: Row): WeeklyNote {
  return {
    id: Number(row.id),
    weekStart: String(row.week_start),
    content: String(row.content),
    updatedAt: String(row.updated_at),
  };
}

export async function getWeeklyNote(weekStart: string): Promise<WeeklyNote | null> {
  const result = await db.execute({
    sql: "SELECT * FROM weekly_notes WHERE week_start = ?",
    args: [weekStart],
  });
  return result.rows[0] ? toNote(result.rows[0]) : null;
}

export async function listWeeklyNotes(): Promise<WeeklyNote[]> {
  const result = await db.execute(
    "SELECT * FROM weekly_notes ORDER BY week_start DESC",
  );
  return result.rows.map(toNote);
}

export async function upsertWeeklyNote(
  weekStart: string,
  content: string,
): Promise<WeeklyNote> {
  const result = await db.execute({
    sql: `INSERT INTO weekly_notes (week_start, content)
          VALUES (?, ?)
          ON CONFLICT (week_start) DO UPDATE
            SET content = excluded.content,
                updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
          RETURNING *`,
    args: [weekStart, content],
  });
  return toNote(result.rows[0]);
}
