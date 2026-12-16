import { z } from "zod";
import { crowdEstimate } from "@/lib/domain/crowd";
import { optionalEnv } from "@/lib/env";
import { ApiError } from "@/lib/errors";
import { readQuery, route } from "@/lib/http";
import { hasGeoapify, places, type GeoFeature } from "@/lib/providers/geoapify";
import { incidents, type Incident } from "@/lib/providers/mapquest";

const RADIUS = 500;
const query = z.object({ lat: z.coerce.number().min(-90).max(90), lon: z.coerce.number().min(-180).max(180) });

export const GET = route(async (request) => {
  const { lat, lon } = readQuery(request, query);
  if (!optionalEnv("MAPQUEST_API_KEY") && !hasGeoapify()) {
    throw new ApiError("Crowd levels need MAPQUEST_API_KEY or GEOAPIFY_API_KEY on the server", 503);
  }
  const failed = (error: unknown) => {
    console.error(error);
    return [];
  };

  // Each source is optional; the estimate uses whatever is configured.
  const [traffic, nearby] = await Promise.all([
    optionalEnv("MAPQUEST_API_KEY") ? incidents(lat, lon).catch(failed) : ([] as Incident[]),
    hasGeoapify()
      ? places(lat, lon, "catering,entertainment,tourism,sport,building", 50)
          .then((result) => result.features ?? [])
          .catch(failed)
      : ([] as GeoFeature[]),
  ]);

  // The app's audience is in India; serverless hosts run in UTC.
  const hour = Number(
    new Intl.DateTimeFormat("en-GB", { hour: "2-digit", hourCycle: "h23", timeZone: "Asia/Kolkata" }).format(new Date()),
  );

  let mapUrl = "";
  if (hasGeoapify()) {
    const markers = nearby
      .slice(0, 10)
      .flatMap((f) => (f.geometry?.coordinates ? [f.geometry.coordinates.join(",")] : []));
    mapUrl = `/api/static_map?${new URLSearchParams({ lat: String(lat), lon: String(lon), m: markers.join(";") })}`;
  }

  return Response.json({
    ...crowdEstimate(traffic, nearby.map((f) => f.properties.categories ?? []), hour),
    map_url: mapUrl,
    radius: RADIUS,
    timestamp: new Date().toISOString(),
    top_incidents: [...traffic]
      .sort((a, b) => (b.severity ?? 0) - (a.severity ?? 0))
      .slice(0, 3)
      .map((i) => ({
        description: i.shortDesc ?? "Unknown incident",
        severity: i.severity ?? 0,
        type: i.type ?? 0,
        time: i.startTime ?? "",
        fullDesc: i.fullDesc ?? "",
        impacting: i.impacting ?? false,
      })),
  });
});
