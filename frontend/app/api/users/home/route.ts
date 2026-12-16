import { z } from "zod";
import { getDb } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { readBody, route } from "@/lib/http";

const coordinate = (limit: number) =>
  z
    .union([z.number(), z.string().trim().min(1)], { error: "Missing or invalid coordinates" })
    .transform(Number)
    .pipe(z.number().min(-limit).max(limit));

const body = z.object({
  username: z.string().trim().min(1).max(50),
  home_lat: coordinate(90),
  home_lon: coordinate(180),
});

export const POST = route(async (request) => {
  const { username, home_lat: homeLat, home_lon: homeLon } = await readBody(request, body);
  await (await getDb())
    .insert(users)
    .values({ username, homeLat, homeLon })
    .onConflictDoUpdate({ target: users.username, set: { homeLat, homeLon } });
  return Response.json({ message: "Home location set successfully" });
});
