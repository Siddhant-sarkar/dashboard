import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/api-auth";
import { deleteCategory, updateCategory } from "@/lib/queries/timeTracking";

type Context = { params: Promise<{ id: string }> };

export async function PATCH(request: NextRequest, { params }: Context) {
  const unauthorized = await requireAuth();
  if (unauthorized) return unauthorized;

  const { id } = await params;
  const body = await request.json();

  const update: Partial<{ name: string; archived: boolean }> = {};
  if (typeof body.name === "string") update.name = body.name.trim();
  if (typeof body.archived === "boolean") update.archived = body.archived;

  const category = await updateCategory(Number(id), update);
  if (!category) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ category });
}

export async function DELETE(_request: NextRequest, { params }: Context) {
  const unauthorized = await requireAuth();
  if (unauthorized) return unauthorized;

  const { id } = await params;
  await deleteCategory(Number(id));
  return NextResponse.json({ ok: true });
}
