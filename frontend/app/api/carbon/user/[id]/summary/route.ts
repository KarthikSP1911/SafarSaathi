import { desc, eq } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { carbonTrips } from "@/lib/db/schema";
import { round2 } from "@/lib/domain/geo";
import { route } from "@/lib/http";

export const GET = route<{ id: string }>(async (_request, { params }) => {
  const { id } = await params;
  const trips = await (await getDb())
    .select()
    .from(carbonTrips)
    .where(eq(carbonTrips.userId, id))
    .orderBy(desc(carbonTrips.createdAt), desc(carbonTrips.id));
  const total = trips.reduce((sum, trip) => sum + trip.totalEmission, 0);

  return Response.json({
    user_id: id,
    trip_count: trips.length,
    total_emissions: round2(total),
    average_emissions: trips.length ? round2(total / trips.length) : 0,
    ai_summary: trips[0]?.aiSummary ?? "No trips logged yet. Start your carbon tracking journey today!",
    trips: trips.map((t) => ({
      id: t.id,
      user_id: t.userId,
      mode: t.mode,
      distance_km: t.distanceKm,
      nights: t.nights,
      meals_per_day: t.mealsPerDay,
      days: t.days,
      activities: t.activities,
      shopping_usd: t.shoppingUsd,
      emissions_breakdown: {
        transport_emission: t.transportEmission,
        accommodation_emission: t.accommodationEmission,
        food_emission: t.foodEmission,
        activity_emission: t.activityEmission,
        shopping_emission: t.shoppingEmission,
        total_emission: t.totalEmission,
      },
      timestamp: t.createdAt.toISOString(),
    })),
  });
});
