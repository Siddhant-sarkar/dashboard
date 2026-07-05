import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/api-auth";
import { listEntriesForRange, startTimer } from "@/lib/queries/timeTracking";
import { todayISO } from "@/lib/dates";

export async function GET(request: NextRequest) {
  const unauthorized = await requireAuth();
  if (unauthorized) return unauthorized;

  const { searchParams } = request.nextUrl;
  const start = searchParams.get("start") ?? todayISO();
  const end = searchParams.get("end") ?? todayISO();

  const entries = await listEntriesForRange(start, end);
  return NextResponse.json({ entries });
}

export async function POST(request: NextRequest) {
  const unauthorized = await requireAuth();
  if (unauthorized) return unauthorized;

  const body = await request.json();
  const categoryId = typeof body.categoryId === "number" ? body.categoryId : NaN;
  if (!Number.isFinite(categoryId)) {
    return NextResponse.json({ error: "categoryId is required" }, { status: 400 });
  }

  const entry = await startTimer(categoryId);
  return NextResponse.json({ entry }, { status: 201 });
}
