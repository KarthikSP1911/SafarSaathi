import { z } from "zod";
import { nearbySearch } from "@/lib/domain/search";
import { readQuery, route } from "@/lib/http";
import { hasGeoapify, places } from "@/lib/providers/geoapify";

const query = z.object({
  lat: z.coerce.number().min(-90).max(90),
  lon: z.coerce.number().min(-180).max(180),
  radius: z.coerce.number().positive().max(500).default(25),
  limit: z.coerce.number().int().positive().max(20).default(15),
});

export const GET = route(async (request) => {
  const { lat, lon, radius, limit } = readQuery(request, query);
  const nearby = nearbySearch(lat, lon, radius, limit);
  if (nearby.length) {
    return Response.json({
      search_type: "optimized_spatial",
      places: nearby.map(({ place, distanceKm, score }) => ({
        name: place.name,
        categories: [place.category],
        location: { latitude: place.latitude, longitude: place.longitude },
        distance_km: distanceKm,
        rating: place.rating,
        relevance_score: score,
      })),
    });
  }
  if (!hasGeoapify()) return Response.json({ places: [] });

  const result = await places(lat, lon, "tourism.attraction,entertainment.museum,leisure.park,tourism.sights", 5);
  return Response.json({
    places: (result.features ?? []).map(({ properties: p }) => ({
      name: p.name ?? p.formatted,
      categories: p.categories ?? [],
      location: { latitude: p.lat, longitude: p.lon },
      search_type: "external_api",
    })),
  });
});
