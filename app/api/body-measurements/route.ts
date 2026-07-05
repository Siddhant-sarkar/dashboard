import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/api-auth";
import { listBodyMeasurements, upsertBodyMeasurement } from "@/lib/queries/bodyMeasurements";
import { todayISO } from "@/lib/dates";
import type { WeightUnit } from "@/lib/types";

export async function GET(request: NextRequest) {
  const unauthorized = await requireAuth();
  if (unauthorized) return unauthorized;

  const limitParam = request.nextUrl.searchParams.get("limit");
  const measurements = await listBodyMeasurements({
    limit: limitParam ? Number(limitParam) : undefined,
  });
  return NextResponse.json({ measurements });
}

export async function PUT(request: NextRequest) {
  const unauthorized = await requireAuth();
  if (unauthorized) return unauthorized;

  const body = await request.json();
  const measurement = await upsertBodyMeasurement({
    date: typeof body.date === "string" ? body.date : todayISO(),
    weight: typeof body.weight === "number" ? body.weight : null,
    weightUnit: (body.weightUnit === "kg" ? "kg" : "lb") as WeightUnit,
    bodyFatPct: typeof body.bodyFatPct === "number" ? body.bodyFatPct : null,
    notes: typeof body.notes === "string" ? body.notes : null,
  });

  return NextResponse.json({ measurement });
}
