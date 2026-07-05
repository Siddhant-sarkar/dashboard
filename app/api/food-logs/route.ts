import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/api-auth";
import { createFoodLog, getFoodLogsForDate, getFoodLogsForRange } from "@/lib/queries/foodLogs";
import { getFood } from "@/lib/queries/foods";
import { todayISO } from "@/lib/dates";
import type { Meal } from "@/lib/types";

const MEALS: Meal[] = ["breakfast", "lunch", "dinner", "snack"];

export async function GET(request: NextRequest) {
  const unauthorized = await requireAuth();
  if (unauthorized) return unauthorized;

  const { searchParams } = request.nextUrl;
  const date = searchParams.get("date");
  const start = searchParams.get("start");
  const end = searchParams.get("end");

  const logs = start && end
    ? await getFoodLogsForRange(start, end)
    : await getFoodLogsForDate(date ?? todayISO());

  return NextResponse.json({ logs });
}

export async function POST(request: NextRequest) {
  const unauthorized = await requireAuth();
  if (unauthorized) return unauthorized;

  const body = await request.json();
  const quantity = typeof body.quantity === "number" && body.quantity > 0 ? body.quantity : 1;
  const meal: Meal | null = MEALS.includes(body.meal) ? body.meal : null;
  const date = typeof body.date === "string" ? body.date : todayISO();

  let name: string;
  let calories: number;
  let foodId: number | null = null;

  if (typeof body.foodId === "number") {
    const food = await getFood(body.foodId);
    if (!food) return NextResponse.json({ error: "Food not found" }, { status: 404 });
    foodId = food.id;
    name = food.name;
    calories = Math.round(food.calories * quantity);
  } else {
    name = typeof body.name === "string" ? body.name.trim() : "";
    calories = typeof body.calories === "number" ? body.calories : NaN;
    if (!name || !Number.isFinite(calories)) {
      return NextResponse.json(
        { error: "Provide foodId, or a name and calories for a freeform entry" },
        { status: 400 },
      );
    }
  }

  const log = await createFoodLog({ foodId, name, quantity, calories, meal, date });
  return NextResponse.json({ log }, { status: 201 });
}
