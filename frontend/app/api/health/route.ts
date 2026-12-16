import { sql } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { optionalEnv } from "@/lib/env";
import { route } from "@/lib/http";
import { pinataStatus } from "@/lib/providers/pinata";

export const dynamic = "force-dynamic";

const KEYS = [
  "GROQ_API_KEY",
  "SARVAM_API_KEY",
  "GEOAPIFY_API_KEY",
  "RADAR_PUBLISHABLE_KEY",
  "MAPQUEST_API_KEY",
  "WEATHER_API_KEY",
  "AVIATION_STACK_API_KEY",
  "AMADEUS_CLIENT_ID",
  "SERPAPI_API_KEY",
  "PINATA_JWT",
];

export const GET = route(async () => {
  let database = "healthy";
  try {
    await (await getDb()).execute(sql`select 1`);
  } catch (error) {
    console.error(error);
    database = "unavailable";
  }
  return Response.json({
    status: database === "healthy" ? "healthy" : "degraded",
    timestamp: new Date().toISOString(),
    database,
    pinata: await pinataStatus(),
    configured: Object.fromEntries(KEYS.map((key) => [key, Boolean(optionalEnv(key))])),
  });
});
