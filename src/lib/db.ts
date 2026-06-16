import postgres from "postgres";

// Singleton — reuse the same connection pool across hot reloads in dev
declare global {
  // eslint-disable-next-line no-var
  var _pgClient: postgres.Sql | undefined;
}

function createClient(): postgres.Sql {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error(
      "DATABASE_URL is not set. Add it to .env.local — see README for instructions.",
    );
  }
  return postgres(url, {
    max: 10,
    idle_timeout: 20,
    connect_timeout: 10,
    ssl: "require",
  });
}

// In development, attach to global so the client survives Next.js hot reloads.
// In production, always create a fresh instance per process.
export const sql: postgres.Sql =
  process.env.NODE_ENV === "production"
    ? createClient()
    : (global._pgClient ??= createClient());

export default sql;
