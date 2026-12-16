import { z } from "zod";
import { getDb } from "@/lib/db";
import { safetyReports } from "@/lib/db/schema";
import { listReports, REPORT_TYPES, toReportView } from "@/lib/domain/safety";
import { addPoints } from "@/lib/domain/users";
import { readBody, route } from "@/lib/http";

export const dynamic = "force-dynamic";

export const GET = route(async () => Response.json(await listReports(await getDb())));

const body = z.object({
  type: z.enum(REPORT_TYPES),
  latitude: z.coerce.number().min(-90).max(90),
  longitude: z.coerce.number().min(-180).max(180),
  description: z.string().max(2000).default(""),
  username: z.string().trim().min(1).max(50),
});

export const POST = route(async (request) => {
  const values = await readBody(request, body);
  const db = await getDb();
  const [report] = await db.insert(safetyReports).values(values).returning();
  await addPoints(db, values.username, 5);
  return Response.json({ status: "ok", report: toReportView(report) }, { status: 201 });
});
