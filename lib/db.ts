import { createClient, type Client } from "@libsql/client";

declare global {
  var __libsqlClient: Client | undefined;
}

function createDbClient(): Client {
  const url = process.env.TURSO_DATABASE_URL;
  const authToken = process.env.TURSO_AUTH_TOKEN;

  if (!url) {
    throw new Error("TURSO_DATABASE_URL is not set");
  }

  return createClient({ url, authToken });
}

// Reuse the client across hot reloads in dev and across invocations in serverless.
export const db = globalThis.__libsqlClient ?? createDbClient();

if (process.env.NODE_ENV !== "production") {
  globalThis.__libsqlClient = db;
}
