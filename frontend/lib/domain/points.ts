import { haversineKm, round2 } from "./geo";

type Coords = { lat: number; lon: number };

/** Photos taken at least 5 km from home earn 5 points, plus 1 per 50 km (max 10). */
export function photoReward(photo: Coords | null, home: Coords | null) {
  if (!photo) return { points: 0, locationName: "Unknown", distanceKm: null };
  if (!home) return { points: 5, locationName: "Location Detected", distanceKm: null };

  const distance = round2(haversineKm(home.lat, home.lon, photo.lat, photo.lon));
  const distanceKm = Math.round(distance * 10) / 10;
  if (distance < 5) return { points: 0, locationName: "Near Home", distanceKm };
  return {
    points: 5 + Math.min(Math.trunc(distance / 50), 10),
    locationName: `${distance.toFixed(1)} km from Home`,
    distanceKm,
  };
}
