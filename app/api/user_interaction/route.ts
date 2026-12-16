import { z } from "zod";
import { getDb } from "@/lib/db";
import { recordInteraction } from "@/lib/domain/interactions";
import { readBody, route } from "@/lib/http";

const body = z.object({
  user_id: z.string().trim().min(1).max(50),
  place_name: z.string().trim().min(1).max(200),
  interaction_type: z.enum(["view", "like", "book", "search", "click"]).default("view"),
});

export const POST = route(async (request) => {
  const { user_id: userId, place_name: placeName, interaction_type: type } = await readBody(request, body);
  await recordInteraction(await getDb(), userId, placeName, type);
  return Response.json({ status: "success", message: "Interaction recorded for recommendation learning" });
});
