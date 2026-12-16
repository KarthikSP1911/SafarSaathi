import { z } from "zod";
import { ApiError } from "@/lib/errors";
import { readQuery, route } from "@/lib/http";
import { staticMap } from "@/lib/providers/geoapify";

const query = z.object({
  lat: z.coerce.number().min(-90).max(90),
  lon: z.coerce.number().min(-180).max(180),
  m: z.string().regex(/^[\d.,;-]*$/).max(600).default(""),
});

/** Renders the map server-side so the Geoapify key never reaches the browser. */
export const GET = route(async (request) => {
  const { lat, lon, m } = readQuery(request, query);
  const params = new URLSearchParams({
    style: "osm-bright",
    width: "800",
    height: "500",
    center: `lonlat:${lon},${lat}`,
    zoom: "16",
    circle: `lon:${lon};lat:${lat};radius:500;color:#ff0000;width:2;fill:#ff000033`,
  });
  params.append("marker", `lonlat:${lon},${lat};color:#ff0000;size:medium`);
  for (const point of m.split(";").filter(Boolean)) {
    params.append("marker", `lonlat:${point};color:#24a0ed;size:small`);
  }

  const image = await staticMap(params);
  if (!image.ok) throw new ApiError("Map image is unavailable", 502);
  return new Response(image.body, {
    headers: { "Content-Type": image.headers.get("content-type") ?? "image/png", "Cache-Control": "public, max-age=300" },
  });
});
