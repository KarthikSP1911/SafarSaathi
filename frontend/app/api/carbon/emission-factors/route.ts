import { EMISSION_FACTORS } from "@/lib/domain/carbon";

export function GET() {
  return Response.json({
    emission_factors: EMISSION_FACTORS,
    units: "kg CO2 per km",
    other_factors: {
      accommodation: "6.8 kg CO2 per night",
      food: "2.0 kg CO2 per meal",
      activities: "2.0 kg CO2 per activity",
      shopping: "1.0 kg CO2 per $100 spent",
    },
  });
}
