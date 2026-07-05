import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/api-auth";
import { addWorkoutSet } from "@/lib/queries/workouts";
import type { WeightUnit } from "@/lib/types";

type Context = { params: Promise<{ id: string }> };

export async function POST(request: NextRequest, { params }: Context) {
  const unauthorized = await requireAuth();
  if (unauthorized) return unauthorized;

  const { id } = await params;
  const body = await request.json();

  const exerciseName = typeof body.exerciseName === "string" ? body.exerciseName.trim() : "";
  const reps = typeof body.reps === "number" ? body.reps : 0;

  if (!exerciseName || reps <= 0) {
    return NextResponse.json({ error: "exerciseName and reps are required" }, { status: 400 });
  }

  const workout = await addWorkoutSet(Number(id), {
    exerciseName,
    weight: typeof body.weight === "number" ? body.weight : null,
    weightUnit: (body.weightUnit === "kg" ? "kg" : "lb") as WeightUnit,
    reps,
  });

  if (!workout) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ workout }, { status: 201 });
}
