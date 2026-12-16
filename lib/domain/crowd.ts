import type { Incident } from "../providers/mapquest";

const CATEGORY_WEIGHTS: Record<string, number> = {
  catering: 1.2,
  entertainment: 1.5,
  tourism: 1.8,
  commercial: 1.4,
  sport: 1.3,
  "building.tourism": 1.7,
};

export function timeFactor(hour: number) {
  if ((hour >= 7 && hour <= 9) || (hour >= 17 && hour <= 19)) return 1.5;
  if (hour >= 12 && hour <= 14) return 1.3;
  if (hour >= 22 || hour <= 5) return 0.7;
  return 1;
}

/** Blend of nearby incidents (50%), places (30%) and time of day (20%). */
export function crowdEstimate(incidents: Incident[], placeCategories: string[][], hour: number) {
  const count = incidents.length;
  const severe = incidents.filter((i) => (i.severity ?? 0) >= 3).length;
  const placeWeight = placeCategories.reduce(
    (total, categories) =>
      total +
      Math.max(
        1,
        ...categories.flatMap((c) => Object.entries(CATEGORY_WEIGHTS).filter(([k]) => c.includes(k)).map(([, w]) => w)),
      ),
    0,
  );

  const incidentFactor = count > 10 || severe >= 3 ? 3 : count > 5 || severe >= 1 ? 2 : 1;
  const placeFactor = placeWeight > 50 ? 3 : placeWeight > 25 ? 2 : 1;
  const score = incidentFactor * 0.5 + placeFactor * 0.3 + timeFactor(hour) * 0.2;

  const [status, devices] =
    score >= 2.5
      ? ["high", 120 + count * 5 + placeWeight * 2]
      : score >= 1.7
        ? ["medium", 60 + count * 3 + placeWeight * 1.5]
        : ["low", 20 + count * 2 + placeWeight];

  return {
    status: status as "high" | "medium" | "low",
    device_count: Math.trunc(devices as number),
    incident_count: count,
    crowd_score: Math.round(score * 100) / 100,
  };
}
