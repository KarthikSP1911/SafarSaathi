import { requireEnv } from "../env";
import { fetchJson } from "./fetch";

export interface Incident {
  severity?: number;
  shortDesc?: string;
  fullDesc?: string;
  type?: number;
  startTime?: string;
  impacting?: boolean;
}

export async function incidents(lat: number, lon: number): Promise<Incident[]> {
  const offset = 0.009; // about 1 km
  const url = new URL("https://www.mapquestapi.com/traffic/v2/incidents");
  url.searchParams.set("key", requireEnv("MAPQUEST_API_KEY"));
  url.searchParams.set("boundingBox", [lat + offset, lon - offset, lat - offset, lon + offset].join(","));
  url.searchParams.set("filters", "incidents,construction,congestion");
  const data = await fetchJson<{ incidents?: Incident[] }>("MapQuest", url);
  return data.incidents ?? [];
}
