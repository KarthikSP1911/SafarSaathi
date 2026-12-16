import { asc } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { groups } from "@/lib/db/schema";
import { toGroupView } from "@/lib/domain/groups";
import { readBody, route } from "@/lib/http";

export const dynamic = "force-dynamic";

export const GET = route(async () => {
  const db = await getDb();
  const rows = await db.select().from(groups).orderBy(asc(groups.createdAt));
  return Response.json({ status: "success", data: await Promise.all(rows.map((g) => toGroupView(db, g))) });
});

const body = z.object({
  name: z.string().trim().min(1).max(100),
  total_budget: z.coerce.number().positive(),
  leader_id: z.string().trim().min(1).max(50).default("default_leader_id"),
});

export const POST = route(async (request) => {
  const input = await readBody(request, body);
  const db = await getDb();
  const [group] = await db
    .insert(groups)
    .values({ id: crypto.randomUUID(), name: input.name, totalBudget: input.total_budget, leaderId: input.leader_id })
    .returning();
  return Response.json(
    { status: "success", message: "Group created successfully", data: await toGroupView(db, group) },
    { status: 201 },
  );
});
