import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/api-auth";
import { deleteAchievement, updateAchievement } from "@/lib/queries/achievements";

type Context = { params: Promise<{ id: string }> };

export async function PATCH(request: NextRequest, { params }: Context) {
  const unauthorized = await requireAuth();
  if (unauthorized) return unauthorized;

  const { id } = await params;
  const body = await request.json();

  const update: Partial<{ title: string; description: string | null; dateAchieved: string }> = {};
  if (typeof body.title === "string") update.title = body.title.trim();
  if (body.description !== undefined) update.description = body.description;
  if (typeof body.dateAchieved === "string") update.dateAchieved = body.dateAchieved;

  const achievement = await updateAchievement(Number(id), update);
  if (!achievement) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ achievement });
}

export async function DELETE(_request: NextRequest, { params }: Context) {
  const unauthorized = await requireAuth();
  if (unauthorized) return unauthorized;

  const { id } = await params;
  await deleteAchievement(Number(id));
  return NextResponse.json({ ok: true });
}
