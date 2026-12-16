import { describe, expect, it } from "vitest";
import * as calculate from "@/app/api/carbon/calculate/route";
import * as summary from "@/app/api/carbon/user/[id]/summary/route";
import * as health from "@/app/api/health/route";
import * as leaderboard from "@/app/api/leaderboard/route";
import * as reports from "@/app/api/safety/reports/route";
import * as statistics from "@/app/api/safety/statistics/route";
import * as user from "@/app/api/users/[username]/route";
import * as home from "@/app/api/users/home/route";
import * as users from "@/app/api/users/route";
import { call } from "./api";

describe("core API", () => {
  it("reports a healthy database", async () => {
    const res = await call(health.GET, "/api/health");
    expect(res.body.database).toBe("healthy");
  });

  it("creates a user once and stores a home location", async () => {
    const first = await call(users.POST, "/api/users", { body: { username: "asha", role: "tourist" } });
    const second = await call(users.POST, "/api/users", { body: { username: "asha", role: "tourist" } });
    expect([first.status, second.status]).toEqual([201, 200]);
    expect(second.body.user_id).toBe(first.body.user_id);

    await call(home.POST, "/api/users/home", { body: { username: "asha", home_lat: "12.97", home_lon: 77.59 } });
    const res = await call(user.GET, "/api/users/asha", { params: { username: "asha" } });
    expect(res.body).toMatchObject({ home_lat: 12.97, home_lon: 77.59, points: 0 });
  });

  it("rejects bad input", async () => {
    const res = await call(home.POST, "/api/users/home", { body: { username: "asha", home_lat: "", home_lon: 1 } });
    expect(res.status).toBe(400);
    const missing = await call(user.GET, "/api/users/nobody", { params: { username: "nobody" } });
    expect(missing.status).toBe(404);
  });

  it("stores a safety report and awards 5 points", async () => {
    const res = await call(reports.POST, "/api/safety/reports", {
      body: { type: "transportation", latitude: 12.9, longitude: 77.5, username: "asha", description: "x" },
    });
    expect(res.status).toBe(201);
    expect(res.body.report.timestamp).toBeTruthy();
    expect((await call(reports.GET, "/api/safety/reports")).body).toHaveLength(1);
    expect((await call(statistics.GET, "/api/safety/statistics")).body.transportation).toBe(1);
    expect((await call(leaderboard.GET, "/api/leaderboard")).body[0]).toEqual({ username: "asha", points: 5 });
  });

  it("saves a trip and summarises it without an AI key", async () => {
    const res = await call(calculate.POST, "/api/carbon/calculate", {
      body: { user_id: "asha", mode: "flight", origin_airport: "DEL", destination_airport: "BOM" },
    });
    expect(res.status).toBe(200);
    expect(res.body.ai_summary).toContain("kg of CO2");
    const total = await call(summary.GET, "/api/carbon/user/asha/summary", { params: { id: "asha" } });
    expect(total.body.trip_count).toBe(1);
    expect(total.body.total_emissions).toBe(res.body.trip_emissions.total_emission);
  });
});
