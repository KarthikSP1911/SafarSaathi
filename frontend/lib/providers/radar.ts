import { requireEnv } from "../env";
import { fetchJson } from "./fetch";

interface RadarResponse {
  routes?: { car?: { distance?: { value: number }; duration?: { value: number } } };
}

export async function routeDistance(originLat: number, originLon: number, destLat: number, destLon: number) {
  const url = new URL("https://api.radar.io/v1/route/distance");
  url.search = new URLSearchParams({
    origin: `${originLat},${originLon}`,
    destination: `${destLat},${destLon}`,
    modes: "car",
    units: "metric",
  }).toString();
  const data = await fetchJson<RadarResponse>("Radar", url, {
    headers: { Authorization: requireEnv("RADAR_PUBLISHABLE_KEY") },
  });

  const distance = data.routes?.car?.distance?.value;
  const duration = data.routes?.car?.duration?.value;
  if (distance === undefined || duration === undefined) return null;

  // Units as returned by the Python service, which these screens were built against.
  const km = Math.round(distance / 10) / 100;
  const minutes = Math.round(duration / 6) / 10;
  return {
    distance: { value: km, text: `${km} km` },
    duration: { value: minutes, text: `${minutes} min` },
  };
}
