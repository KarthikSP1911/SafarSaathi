import { getDb } from "@/lib/db";
import { recordInteraction } from "@/lib/domain/interactions";
import * as places from "@/lib/domain/places";
import { textSearch } from "@/lib/domain/search";
import { ApiError } from "@/lib/errors";
import { route } from "@/lib/http";
import { optionalEnv } from "@/lib/env";
import { hasGeoapify } from "@/lib/providers/geoapify";
import { routeDistance } from "@/lib/providers/radar";

export const GET = route(async (request) => {
  const params = new URL(request.url).searchParams;
  const query = params.get("place")?.trim();
  if (!query) throw new ApiError("Place name required");

  const [match] = textSearch(query, 5);
  const place = match
    ? places.fromSeed(match.place.name, match.score)
    : hasGeoapify()
      ? await places.findExternal(query)
      : undefined;
  if (!place) return Response.json({
    error: hasGeoapify() ? "No results found" : "No results found. Only the built-in places can be searched until GEOAPIFY_API_KEY is set.",
  });
  if (!(await places.isTouristAttraction(place))) throw new ApiError(`'${place.name}' isn't a tourist spot`);

  const userId = params.get("user_id");
  if (userId) await recordInteraction(await getDb(), userId, place.name, "search");

  const originLat = Number(params.get("origin_lat") || NaN);
  const originLon = Number(params.get("origin_lon") || NaN);
  const wantsRoute = Number.isFinite(originLat) && Number.isFinite(originLon);

  const [density, recommendation, videos, routeInfo] = await Promise.all([
    places.crowdDensity(place.name),
    places.travelTip(place.name),
    places.virtualTourVideos(place.name),
    wantsRoute && optionalEnv("RADAR_PUBLISHABLE_KEY")
      ? routeDistance(originLat, originLon, place.lat, place.lon).catch(() => null)
      : null,
  ]);

  return Response.json({
    name: place.name,
    location: { latitude: place.lat, longitude: place.lon },
    map_url: places.mapEmbedUrl(place.lat, place.lon, place.name),
    crowd_density: density,
    dynamic_price: places.dynamicPrice(100, density),
    recommendation,
    is_tourist_attraction: true,
    vr_videos: videos,
    search_metadata: { confidence: place.confidence, search_type: place.searchType, optimized_search: place.seeded },
    ...(routeInfo ? { route_info: routeInfo } : {}),
  });
});
