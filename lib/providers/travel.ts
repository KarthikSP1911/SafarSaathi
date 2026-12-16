import { ApiError } from "../errors";
import { requireEnv } from "../env";

/** Both services explain failures in the body, so pass that message on. The URL holds the key: never log it. */
async function getJson(service: string, url: URL) {
  let response: Response;
  try {
    response = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(20_000) });
  } catch {
    throw new ApiError(`${service} could not be reached`, 502);
  }
  const data = await response.json().catch(() => null);
  if (data?.error) {
    const detail = typeof data.error === "string" ? data.error : data.error.message || data.error.info;
    throw new ApiError(`${service}: ${detail || "request failed"}`, 400);
  }
  if (!response.ok || !data) throw new ApiError(`${service} request failed (${response.status})`, 502);
  return data;
}

function withParams(base: string, params: Record<string, string | number | undefined>) {
  const url = new URL(base);
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== "") url.searchParams.set(key, String(value));
  }
  return url;
}

export function aviationStack(resource: "flights" | "routes" | "airlines", params: Record<string, string | number | undefined>) {
  const access_key = requireEnv("AVIATION_STACK_API_KEY");
  return getJson("Aviation Stack", withParams(`https://api.aviationstack.com/v1/${resource}`, { access_key, ...params }));
}

export async function searchHotels(params: Record<string, string | number>) {
  const api_key = requireEnv("SERPAPI_API_KEY");
  const url = withParams("https://serpapi.com/search.json", { api_key, engine: "google_hotels", hl: "en", gl: "us", ...params });
  const data = await getJson("SerpApi", url);
  return (data.properties ?? []).map((hotel: Record<string, any>) => ({
    ...hotel,
    price: hotel.rate_per_night?.lowest,
    rating: hotel.overall_rating,
  }));
}
