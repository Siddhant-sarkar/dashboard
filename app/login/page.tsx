"use client";

import { useActionState } from "react";
import { login } from "./actions";

export default function LoginPage() {
  const [state, formAction, pending] = useActionState(login, undefined);

  return (
    <div className="flex min-h-dvh items-center justify-center bg-neutral-50 px-4 dark:bg-neutral-950">
      <form
        action={formAction}
        className="w-full max-w-xs rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm dark:border-neutral-800 dark:bg-neutral-900"
      >
        <h1 className="mb-1 text-lg font-semibold text-neutral-900 dark:text-neutral-100">
          Dashboard
        </h1>
        <p className="mb-5 text-sm text-neutral-500 dark:text-neutral-400">
          Enter your password to continue.
        </p>

        <input
          type="password"
          name="password"
          placeholder="Password"
          autoFocus
          required
          className="mb-3 w-full rounded-lg border border-neutral-300 bg-transparent px-3 py-2.5 text-base text-neutral-900 outline-none focus:border-neutral-500 dark:border-neutral-700 dark:text-neutral-100"
        />

        {state?.error && (
          <p className="mb-3 text-sm text-red-600 dark:text-red-400">{state.error}</p>
        )}

        <button
          type="submit"
          disabled={pending}
          className="w-full rounded-lg bg-neutral-900 px-3 py-2.5 text-base font-medium text-white transition active:scale-[0.98] disabled:opacity-50 dark:bg-neutral-100 dark:text-neutral-900"
        >
          {pending ? "Checking…" : "Log in"}
        </button>
      </form>
    </div>
  );
}
