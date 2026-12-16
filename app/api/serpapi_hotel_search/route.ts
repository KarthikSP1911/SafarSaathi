import { z } from "zod";
import { readQuery, route } from "@/lib/http";
import { searchHotels } from "@/lib/providers/travel";

const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "expected YYYY-MM-DD");
const query = z.object({
  query: z.string().min(1),
  check_in_date: date,
  check_out_date: date,
  adults: z.coerce.number().int().min(1).default(2),
  currency: z.string().default("USD"),
});

export const GET = route(async (request) => {
  const { query: q, ...rest } = readQuery(request, query);
  return Response.json({ data: await searchHotels({ q, ...rest }) });
});
