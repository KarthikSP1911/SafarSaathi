import { describe, expect, it, vi } from "vitest";
import { calculateEmissions, flightDistanceKm, type Mode } from "@/lib/domain/carbon";
import { haversineKm, round2 } from "@/lib/domain/geo";
import { nearbySearch, textSearch } from "@/lib/domain/search";
import golden from "./fixtures/python-golden.json";

// The Python results cover the 20 places it had; the Bengaluru ones came later.
vi.mock("@/lib/data/places", async (original) => {
  const actual = await original<typeof import("@/lib/data/places")>();
  return { ...actual, PLACES: actual.PLACES.slice(0, 20) };
});

describe("carbon matches the Python service", () => {
  it.each(golden.carbon)("$args", ({ args, result }) => {
    const [mode, distanceKm, nights, mealsPerDay, days, activities, shoppingUsd] = args;
    expect(
      calculateEmissions({
        mode: mode as Mode,
        distanceKm: distanceKm as number,
        nights: nights as number,
        mealsPerDay: mealsPerDay as number,
        days: days as number,
        activities: activities as number,
        shoppingUsd: shoppingUsd as number,
      }),
    ).toEqual(result);
  });

  it.each(golden.airports)("$from to $to", ({ from, to, km }) => {
    expect(flightDistanceKm(from, to)).toBe(km);
  });

  it("haversine", () => {
    for (const { args, km } of golden.haversine) {
      expect(round2(haversineKm(args[0], args[1], args[2], args[3]))).toBe(km);
    }
  });
});

describe("search matches the Python engine", () => {
  const view = (rows: { name: string; score: number }[]) =>
    rows.map((r) => `${r.name}:${r.score.toFixed(4)}`).sort();

  it.each(golden.search)("text '$query' (limit $limit)", ({ query, limit, results }) => {
    const mine = textSearch(query, limit).map((m) => ({ name: m.place.name, score: m.score }));
    expect(view(mine)).toEqual(view(results));
  });

  it.each(golden.nearby)("nearby $lat,$lon", ({ lat, lon, radius, results }) => {
    const mine = nearbySearch(lat, lon, radius, 15);
    expect(mine.map((m) => m.place.name)).toEqual(results.map((r) => r.name));
    mine.forEach((m, i) => expect(m.score).toBeCloseTo(results[i].score, 4));
  });
});
