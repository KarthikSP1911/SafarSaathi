import { ApiError } from "../errors";
import { haversineKm, round2 } from "./geo";

export const EMISSION_FACTORS = { flight: 0.158, car: 0.12, train: 0.041 } as const;
export type Mode = keyof typeof EMISSION_FACTORS;

export const AIRPORTS: Record<string, [number, number]> = {
  JFK: [40.6413, -73.7781], LAX: [33.9416, -118.4085], LHR: [51.47, -0.4543],
  CDG: [49.0097, 2.5479], DEL: [28.5562, 77.1], BOM: [19.0896, 72.8656],
  SFO: [37.6213, -122.379], DXB: [25.2532, 55.3657], AMS: [52.3105, 4.7683],
  SIN: [1.3644, 103.9915],
};

export function flightDistanceKm(origin: string, destination: string): number | null {
  const from = AIRPORTS[origin.toUpperCase()];
  const to = AIRPORTS[destination.toUpperCase()];
  return from && to ? round2(haversineKm(from[0], from[1], to[0], to[1])) : null;
}

export interface Trip {
  userId: string;
  mode: Mode;
  distanceKm: number;
  nights: number;
  mealsPerDay: number;
  days: number;
  activities: number;
  shoppingUsd: number;
  originAirport?: string;
  destinationAirport?: string;
}

export function calculateEmissions(
  trip: Pick<Trip, "mode" | "distanceKm" | "nights" | "mealsPerDay" | "days" | "activities" | "shoppingUsd">,
) {
  const transport_emission = round2(EMISSION_FACTORS[trip.mode] * trip.distanceKm);
  const accommodation_emission = round2(trip.nights * 6.8);
  const food_emission = round2(trip.mealsPerDay * trip.days * 2);
  const activity_emission = round2(trip.activities * 2);
  const shopping_emission = round2(trip.shoppingUsd / 100);
  return {
    transport_emission,
    accommodation_emission,
    food_emission,
    activity_emission,
    shopping_emission,
    total_emission: round2(
      transport_emission + accommodation_emission + food_emission + activity_emission + shopping_emission,
    ),
    calculated_distance_km: trip.distanceKm,
  };
}

export type Emissions = ReturnType<typeof calculateEmissions>;

/** Applies the same rules as the Python `validate_trip_data`. */
export function validateTrip(input: Record<string, unknown>): Trip {
  const userId = String(input.user_id ?? "").trim();
  if (!userId) throw new ApiError("Missing user_id");

  const mode = String(input.mode ?? "").toLowerCase();
  if (!Object.hasOwn(EMISSION_FACTORS, mode)) throw new ApiError(`Invalid transport mode: ${mode}`);

  const number = (key: string, whole = false) => {
    const value = Number(input[key] || 0);
    if (!Number.isFinite(value) || value < 0) throw new ApiError(`Invalid value for ${key}`);
    return whole ? Math.trunc(value) : value;
  };

  const trip: Trip = {
    userId,
    mode: mode as Mode,
    distanceKm: number("distance"),
    nights: number("nights", true),
    mealsPerDay: number("meals_per_day", true),
    days: number("days", true),
    activities: number("activities", true),
    shoppingUsd: number("shopping_usd"),
    originAirport: input.origin_airport ? String(input.origin_airport) : undefined,
    destinationAirport: input.destination_airport ? String(input.destination_airport) : undefined,
  };

  if (trip.mode === "flight" && trip.originAirport && trip.destinationAirport) {
    const distance = flightDistanceKm(trip.originAirport, trip.destinationAirport);
    if (distance !== null) trip.distanceKm = distance;
    else if (trip.distanceKm === 0) {
      throw new ApiError(
        `Could not calculate distance for flight ${trip.originAirport}-${trip.destinationAirport} and no manual distance provided.`,
      );
    }
  }

  const hasOtherSource =
    trip.nights > 0 || (trip.mealsPerDay > 0 && trip.days > 0) || trip.activities > 0 || trip.shoppingUsd > 0;
  if (trip.distanceKm <= 0 && !hasOtherSource) {
    throw new ApiError("Distance must be greater than 0 for selected transport mode, or provide other emission sources.");
  }
  return trip;
}

export function fallbackSummary(emissions: Emissions): string {
  const total = emissions.total_emission;
  const [level, message] =
    total < 50
      ? ["low", "Great job keeping your carbon footprint minimal!"]
      : total < 150
        ? ["moderate", "Your carbon footprint is within a reasonable range."]
        : ["high", "Consider ways to reduce your carbon impact for future trips."];
  return `Your trip generated ${total} kg of CO2 emissions - that's a ${level} carbon footprint. ${message}

Here are some ways to offset or reduce your impact:
• Plant trees or support reforestation projects
• Choose eco-friendly accommodations for future trips
• Consider train or bus travel for shorter distances
• Pack light to reduce transportation fuel consumption`;
}

export function summaryPrompt(trip: Trip, e: Emissions): string {
  const flight =
    trip.mode === "flight" && trip.originAirport && trip.destinationAirport
      ? ` Flight from ${trip.originAirport} to ${trip.destinationAirport}.`
      : "";
  return `User's total carbon emission: ${e.total_emission} kg CO2 for a trip. Trip Mode: ${trip.mode}, Distance: ${trip.distanceKm} km.${flight}
Breakdown:
- Transport Emissions: ${e.transport_emission} kg CO2
- Accommodation Emissions: ${e.accommodation_emission} kg CO2
- Food Emissions: ${e.food_emission} kg CO2
- Activity Emissions: ${e.activity_emission} kg CO2
- Shopping Emissions: ${e.shopping_emission} kg CO2

Write a friendly, motivating summary of these emissions (about 50-100 words) and suggest 2-3 practical ways to compensate or reduce future impact, as a bulleted list.`;
}
