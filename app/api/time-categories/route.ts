import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/api-auth";
import { createCategory, listCategories } from "@/lib/queries/timeTracking";

export async function GET(request: NextRequest) {
  const unauthorized = await requireAuth();
  if (unauthorized) return unauthorized;

  const includeArchived = request.nextUrl.searchParams.get("includeArchived") === "true";
  const categories = await listCategories({ includeArchived });
  return NextResponse.json({ categories });
}

export async function POST(request: NextRequest) {
  const unauthorized = await requireAuth();
  if (unauthorized) return unauthorized;

  const body = await request.json();
  const name = typeof body.name === "string" ? body.name.trim() : "";
  if (!name) {
    return NextResponse.json({ error: "Name is required" }, { status: 400 });
  }

  const category = await createCategory({ name });
  return NextResponse.json({ category }, { status: 201 });
}
