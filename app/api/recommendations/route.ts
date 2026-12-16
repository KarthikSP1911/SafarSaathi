import { z } from "zod";
import { getDb } from "@/lib/db";
import { loadInteractions } from "@/lib/domain/interactions";
import { recommend } from "@/lib/domain/search";
import { readQuery, route } from "@/lib/http";

const query = z.object({
  user_id: z.string().trim().min(1, "User ID required for personalized recommendations"),
  limit: z.coerce.number().int().positive().max(20).default(10),
});

export const GET = route(async (request) => {
  const { user_id: userId, limit } = readQuery(request, query);
  const matches = recommend(userId, await loadInteractions(await getDb()), limit);
  return Response.json({
    user_id: userId,
    personalized: true,
    algorithm: "hybrid_recommendation",
    recommendations: matches.map(({ place, score }) => ({
      name: place.name,
      latitude: place.latitude,
      longitude: place.longitude,
      category: place.category,
      rating: place.rating,
      popularity_score: place.popularity_score,
      relevance_score: score,
      recommendation_type: "recommendation",
    })),
  });
});
