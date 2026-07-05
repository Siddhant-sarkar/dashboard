import "server-only";
import { db } from "@/lib/db";
import type { Achievement } from "@/lib/types";
import type { Row } from "@libsql/client";

function toAchievement(row: Row): Achievement {
  return {
    id: Number(row.id),
    title: String(row.title),
    description: row.description === null ? null : String(row.description),
    dateAchieved: String(row.date_achieved),
    createdAt: String(row.created_at),
  };
}

export async function listAchievements(opts: { limit?: number } = {}): Promise<Achievement[]> {
  const result = await db.execute(
    opts.limit
      ? { sql: "SELECT * FROM achievements ORDER BY date_achieved DESC, id DESC LIMIT ?", args: [opts.limit] }
      : "SELECT * FROM achievements ORDER BY date_achieved DESC, id DESC",
  );
  return result.rows.map(toAchievement);
}

export async function createAchievement(input: {
  title: string;
  description?: string | null;
  dateAchieved: string;
}): Promise<Achievement> {
  const result = await db.execute({
    sql: `INSERT INTO achievements (title, description, date_achieved)
          VALUES (?, ?, ?)
          RETURNING *`,
    args: [input.title, input.description ?? null, input.dateAchieved],
  });
  return toAchievement(result.rows[0]);
}

export async function updateAchievement(
  id: number,
  input: Partial<{ title: string; description: string | null; dateAchieved: string }>,
): Promise<Achievement | null> {
  const fields: string[] = [];
  const args: (string | number | null)[] = [];

  if (input.title !== undefined) {
    fields.push("title = ?");
    args.push(input.title);
  }
  if (input.description !== undefined) {
    fields.push("description = ?");
    args.push(input.description);
  }
  if (input.dateAchieved !== undefined) {
    fields.push("date_achieved = ?");
    args.push(input.dateAchieved);
  }

  if (fields.length === 0) {
    const result = await db.execute({ sql: "SELECT * FROM achievements WHERE id = ?", args: [id] });
    return result.rows[0] ? toAchievement(result.rows[0]) : null;
  }

  args.push(id);
  const result = await db.execute({
    sql: `UPDATE achievements SET ${fields.join(", ")} WHERE id = ? RETURNING *`,
    args,
  });
  return result.rows[0] ? toAchievement(result.rows[0]) : null;
}

export async function deleteAchievement(id: number): Promise<void> {
  await db.execute({ sql: "DELETE FROM achievements WHERE id = ?", args: [id] });
}
