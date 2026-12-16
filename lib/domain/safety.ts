import { desc } from "drizzle-orm";
import type { Db } from "../db";
import { safetyReports } from "../db/schema";

/** `transportation` is offered by the report form; the Python list omitted it and rejected it. */
export const REPORT_TYPES = [
  "pickpocketing",
  "scam",
  "safe_locker",
  "harassment",
  "health",
  "tip",
  "transportation",
] as const;

export function toReportView(report: typeof safetyReports.$inferSelect) {
  const { createdAt, ...rest } = report;
  return { ...rest, timestamp: createdAt.toISOString() };
}

export async function listReports(db: Db, limit = 500) {
  const rows = await db.select().from(safetyReports).orderBy(desc(safetyReports.createdAt)).limit(limit);
  return rows.map(toReportView);
}
