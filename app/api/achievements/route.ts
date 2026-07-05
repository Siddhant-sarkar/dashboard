import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/api-auth";
import { createAchievement, listAchievements } from "@/lib/queries/achievements";
import { todayISO } from "@/lib/dates";

export async function GET(request: NextRequest) {
  const unauthorized = await requireAuth();
  if (unauthorized) return unauthorized;

  const limitParam = request.nextUrl.searchParams.get("limit");
  const limit = limitParam ? Number(limitParam) : undefined;
  const achievements = await listAchievements({ limit });
  return NextResponse.json({ achievements });
}

export async function POST(request: NextRequest) {
  const unauthorized = await requireAuth();
  if (unauthorized) return unauthorized;

  const body = await request.json();
  const title = typeof body.title === "string" ? body.title.trim() : "";
  if (!title) {
    return NextResponse.json({ error: "Title is required" }, { status: 400 });
  }

  const achievement = await createAchievement({
    title,
    description: typeof body.description === "string" ? body.description : null,
    dateAchieved: typeof body.dateAchieved === "string" ? body.dateAchieved : todayISO(),
  });

  return NextResponse.json({ achievement }, { status: 201 });
}
