import "server-only";
import type { PrismaClient } from "@/generated/prisma/client";
import { createPrismaClient } from "./db-client";

// One client per process; reused across dev hot reloads.
const globalForDb = globalThis as unknown as { db?: PrismaClient };

export const db = globalForDb.db ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") globalForDb.db = db;
