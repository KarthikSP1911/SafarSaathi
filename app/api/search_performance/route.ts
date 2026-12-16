import { count, desc } from "drizzle-orm";
import { PLACES } from "@/lib/data/places";
import { getDb } from "@/lib/db";
import { placeInteractions } from "@/lib/db/schema";
import { route } from "@/lib/http";

export const dynamic = "force-dynamic";

export const GET = route(async () => {
  const db = await getDb();
  const popular = await db
    .select({ name: placeInteractions.placeName, total: count() })
    .from(placeInteractions)
    .groupBy(placeInteractions.placeName)
    .orderBy(desc(count()))
    .limit(10);
  const users = await db.selectDistinct({ id: placeInteractions.userId }).from(placeInteractions);
  return Response.json({
    status: "success",
    optimization_enabled: true,
    performance_stats: {
      total_places: PLACES.length,
      recommendation_users: users.length,
      popular_searches: popular.map((p) => [p.name, p.total]),
    },
  });
});
