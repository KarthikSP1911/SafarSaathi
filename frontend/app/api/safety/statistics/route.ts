import { count } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { safetyReports } from "@/lib/db/schema";
import { REPORT_TYPES } from "@/lib/domain/safety";
import { route } from "@/lib/http";

export const dynamic = "force-dynamic";

export const GET = route(async () => {
  const rows = await (await getDb())
    .select({ type: safetyReports.type, total: count() })
    .from(safetyReports)
    .groupBy(safetyReports.type);
  const totals = new Map(rows.map((row) => [row.type, row.total]));
  return Response.json(Object.fromEntries(REPORT_TYPES.map((type) => [type, totals.get(type) ?? 0])));
});
