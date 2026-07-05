import "server-only";
import { db } from "@/lib/db";
import type { Goal, GoalStatus } from "@/lib/types";
import type { Row } from "@libsql/client";

function toGoal(row: Row): Goal {
  return {
    id: Number(row.id),
    title: String(row.title),
    description: row.description === null ? null : String(row.description),
    targetDate: row.target_date === null ? null : String(row.target_date),
    status: row.status as GoalStatus,
    progress: row.progress === null ? null : Number(row.progress),
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

export async function listGoals(): Promise<Goal[]> {
  const result = await db.execute(
    `SELECT * FROM goals
     ORDER BY
       CASE status WHEN 'in_progress' THEN 0 WHEN 'not_started' THEN 1 ELSE 2 END,
       (target_date IS NULL), target_date ASC, id DESC`,
  );
  return result.rows.map(toGoal);
}

export async function getGoal(id: number): Promise<Goal | null> {
  const result = await db.execute({
    sql: "SELECT * FROM goals WHERE id = ?",
    args: [id],
  });
  return result.rows[0] ? toGoal(result.rows[0]) : null;
}

export async function createGoal(input: {
  title: string;
  description?: string | null;
  targetDate?: string | null;
  status?: GoalStatus;
  progress?: number | null;
}): Promise<Goal> {
  const result = await db.execute({
    sql: `INSERT INTO goals (title, description, target_date, status, progress)
          VALUES (?, ?, ?, ?, ?)
          RETURNING *`,
    args: [
      input.title,
      input.description ?? null,
      input.targetDate ?? null,
      input.status ?? "not_started",
      input.progress ?? null,
    ],
  });
  return toGoal(result.rows[0]);
}

export async function updateGoal(
  id: number,
  input: Partial<{
    title: string;
    description: string | null;
    targetDate: string | null;
    status: GoalStatus;
    progress: number | null;
  }>,
): Promise<Goal | null> {
  const fields: string[] = ["updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')"];
  const args: (string | number | null)[] = [];

  if (input.title !== undefined) {
    fields.push("title = ?");
    args.push(input.title);
  }
  if (input.description !== undefined) {
    fields.push("description = ?");
    args.push(input.description);
  }
  if (input.targetDate !== undefined) {
    fields.push("target_date = ?");
    args.push(input.targetDate);
  }
  if (input.status !== undefined) {
    fields.push("status = ?");
    args.push(input.status);
    if (input.status === "done" && input.progress === undefined) {
      fields.push("progress = 100");
    }
  }
  if (input.progress !== undefined) {
    fields.push("progress = ?");
    args.push(input.progress);
  }

  args.push(id);
  const result = await db.execute({
    sql: `UPDATE goals SET ${fields.join(", ")} WHERE id = ? RETURNING *`,
    args,
  });
  return result.rows[0] ? toGoal(result.rows[0]) : null;
}

export async function deleteGoal(id: number): Promise<void> {
  await db.execute({ sql: "DELETE FROM goals WHERE id = ?", args: [id] });
}
