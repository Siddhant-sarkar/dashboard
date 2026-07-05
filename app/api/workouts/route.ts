import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/api-auth";
import { createWorkout, getWorkoutsForRange, listWorkouts } from "@/lib/queries/workouts";
import { todayISO } from "@/lib/dates";
import type { WeightUnit } from "@/lib/types";

export async function GET(request: NextRequest) {
  const unauthorized = await requireAuth();
  if (unauthorized) return unauthorized;

  const { searchParams } = request.nextUrl;
  const start = searchParams.get("start");
  const end = searchParams.get("end");
  const limitParam = searchParams.get("limit");

  const workouts =
    start && end
      ? await getWorkoutsForRange(start, end)
      : await listWorkouts({ limit: limitParam ? Number(limitParam) : undefined });

  return NextResponse.json({ workouts });
}

export async function POST(request: NextRequest) {
  const unauthorized = await requireAuth();
  if (unauthorized) return unauthorized;

  const body = await request.json();

  type DraftSet = { exerciseName: string; weight: number | null; weightUnit: WeightUnit; reps: number };

  const rawSets: unknown[] = Array.isArray(body.sets) ? body.sets : [];
  const sets: DraftSet[] = [];
  for (const raw of rawSets) {
    if (typeof raw !== "object" || raw === null) continue;
    const s = raw as Record<string, unknown>;
    const exerciseName = typeof s.exerciseName === "string" ? s.exerciseName.trim() : "";
    const reps = typeof s.reps === "number" ? s.reps : 0;
    if (!exerciseName || reps <= 0) continue;
    sets.push({
      exerciseName,
      weight: typeof s.weight === "number" ? s.weight : null,
      weightUnit: s.weightUnit === "kg" ? "kg" : "lb",
      reps,
    });
  }

  if (sets.length === 0) {
    return NextResponse.json({ error: "At least one valid set is required" }, { status: 400 });
  }

  const workout = await createWorkout({
    date: typeof body.date === "string" ? body.date : todayISO(),
    name: typeof body.name === "string" ? body.name.trim() || null : null,
    caloriesBurned: typeof body.caloriesBurned === "number" ? body.caloriesBurned : null,
    notes: typeof body.notes === "string" ? body.notes : null,
    sets,
  });

  return NextResponse.json({ workout }, { status: 201 });
}
