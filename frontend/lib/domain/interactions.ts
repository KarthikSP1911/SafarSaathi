import { desc } from "drizzle-orm";
import { PLACES } from "../data/places";
import type { Db } from "../db";
import { placeInteractions } from "../db/schema";
import type { Interaction } from "./search";

const RATINGS: Record<string, number> = { book: 2, like: 1.8, view: 1.5, search: 1, click: 1 };

/** Only seeded places take part in recommendations, as in the Python engine. */
export async function recordInteraction(db: Db, userId: string, placeName: string, type: string) {
  const place = PLACES.find((p) => p.name.toLowerCase() === placeName.toLowerCase());
  if (!place) return;
  await db
    .insert(placeInteractions)
    .values({ userId, placeName: place.name, interactionType: type, rating: RATINGS[type] ?? 1 });
}

export async function loadInteractions(db: Db): Promise<Interaction[]> {
  return db
    .select({
      userId: placeInteractions.userId,
      placeName: placeInteractions.placeName,
      rating: placeInteractions.rating,
    })
    .from(placeInteractions)
    .orderBy(desc(placeInteractions.id))
    .limit(5000);
}
