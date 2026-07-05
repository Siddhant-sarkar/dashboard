"use server";

import { redirect } from "next/navigation";
import { createSession } from "@/lib/session";

export type LoginState = { error?: string } | undefined;

export async function login(
  _prevState: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const password = formData.get("password");
  const appPassword = process.env.APP_PASSWORD;

  if (!appPassword) {
    return { error: "Server is misconfigured: APP_PASSWORD is not set." };
  }

  if (typeof password !== "string" || password !== appPassword) {
    return { error: "Incorrect password." };
  }

  await createSession();
  redirect("/");
}
