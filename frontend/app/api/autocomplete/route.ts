import { fromFeature } from "@/lib/domain/places";
import { textSearch } from "@/lib/domain/search";
import { route } from "@/lib/http";
import { autocomplete, hasGeoapify } from "@/lib/providers/geoapify";

export const GET = route(async (request) => {
  const query = new URL(request.url).searchParams.get("query")?.trim();
  if (!query) return Response.json({ suggestions: [] });

  let suggestions = textSearch(query, 8).map(({ place, score }) => ({
    label: place.name,
    latitude: place.latitude,
    longitude: place.longitude,
    confidence: score,
    search_type: "text",
  }));
  if (!suggestions.length && hasGeoapify()) {
    suggestions = ((await autocomplete(query)).features ?? []).map((feature) => {
      const p = fromFeature(feature);
      return { label: p.name, latitude: p.lat, longitude: p.lon, confidence: p.confidence, search_type: p.searchType };
    });
  }
  return Response.json({ suggestions });
});
