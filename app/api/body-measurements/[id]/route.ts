import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/api-auth";
import { deleteBodyMeasurement } from "@/lib/queries/bodyMeasurements";

type Context = { params: Promise<{ id: string }> };

export async function DELETE(_request: NextRequest, { params }: Context) {
  const unauthorized = await requireAuth();
  if (unauthorized) return unauthorized;

  const { id } = await params;
  await deleteBodyMeasurement(Number(id));
  return NextResponse.json({ ok: true });
}
