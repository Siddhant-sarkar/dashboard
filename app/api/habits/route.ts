import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/api-auth";
import { createHabit, listHabits } from "@/lib/queries/habits";
import type { HabitFrequency } from "@/lib/types";

export async function GET(request: NextRequest) {
  const unauthorized = await requireAuth();
  if (unauthorized) return unauthorized;

  const includeArchived = request.nextUrl.searchParams.get("includeArchived") === "true";
  const habits = await listHabits({ includeArchived });
  return NextResponse.json({ habits });
}

export async function POST(request: NextRequest) {
  const unauthorized = await requireAuth();
  if (unauthorized) return unauthorized;

  const body = await request.json();
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const frequency: HabitFrequency = ["daily", "weekly", "custom"].includes(body.frequency)
    ? body.frequency
    : "daily";
  const customDays = Array.isArray(body.customDays) ? body.customDays : null;

  if (!name) {
    return NextResponse.json({ error: "Name is required" }, { status: 400 });
  }

  const habit = await createHabit({ name, frequency, customDays });
  return NextResponse.json({ habit }, { status: 201 });
}
