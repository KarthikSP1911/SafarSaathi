import { PLACES, type Place } from "../data/places";
import { haversineKm } from "./geo";

export interface Match {
  place: Place;
  score: number;
  distanceKm?: number;
}

export interface Interaction {
  userId: string;
  placeName: string;
  rating: number;
}

const byScore = (a: Match, b: Match) => b.score - a.score;

/** Full name plus each word longer than two characters. */
function searchTerms(place: Place): string[] {
  const name = place.name.toLowerCase();
  return [name, ...name.split(/\s+/).filter((word) => word.length > 2)];
}

export function editDistance(a: string, b: string): number {
  let row = Array.from({ length: a.length + 1 }, (_, i) => i);
  for (let j = 1; j <= b.length; j++) {
    const next = [j];
    for (let i = 1; i <= a.length; i++) {
      next[i] = a[i - 1] === b[j - 1] ? row[i - 1] : 1 + Math.min(row[i - 1], row[i], next[i - 1]);
    }
    row = next;
  }
  return row[a.length];
}

/** Prefix matches first (score 1), then matches within two edits. */
export function textSearch(query: string, limit: number): Match[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];

  const prefix = PLACES.filter((p) => searchTerms(p).some((t) => t.startsWith(q))).sort(
    (a, b) => b.search_count - a.search_count || b.popularity_score - a.popularity_score || b.rating - a.rating,
  );
  const results: Match[] = prefix.slice(0, limit).map((place) => ({ place, score: 1 }));
  if (results.length >= limit) return results;

  const fuzzy: Match[] = [];
  for (const place of PLACES) {
    if (prefix.includes(place)) continue;
    let best = 0;
    for (const term of searchTerms(place)) {
      const distance = editDistance(q, term);
      if (distance <= 2) best = Math.max(best, 1 - distance / Math.max(q.length, term.length));
    }
    if (best > 0) fuzzy.push({ place, score: best });
  }
  return results.concat(fuzzy.sort(byScore).slice(0, limit - results.length));
}

export function nearbySearch(lat: number, lon: number, radiusKm = 25, limit = 15): Match[] {
  return PLACES.map((place) => ({
    place,
    distanceKm: haversineKm(lat, lon, place.latitude, place.longitude),
  }))
    .filter((m) => m.distanceKm <= radiusKm)
    .map((m) => ({ ...m, score: (1 - m.distanceKm / radiusKm) * 0.7 + m.place.popularity_score * 0.3 }))
    .sort((a, b) => a.distanceKm - b.distanceKm)
    .slice(0, limit);
}

function popular(limit: number): Match[] {
  return [...PLACES]
    .sort((a, b) => b.popularity_score - a.popularity_score || b.rating - a.rating || b.search_count - a.search_count)
    .slice(0, limit)
    .map((place) => ({ place, score: place.popularity_score }));
}

/** 60% category/popularity affinity, 40% what similar users visited. */
export function recommend(userId: string, interactions: Interaction[], limit = 10): Match[] {
  const visitedBy = new Map<string, Set<string>>();
  for (const i of interactions) {
    if (!visitedBy.has(i.userId)) visitedBy.set(i.userId, new Set());
    visitedBy.get(i.userId)!.add(i.placeName);
  }
  const mine = visitedBy.get(userId);
  const pool = limit * 2;

  let content = popular(pool);
  if (mine) {
    const categoryWeight = new Map<string, number>();
    for (const i of interactions) {
      if (i.userId !== userId) continue;
      const category = PLACES.find((p) => p.name === i.placeName)?.category;
      if (category) categoryWeight.set(category, (categoryWeight.get(category) ?? 0) + i.rating);
    }
    content = PLACES.filter((p) => !mine.has(p.name))
      .map((place) => ({
        place,
        score:
          (categoryWeight.get(place.category) ?? 0) * 0.5 +
          place.popularity_score * 0.3 +
          (place.rating / 5) * 0.2,
      }))
      .sort(byScore)
      .slice(0, pool);
  }

  let collaborative = popular(pool);
  if (mine && visitedBy.size > 1) {
    const similar = [...visitedBy]
      .filter(([other]) => other !== userId)
      .map(([other, theirs]) => {
        const shared = [...mine].filter((name) => theirs.has(name)).length;
        return { other, similarity: shared / (mine.size + theirs.size - shared) };
      })
      .sort((a, b) => b.similarity - a.similarity)
      .slice(0, 10);

    const scores = new Map<Place, number>();
    for (const { other, similarity } of similar) {
      for (const i of interactions) {
        if (i.userId !== other || mine.has(i.placeName)) continue;
        const place = PLACES.find((p) => p.name === i.placeName);
        if (place) scores.set(place, (scores.get(place) ?? 0) + similarity * i.rating);
      }
    }
    collaborative = [...scores].map(([place, score]) => ({ place, score })).sort(byScore).slice(0, pool);
  }

  const combined = new Map<Place, number>();
  for (const m of content) combined.set(m.place, (combined.get(m.place) ?? 0) + m.score * 0.6);
  for (const m of collaborative) combined.set(m.place, (combined.get(m.place) ?? 0) + m.score * 0.4);
  return [...combined].map(([place, score]) => ({ place, score })).sort(byScore).slice(0, limit);
}
