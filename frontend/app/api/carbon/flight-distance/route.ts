import { z } from "zod";
import { flightDistanceKm } from "@/lib/domain/carbon";
import { ApiError } from "@/lib/errors";
import { readQuery, route } from "@/lib/http";

const query = z.object({ origin: z.string().min(3), destination: z.string().min(3) });

export const GET = route(async (request) => {
  const { origin, destination } = readQuery(request, query);
  const distance = flightDistanceKm(origin, destination);
  if (distance === null) {
    throw new ApiError(`Could not calculate distance between ${origin} and ${destination}`, 404);
  }
  return Response.json({
    origin: origin.toUpperCase(),
    destination: destination.toUpperCase(),
    distance_km: distance,
    note: "Distance calculated using great circle formula",
  });
});
