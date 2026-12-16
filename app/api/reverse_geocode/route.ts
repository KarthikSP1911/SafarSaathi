import { z } from "zod";
import { ApiError } from "@/lib/errors";
import { readQuery, route } from "@/lib/http";
import { reverseGeocode } from "@/lib/providers/geoapify";

const query = z.object({ lat: z.coerce.number().min(-90).max(90), lon: z.coerce.number().min(-180).max(180) });

export const GET = route(async (request) => {
  const { lat, lon } = readQuery(request, query);
  const props = (await reverseGeocode(lat, lon)).features?.[0]?.properties;
  if (!props) throw new ApiError("No results", 404);
  return Response.json({ address: props.formatted, place_label: props.name ?? props.formatted });
});
