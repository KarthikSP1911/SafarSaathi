import { desc } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { route } from "@/lib/http";

export const dynamic = "force-dynamic";

export const GET = route(async () => {
  const rows = await (await getDb())
    .select({ username: users.username, points: users.points })
    .from(users)
    .orderBy(desc(users.points))
    .limit(50);
  return Response.json(rows);
});
