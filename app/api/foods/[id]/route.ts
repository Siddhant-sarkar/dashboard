import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/api-auth";
import { deleteFood, updateFood } from "@/lib/queries/foods";

type Context = { params: Promise<{ id: string }> };

export async function PATCH(request: NextRequest, { params }: Context) {
  const unauthorized = await requireAuth();
  if (unauthorized) return unauthorized;

  const { id } = await params;
  const body = await request.json();

  const update: Partial<{
    name: string;
    calories: number;
    servingSize: string | null;
    proteinG: number | null;
    carbsG: number | null;
    fatG: number | null;
  }> = {};

  if (typeof body.name === "string") update.name = body.name.trim();
  if (typeof body.calories === "number") update.calories = body.calories;
  if (body.servingSize !== undefined) update.servingSize = body.servingSize;
  if (body.proteinG !== undefined) update.proteinG = body.proteinG;
  if (body.carbsG !== undefined) update.carbsG = body.carbsG;
  if (body.fatG !== undefined) update.fatG = body.fatG;

  const food = await updateFood(Number(id), update);
  if (!food) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ food });
}

export async function DELETE(_request: NextRequest, { params }: Context) {
  const unauthorized = await requireAuth();
  if (unauthorized) return unauthorized;

  const { id } = await params;
  await deleteFood(Number(id));
  return NextResponse.json({ ok: true });
}
