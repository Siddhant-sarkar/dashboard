import "server-only";
import { NextResponse } from "next/server";
import { verifySession } from "@/lib/session";

/** Defense-in-depth check for Route Handlers (proxy.ts already gates all pages/routes). */
export async function requireAuth(): Promise<NextResponse | null> {
  const authed = await verifySession();
  if (!authed) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return null;
}
