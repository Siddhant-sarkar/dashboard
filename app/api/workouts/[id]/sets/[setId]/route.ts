import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/api-auth";
import { deleteWorkoutSet, getWorkout } from "@/lib/queries/workouts";

type Context = { params: Promise<{ id: string; setId: string }> };

export async function DELETE(_request: NextRequest, { params }: Context) {
  const unauthorized = await requireAuth();
  if (unauthorized) return unauthorized;

  const { id, setId } = await params;
  await deleteWorkoutSet(Number(id), Number(setId));
  const workout = await getWorkout(Number(id));
  return NextResponse.json({ workout });
}
