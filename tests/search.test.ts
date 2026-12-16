import { describe, expect, it } from "vitest";
import * as autocomplete from "@/app/api/autocomplete/route";
import * as book from "@/app/api/book/route";
import * as activity from "@/app/api/check_activity/route";
import * as nearby from "@/app/api/nearby_places/route";
import * as recommendations from "@/app/api/recommendations/route";
import * as search from "@/app/api/search/route";
import * as tickets from "@/app/api/users/[username]/tickets/route";
import { crowdEstimate } from "@/lib/domain/crowd";
import { call } from "./api";

describe("search and booking without provider keys", () => {
  it("suggests seeded places", async () => {
    const res = await call(autocomplete.GET, "/api/autocomplete?query=taj");
    expect(res.body.suggestions[0].label).toBe("Taj Mahal");
  });

  it("finds nearby places", async () => {
    const res = await call(nearby.GET, "/api/nearby_places?lat=28.61&lon=77.23");
    expect(res.body.places.map((p: { name: string }) => p.name)).toContain("India Gate");
  });

  it("books a seeded place and lists the ticket", async () => {
    const res = await call(book.POST, "/api/book", {
      body: { place: "Taj Mahal", user_name: "Asha K", user_id: "asha" },
    });
    expect(res.status).toBe(200);
    expect(Buffer.from(res.body).subarray(1, 4).toString()).toBe("PNG");
    const list = await call(tickets.GET, "/api/users/asha/tickets", { params: { username: "asha" } });
    expect(list.body.count).toBe(1);
  });

  it("recommends places the user has not booked", async () => {
    const res = await call(recommendations.GET, "/api/recommendations?user_id=asha&limit=5");
    expect(res.body.recommendations).toHaveLength(5);
    expect(res.body.recommendations.map((r: { name: string }) => r.name)).not.toContain("Taj Mahal");
  });

  it("returns a clear error for an unknown place", async () => {
    const res = await call(search.GET, "/api/search?place=zzzzzzzz");
    expect(res.body.error).toContain("No results found");
  });

  it("estimates crowding with no sources", async () => {
    const res = await call(activity.GET, "/api/check_activity?lat=12.9&lon=77.5");
    expect(res.status).toBe(503);
    expect(res.body.error).toContain("MAPQUEST_API_KEY");
  });

  it("rates a busy area high", () => {
    const incidents = Array.from({ length: 12 }, () => ({ severity: 4 }));
    const places = Array.from({ length: 40 }, () => ["tourism.sights"]);
    expect(crowdEstimate(incidents, places, 18)).toMatchObject({ status: "high", crowd_score: 2.7 });
  });
});
