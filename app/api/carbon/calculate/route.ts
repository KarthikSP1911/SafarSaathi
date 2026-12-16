import { z } from "zod";
import { getDb } from "@/lib/db";
import { carbonTrips } from "@/lib/db/schema";
import { calculateEmissions, fallbackSummary, summaryPrompt, validateTrip } from "@/lib/domain/carbon";
import { readBody, route } from "@/lib/http";
import { chat, hasGroq } from "@/lib/providers/groq";

export const POST = route(async (request) => {
  const trip = validateTrip(await readBody(request, z.record(z.string(), z.unknown())));
  const emissions = calculateEmissions(trip);

  let aiSummary = "";
  if (hasGroq()) {
    aiSummary = await chat(summaryPrompt(trip, emissions)).catch((error) => {
      console.error(error);
      return "";
    });
  }
  aiSummary ||= fallbackSummary(emissions);

  const [saved] = await (await getDb())
    .insert(carbonTrips)
    .values({
      userId: trip.userId,
      mode: trip.mode,
      distanceKm: trip.distanceKm,
      nights: trip.nights,
      mealsPerDay: trip.mealsPerDay,
      days: trip.days,
      activities: trip.activities,
      shoppingUsd: trip.shoppingUsd,
      transportEmission: emissions.transport_emission,
      accommodationEmission: emissions.accommodation_emission,
      foodEmission: emissions.food_emission,
      activityEmission: emissions.activity_emission,
      shoppingEmission: emissions.shopping_emission,
      totalEmission: emissions.total_emission,
      aiSummary,
    })
    .returning({ id: carbonTrips.id });

  return Response.json({
    user_id: trip.userId,
    trip_id: saved.id,
    trip_emissions: emissions,
    ai_summary: aiSummary,
  });
});
