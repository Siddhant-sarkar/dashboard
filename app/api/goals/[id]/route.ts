import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/api-auth";
import { deleteGoal, updateGoal } from "@/lib/queries/goals";
import type { GoalStatus } from "@/lib/types";

type Context = { params: Promise<{ id: string }> };

export async function PATCH(request: NextRequest, { params }: Context) {
  const unauthorized = await requireAuth();
  if (unauthorized) return unauthorized;

  const { id } = await params;
  const body = await request.json();

  const update: Partial<{
    title: string;
    description: string | null;
    targetDate: string | null;
    status: GoalStatus;
    progress: number | null;
  }> = {};

  if (typeof body.title === "string") update.title = body.title.trim();
  if (body.description !== undefined) update.description = body.description;
  if (body.targetDate !== undefined) update.targetDate = body.targetDate;
  if (typeof body.status === "string") update.status = body.status;
  if (body.progress !== undefined) update.progress = body.progress;

  const goal = await updateGoal(Number(id), update);
  if (!goal) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ goal });
}

export async function DELETE(_request: NextRequest, { params }: Context) {
  const unauthorized = await requireAuth();
  if (unauthorized) return unauthorized;

  const { id } = await params;
  await deleteGoal(Number(id));
  return NextResponse.json({ ok: true });
}
