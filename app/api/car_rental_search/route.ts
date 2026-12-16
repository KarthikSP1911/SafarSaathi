import { z } from "zod";
import { readQuery, route } from "@/lib/http";

const query = z.object({ pickup_location: z.string().min(1), currency_code: z.string().default("USD") });

/** Sample data only: there is no car rental provider behind this. */
export const GET = route(async (request) => {
  const { currency_code: currency } = readQuery(request, query);
  return Response.json({
    data: [
      { provider: "Hertz", vehicle: "Sedan", price: { total: "50.00", currency } },
      { provider: "Avis", vehicle: "SUV", price: { total: "70.00", currency } },
    ],
    note: "This is simulated data, not a live car rental search.",
  });
});
