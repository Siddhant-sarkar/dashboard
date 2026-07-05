import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/api-auth";
import { createGoal, listGoals } from "@/lib/queries/goals";
import type { GoalStatus } from "@/lib/types";

export async function GET() {
  const unauthorized = await requireAuth();
  if (unauthorized) return unauthorized;

  const goals = await listGoals();
  return NextResponse.json({ goals });
}

export async function POST(request: NextRequest) {
  const unauthorized = await requireAuth();
  if (unauthorized) return unauthorized;

  const body = await request.json();
  const title = typeof body.title === "string" ? body.title.trim() : "";
  if (!title) {
    return NextResponse.json({ error: "Title is required" }, { status: 400 });
  }

  const status: GoalStatus | undefined = ["not_started", "in_progress", "done"].includes(
    body.status,
  )
    ? body.status
    : undefined;

  const goal = await createGoal({
    title,
    description: typeof body.description === "string" ? body.description : null,
    targetDate: typeof body.targetDate === "string" ? body.targetDate : null,
    status,
    progress: typeof body.progress === "number" ? body.progress : null,
  });

  return NextResponse.json({ goal }, { status: 201 });
}
