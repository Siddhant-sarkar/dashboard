import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/api-auth";
import { deleteHabit, updateHabit } from "@/lib/queries/habits";
import type { HabitFrequency } from "@/lib/types";

type Context = { params: Promise<{ id: string }> };

export async function PATCH(request: NextRequest, { params }: Context) {
  const unauthorized = await requireAuth();
  if (unauthorized) return unauthorized;

  const { id } = await params;
  const body = await request.json();

  const update: Partial<{
    name: string;
    frequency: HabitFrequency;
    customDays: number[] | null;
    archived: boolean;
  }> = {};

  if (typeof body.name === "string") update.name = body.name.trim();
  if (typeof body.frequency === "string") update.frequency = body.frequency;
  if (body.customDays !== undefined) update.customDays = body.customDays;
  if (typeof body.archived === "boolean") update.archived = body.archived;

  const habit = await updateHabit(Number(id), update);
  if (!habit) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ habit });
}

export async function DELETE(_request: NextRequest, { params }: Context) {
  const unauthorized = await requireAuth();
  if (unauthorized) return unauthorized;

  const { id } = await params;
  await deleteHabit(Number(id));
  return NextResponse.json({ ok: true });
}
