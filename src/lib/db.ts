import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";
const globalDb = globalThis as unknown as { trippathDb?: PrismaClient };
export class DatabaseUnavailableError extends Error {
  constructor() {
    super(
      "TripPath database unavailable. Set DATABASE_URL, start PostgreSQL, then run db:deploy and db:seed.",
    );
    this.name = "DatabaseUnavailableError";
  }
}
export function getDb() {
  if (!process.env.DATABASE_URL) throw new DatabaseUnavailableError();
  if (!globalDb.trippathDb)
    globalDb.trippathDb = new PrismaClient({
      adapter: new PrismaPg({
        connectionString: process.env.DATABASE_URL,
        connectionTimeoutMillis: 5000,
      }),
    });
  return globalDb.trippathDb;
}
