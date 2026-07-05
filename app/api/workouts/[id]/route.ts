import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/api-auth";
import { deleteWorkout, updateWorkout } from "@/lib/queries/workouts";

type Context = { params: Promise<{ id: string }> };

export async function PATCH(request: NextRequest, { params }: Context) {
  const unauthorized = await requireAuth();
  if (unauthorized) return unauthorized;

  const { id } = await params;
  const body = await request.json();

  const update: Partial<{
    date: string;
    name: string | null;
    caloriesBurned: number | null;
    notes: string | null;
  }> = {};

  if (typeof body.date === "string") update.date = body.date;
  if (body.name !== undefined) update.name = body.name;
  if (body.caloriesBurned !== undefined) update.caloriesBurned = body.caloriesBurned;
  if (body.notes !== undefined) update.notes = body.notes;

  const workout = await updateWorkout(Number(id), update);
  if (!workout) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ workout });
}

export async function DELETE(_request: NextRequest, { params }: Context) {
  const unauthorized = await requireAuth();
  if (unauthorized) return unauthorized;

  const { id } = await params;
  await deleteWorkout(Number(id));
  return NextResponse.json({ ok: true });
}
