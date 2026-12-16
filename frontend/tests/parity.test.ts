import { describe, expect, it } from "vitest";
import { calculateEmissions, flightDistanceKm, type Mode } from "@/lib/domain/carbon";
import { haversineKm, round2 } from "@/lib/domain/geo";
import golden from "./fixtures/python-golden.json";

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
