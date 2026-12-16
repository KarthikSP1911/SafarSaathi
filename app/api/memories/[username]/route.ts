import { asc, eq } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { memories } from "@/lib/db/schema";
import { route } from "@/lib/http";

export const GET = route<{ username: string }>(async (_request, { params }) => {
  const rows = await (await getDb())
    .select()
    .from(memories)
    .where(eq(memories.username, (await params).username))
    .orderBy(asc(memories.id));
  return Response.json(
    rows.map((m) => ({
      id: m.id,
      lat: m.lat,
      lon: m.lon,
      location_name: m.locationName,
      ipfs_cid: m.ipfsCid,
      points_earned: m.pointsEarned,
      distance_km: m.distanceKm,
    })),
  );
});
