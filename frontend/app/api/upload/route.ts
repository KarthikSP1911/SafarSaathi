import { z } from "zod";
import { getDb } from "@/lib/db";
import { memories } from "@/lib/db/schema";
import { photoReward } from "@/lib/domain/points";
import { addPoints, findUser } from "@/lib/domain/users";
import { ApiError } from "@/lib/errors";
import { route } from "@/lib/http";
import { uploadPrivateFile } from "@/lib/providers/pinata";

const MAX_BYTES = 4 * 1024 * 1024; // serverless request bodies are capped around 4.5 MB

const fields = z.object({
  username: z.string().trim().min(1, "Username required").max(50),
  lat: z.coerce.number().min(-90).max(90).optional(),
  lon: z.coerce.number().min(-180).max(180).optional(),
});

export const POST = route(async (request) => {
  const form = await request.formData().catch(() => {
    throw new ApiError("Expected a form upload");
  });
  const image = form.get("image");
  if (!(image instanceof File) || !image.type.startsWith("image/")) throw new ApiError("No image uploaded");
  if (image.size > MAX_BYTES) throw new ApiError("Image is larger than 4 MB", 413);

  const { username, lat, lon } = fields.parse({
    username: form.get("username"),
    lat: form.get("lat") ?? undefined,
    lon: form.get("lon") ?? undefined,
  });

  const db = await getDb();
  const user = await findUser(db, username);
  const photo = lat !== undefined && lon !== undefined ? { lat, lon } : null;
  const home = user?.homeLat != null && user.homeLon != null ? { lat: user.homeLat, lon: user.homeLon } : null;
  const reward = photoReward(photo, home);

  const cid = await uploadPrivateFile(image, `${crypto.randomUUID()}.jpg`);
  await db.insert(memories).values({
    username,
    lat: photo?.lat,
    lon: photo?.lon,
    locationName: reward.locationName,
    ipfsCid: cid,
    pointsEarned: reward.points,
    distanceKm: reward.distanceKm,
  });
  await addPoints(db, username, reward.points);

  return Response.json({
    message: "Image uploaded successfully",
    ipfs_cid: cid,
    points_earned: reward.points,
    location_name: reward.locationName,
    distance_km: reward.distanceKm,
  });
});
