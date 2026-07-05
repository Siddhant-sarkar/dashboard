import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/api-auth";
import { createFood, listFoods } from "@/lib/queries/foods";

export async function GET() {
  const unauthorized = await requireAuth();
  if (unauthorized) return unauthorized;

  const foods = await listFoods();
  return NextResponse.json({ foods });
}

export async function POST(request: NextRequest) {
  const unauthorized = await requireAuth();
  if (unauthorized) return unauthorized;

  const body = await request.json();
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const calories = typeof body.calories === "number" ? body.calories : NaN;

  if (!name || !Number.isFinite(calories)) {
    return NextResponse.json({ error: "name and calories are required" }, { status: 400 });
  }

  const food = await createFood({
    name,
    calories,
    servingSize: typeof body.servingSize === "string" ? body.servingSize : null,
    proteinG: typeof body.proteinG === "number" ? body.proteinG : null,
    carbsG: typeof body.carbsG === "number" ? body.carbsG : null,
    fatG: typeof body.fatG === "number" ? body.fatG : null,
  });

  return NextResponse.json({ food }, { status: 201 });
}
