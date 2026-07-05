import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/api-auth";
import { getWeeklyNote, upsertWeeklyNote } from "@/lib/queries/notes";
import { startOfWeek } from "@/lib/dates";

export async function GET(request: NextRequest) {
  const unauthorized = await requireAuth();
  if (unauthorized) return unauthorized;

  const week = request.nextUrl.searchParams.get("week") ?? startOfWeek();
  const note = await getWeeklyNote(week);
  return NextResponse.json({ note: note ?? { weekStart: week, content: "" } });
}

export async function PUT(request: NextRequest) {
  const unauthorized = await requireAuth();
  if (unauthorized) return unauthorized;

  const body = await request.json();
  const week = typeof body.week === "string" ? body.week : startOfWeek();
  const content = typeof body.content === "string" ? body.content : "";

  const note = await upsertWeeklyNote(week, content);
  return NextResponse.json({ note });
}
