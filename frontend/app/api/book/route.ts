import QRCode from "qrcode";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { bookings } from "@/lib/db/schema";
import { recordInteraction } from "@/lib/domain/interactions";
import { findExternal, fromSeed, isTouristAttraction } from "@/lib/domain/places";
import { ApiError } from "@/lib/errors";
import { readBody, route } from "@/lib/http";
import { hasGeoapify } from "@/lib/providers/geoapify";

const body = z.object({
  place: z.string().trim().min(1, "Missing place or user name").max(200),
  user_name: z.string().trim().min(1, "Missing place or user name").max(50),
  user_id: z.string().trim().max(50).optional(),
});

export const POST = route(async (request) => {
  const { place: query, user_name: userName, user_id: userId } = await readBody(request, body);
  const place = fromSeed(query) ?? (hasGeoapify() ? await findExternal(query) : undefined);
  if (!place) throw new ApiError("Place not found", 404);
  if (!(await isTouristAttraction(place))) throw new ApiError(`'${place.name}' isn't a tourist spot`);

  const db = await getDb();
  const ticketId = crypto.randomUUID().replaceAll("-", "");
  // Filed under the signed-in username when there is one, so it counts towards their journey.
  await db.insert(bookings).values({ id: ticketId, username: userId || userName, place: place.name });
  if (userId) await recordInteraction(db, userId, place.name, "book");

  const png = await QRCode.toBuffer(`Ticket ID: ${ticketId}, Place: ${place.name}, User: ${userName}`, {
    scale: 10,
    margin: 5,
  });
  return new Response(new Uint8Array(png), {
    headers: {
      "Content-Type": "image/png",
      "Content-Disposition": `attachment; filename="${ticketId}_qr.png"`,
    },
  });
});
