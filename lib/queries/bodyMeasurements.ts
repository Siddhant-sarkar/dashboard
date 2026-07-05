import "server-only";
import { db } from "@/lib/db";
import type { BodyMeasurement, WeightUnit } from "@/lib/types";
import type { Row } from "@libsql/client";

function toMeasurement(row: Row): BodyMeasurement {
  return {
    id: Number(row.id),
    date: String(row.date),
    weight: row.weight === null ? null : Number(row.weight),
    weightUnit: row.weight_unit as WeightUnit,
    bodyFatPct: row.body_fat_pct === null ? null : Number(row.body_fat_pct),
    notes: row.notes === null ? null : String(row.notes),
    updatedAt: String(row.updated_at),
  };
}

export async function listBodyMeasurements(opts: { limit?: number } = {}): Promise<BodyMeasurement[]> {
  const result = await db.execute(
    opts.limit
      ? { sql: "SELECT * FROM body_measurements ORDER BY date DESC LIMIT ?", args: [opts.limit] }
      : "SELECT * FROM body_measurements ORDER BY date DESC",
  );
  return result.rows.map(toMeasurement);
}

export async function getLatestBodyMeasurement(): Promise<BodyMeasurement | null> {
  const result = await db.execute(
    "SELECT * FROM body_measurements ORDER BY date DESC LIMIT 1",
  );
  return result.rows[0] ? toMeasurement(result.rows[0]) : null;
}

export async function upsertBodyMeasurement(input: {
  date: string;
  weight?: number | null;
  weightUnit?: WeightUnit;
  bodyFatPct?: number | null;
  notes?: string | null;
}): Promise<BodyMeasurement> {
  const result = await db.execute({
    sql: `INSERT INTO body_measurements (date, weight, weight_unit, body_fat_pct, notes)
          VALUES (?, ?, ?, ?, ?)
          ON CONFLICT (date) DO UPDATE
            SET weight = excluded.weight,
                weight_unit = excluded.weight_unit,
                body_fat_pct = excluded.body_fat_pct,
                notes = excluded.notes,
                updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
          RETURNING *`,
    args: [
      input.date,
      input.weight ?? null,
      input.weightUnit ?? "lb",
      input.bodyFatPct ?? null,
      input.notes ?? null,
    ],
  });
  return toMeasurement(result.rows[0]);
}

export async function deleteBodyMeasurement(id: number): Promise<void> {
  await db.execute({ sql: "DELETE FROM body_measurements WHERE id = ?", args: [id] });
}
