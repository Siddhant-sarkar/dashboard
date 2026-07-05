import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/api-auth";
import { setHabitLog, toggleHabitLog } from "@/lib/queries/habits";
import { todayISO } from "@/lib/dates";

type Context = { params: Promise<{ id: string }> };

export async function POST(request: NextRequest, { params }: Context) {
  const unauthorized = await requireAuth();
  if (unauthorized) return unauthorized;

  const { id } = await params;
  const habitId = Number(id);
  const body = await request.json().catch(() => ({}));
  const date = typeof body.date === "string" ? body.date : todayISO();

  let completed: boolean;
  if (typeof body.completed === "boolean") {
    completed = body.completed;
    await setHabitLog(habitId, date, completed);
  } else {
    completed = await toggleHabitLog(habitId, date);
  }

  return NextResponse.json({ date, completed });
}
