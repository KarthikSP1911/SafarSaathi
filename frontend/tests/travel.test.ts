import { afterEach, describe, expect, it, vi } from "vitest";
import * as flights from "@/app/api/flights/route";
import * as hotels from "@/app/api/serpapi_hotel_search/route";
import * as cars from "@/app/api/amadeus_car_rental_search/route";
import { call } from "./api";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("travel services", () => {
  it("says which key is missing", async () => {
    const res = await call(flights.GET, "/api/flights");
    expect(res.status).toBe(503);
    expect(res.body.error).toContain("AVIATION_STACK_API_KEY");
  });

  it("passes on the provider's error message", async () => {
    vi.stubEnv("AVIATION_STACK_API_KEY", "test");
    vi.stubGlobal("fetch", async () => Response.json({ error: { message: "Plan does not allow this" } }, { status: 403 }));
    const res = await call(flights.GET, "/api/flights?dep_iata=DEL");
    expect(res.status).toBe(400);
    expect(res.body.error).toBe("Aviation Stack: Plan does not allow this");
  });

  it("maps hotel price and rating to the fields the page reads", async () => {
    vi.stubEnv("SERPAPI_API_KEY", "test");
    vi.stubGlobal("fetch", async () =>
      Response.json({ properties: [{ name: "Inn", overall_rating: 4.2, rate_per_night: { lowest: "$40" } }] }),
    );
    const res = await call(hotels.GET, "/api/serpapi_hotel_search?query=Agra&check_in_date=2027-01-01&check_out_date=2027-01-02");
    expect(res.body.data[0]).toMatchObject({ name: "Inn", price: "$40", rating: 4.2 });
  });

  it("labels car rentals as simulated", async () => {
    const res = await call(cars.GET, "/api/amadeus_car_rental_search?pickup_location=DEL&currency_code=INR");
    expect(res.body.note).toContain("simulated");
    expect(res.body.data[0].price.currency).toBe("INR");
  });
});
