import { z } from "zod";
import { ApiError } from "@/lib/errors";
import { readQuery, route } from "@/lib/http";
import { geocode } from "@/lib/providers/geoapify";

export const GET = route(async (request) => {
  const { address } = readQuery(request, z.object({ address: z.string().trim().min(1, "Address required") }));
  const props = (await geocode(address)).features?.[0]?.properties;
  if (!props) throw new ApiError("No results found for the address", 404);
  return Response.json({
    address: props.formatted,
    latitude: props.lat,
    longitude: props.lon,
    confidence: props.rank?.confidence ?? "N/A",
  });
});
