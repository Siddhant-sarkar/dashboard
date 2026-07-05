import { config } from "dotenv";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { createClient } from "@libsql/client";

// Next.js convention: .env.local holds the real values and isn't committed.
config({ path: join(__dirname, "..", ".env.local") });

async function main() {
  const url = process.env.TURSO_DATABASE_URL;
  const authToken = process.env.TURSO_AUTH_TOKEN;

  if (!url) {
    throw new Error(
      "TURSO_DATABASE_URL is not set. Copy .env.local.example to .env.local and fill it in.",
    );
  }

  const client = createClient({ url, authToken });
  const schema = readFileSync(join(__dirname, "..", "db", "schema.sql"), "utf-8");

  // Split on semicolons at end of statements so we can run them one at a time.
  const statements = schema
    .split(";")
    .map((s) => s.trim())
    .filter(Boolean);

  for (const statement of statements) {
    await client.execute(statement);
  }

  console.log(`Initialized ${statements.length} schema statements against ${url}`);
  client.close();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
