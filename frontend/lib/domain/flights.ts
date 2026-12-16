import { z } from "zod";
import { aviationStack } from "../providers/travel";
import { readQuery } from "../http";

const paging = {
  limit: z.coerce.number().int().min(1).max(100).default(10),
  offset: z.coerce.number().int().min(0).default(0),
};

export const airportPair = z.object({ ...paging, dep_iata: z.string().default(""), arr_iata: z.string().default("") });
export const airlineSearch = z.object({ ...paging, airline_name: z.string().default("") });

export async function aviationResponse(
  request: Request,
  resource: "flights" | "routes" | "airlines",
  schema: z.ZodType<Record<string, string | number>>,
) {
  return Response.json(await aviationStack(resource, readQuery(request, schema)));
}
