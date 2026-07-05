import "server-only";
import { db } from "@/lib/db";
import type { Workout, WorkoutSet, WeightUnit } from "@/lib/types";
import type { Row } from "@libsql/client";

function toWorkoutSet(row: Row): WorkoutSet {
  return {
    id: Number(row.id),
    workoutId: Number(row.workout_id),
    exerciseName: String(row.exercise_name),
    setOrder: Number(row.set_order),
    weight: row.weight === null ? null : Number(row.weight),
    weightUnit: row.weight_unit as WeightUnit,
    reps: Number(row.reps),
  };
}

function toWorkout(row: Row): Omit<Workout, "sets"> {
  return {
    id: Number(row.id),
    date: String(row.date),
    name: row.name === null ? null : String(row.name),
    caloriesBurned: row.calories_burned === null ? null : Number(row.calories_burned),
    notes: row.notes === null ? null : String(row.notes),
    createdAt: String(row.created_at),
  };
}

async function attachSets(workouts: Omit<Workout, "sets">[]): Promise<Workout[]> {
  if (workouts.length === 0) return [];
  const ids = workouts.map((w) => w.id);
  const placeholders = ids.map(() => "?").join(", ");
  const result = await db.execute({
    sql: `SELECT * FROM workout_sets WHERE workout_id IN (${placeholders}) ORDER BY workout_id, set_order ASC`,
    args: ids,
  });
  const setsByWorkout = new Map<number, WorkoutSet[]>();
  for (const row of result.rows) {
    const set = toWorkoutSet(row);
    if (!setsByWorkout.has(set.workoutId)) setsByWorkout.set(set.workoutId, []);
    setsByWorkout.get(set.workoutId)!.push(set);
  }
  return workouts.map((w) => ({ ...w, sets: setsByWorkout.get(w.id) ?? [] }));
}

export async function listWorkouts(opts: { limit?: number } = {}): Promise<Workout[]> {
  const result = await db.execute(
    opts.limit
      ? { sql: "SELECT * FROM workouts ORDER BY date DESC, id DESC LIMIT ?", args: [opts.limit] }
      : "SELECT * FROM workouts ORDER BY date DESC, id DESC",
  );
  return attachSets(result.rows.map(toWorkout));
}

export async function getWorkoutsForRange(startDate: string, endDate: string): Promise<Workout[]> {
  const result = await db.execute({
    sql: "SELECT * FROM workouts WHERE date >= ? AND date <= ? ORDER BY date DESC, id DESC",
    args: [startDate, endDate],
  });
  return attachSets(result.rows.map(toWorkout));
}

export async function getWorkout(id: number): Promise<Workout | null> {
  const result = await db.execute({ sql: "SELECT * FROM workouts WHERE id = ?", args: [id] });
  if (!result.rows[0]) return null;
  const [withSets] = await attachSets([toWorkout(result.rows[0])]);
  return withSets;
}

export async function createWorkout(input: {
  date: string;
  name?: string | null;
  caloriesBurned?: number | null;
  notes?: string | null;
  sets: { exerciseName: string; weight?: number | null; weightUnit?: WeightUnit; reps: number }[];
}): Promise<Workout> {
  const result = await db.execute({
    sql: `INSERT INTO workouts (date, name, calories_burned, notes) VALUES (?, ?, ?, ?) RETURNING *`,
    args: [input.date, input.name ?? null, input.caloriesBurned ?? null, input.notes ?? null],
  });
  const workout = toWorkout(result.rows[0]);

  for (let i = 0; i < input.sets.length; i++) {
    const set = input.sets[i];
    await db.execute({
      sql: `INSERT INTO workout_sets (workout_id, exercise_name, set_order, weight, weight_unit, reps)
            VALUES (?, ?, ?, ?, ?, ?)`,
      args: [workout.id, set.exerciseName, i, set.weight ?? null, set.weightUnit ?? "lb", set.reps],
    });
  }

  return (await getWorkout(workout.id))!;
}

export async function updateWorkout(
  id: number,
  input: Partial<{ date: string; name: string | null; caloriesBurned: number | null; notes: string | null }>,
): Promise<Workout | null> {
  const fields: string[] = [];
  const args: (string | number | null)[] = [];

  if (input.date !== undefined) {
    fields.push("date = ?");
    args.push(input.date);
  }
  if (input.name !== undefined) {
    fields.push("name = ?");
    args.push(input.name);
  }
  if (input.caloriesBurned !== undefined) {
    fields.push("calories_burned = ?");
    args.push(input.caloriesBurned);
  }
  if (input.notes !== undefined) {
    fields.push("notes = ?");
    args.push(input.notes);
  }

  if (fields.length === 0) return getWorkout(id);

  args.push(id);
  await db.execute({ sql: `UPDATE workouts SET ${fields.join(", ")} WHERE id = ?`, args });
  return getWorkout(id);
}

export async function deleteWorkout(id: number): Promise<void> {
  await db.execute({ sql: "DELETE FROM workouts WHERE id = ?", args: [id] });
}

export async function addWorkoutSet(
  workoutId: number,
  set: { exerciseName: string; weight?: number | null; weightUnit?: WeightUnit; reps: number },
): Promise<Workout | null> {
  const countResult = await db.execute({
    sql: "SELECT COALESCE(MAX(set_order), -1) + 1 AS next_order FROM workout_sets WHERE workout_id = ?",
    args: [workoutId],
  });
  const nextOrder = Number(countResult.rows[0].next_order);

  await db.execute({
    sql: `INSERT INTO workout_sets (workout_id, exercise_name, set_order, weight, weight_unit, reps)
          VALUES (?, ?, ?, ?, ?, ?)`,
    args: [workoutId, set.exerciseName, nextOrder, set.weight ?? null, set.weightUnit ?? "lb", set.reps],
  });

  return getWorkout(workoutId);
}

export async function deleteWorkoutSet(workoutId: number, setId: number): Promise<void> {
  await db.execute({
    sql: "DELETE FROM workout_sets WHERE id = ? AND workout_id = ?",
    args: [setId, workoutId],
  });
}
