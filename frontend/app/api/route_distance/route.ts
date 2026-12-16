import { z } from "zod";
import { ApiError } from "@/lib/errors";
import { readQuery, route } from "@/lib/http";
import { routeDistance } from "@/lib/providers/radar";

const number = z.coerce.number();
const query = z.object({ origin_lat: number, origin_lon: number, dest_lat: number, dest_lon: number });

export const GET = route(async (request) => {
  const q = readQuery(request, query);
  const result = await routeDistance(q.origin_lat, q.origin_lon, q.dest_lat, q.dest_lon);
  if (!result) throw new ApiError("Route calculation failed", 404);
  return Response.json(result);
});
