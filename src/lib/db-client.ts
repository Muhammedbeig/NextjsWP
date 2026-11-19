import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "../generated/prisma/client"; // relative: also imported by scripts run with tsx

// The one place that builds a database client, for the app (src/lib/db.ts) and for scripts (seed, importers).
// MySQL or MariaDB: locally a MariaDB server, on Hostinger the plan's MySQL at 127.0.0.1.

export type MariaDbConfig = { host: string; port: number; user: string; password: string; database: string; connectionLimit: number };

export function mariadbConfig(url: string, connectionLimit = Number(process.env.DB_CONNECTION_LIMIT) || 5): MariaDbConfig {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    throw new Error("DATABASE_URL is not a valid URL. Use mysql://USER:PASSWORD@HOST:3306/DATABASE (see .env.example)");
  }
  if (parsed.protocol !== "mysql:" && parsed.protocol !== "mariadb:") {
    throw new Error(`DATABASE_URL must start with mysql:// (got ${parsed.protocol}//). The app runs on MySQL/MariaDB (see .env.example)`);
  }
  const database = decodeURIComponent(parsed.pathname.replace(/^\//, ""));
  if (!parsed.hostname || !parsed.username || !database) {
    throw new Error("DATABASE_URL needs a user, a host and a database name: mysql://USER:PASSWORD@HOST:3306/DATABASE");
  }
  return {
    host: parsed.hostname,
    port: parsed.port ? Number(parsed.port) : 3306,
    user: decodeURIComponent(parsed.username),
    password: decodeURIComponent(parsed.password),
    database,
    connectionLimit: Math.min(50, Math.max(1, connectionLimit)),
  };
}

export function createPrismaClient(url = process.env.DATABASE_URL): PrismaClient {
  if (!url) throw new Error("DATABASE_URL is not set (see .env.example)");
  return new PrismaClient({ adapter: new PrismaMariaDb(mariadbConfig(url)) });
}
