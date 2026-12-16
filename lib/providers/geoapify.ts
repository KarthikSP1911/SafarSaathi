import { optionalEnv, requireEnv } from "../env";
import { fetchJson } from "./fetch";

export interface GeoFeature {
  properties: {
    formatted: string;
    name?: string;
    lat: number;
    lon: number;
    categories?: string[];
    place_id?: string;
    rank?: { confidence?: number };
  };
  geometry?: { coordinates?: [number, number] };
}
export interface GeoResult {
  features?: GeoFeature[];
}

export const hasGeoapify = () => Boolean(optionalEnv("GEOAPIFY_API_KEY"));

function request<T>(path: string, params: Record<string, string>) {
  const url = new URL(`https://api.geoapify.com/${path}`);
  url.search = new URLSearchParams({ ...params, apiKey: requireEnv("GEOAPIFY_API_KEY") }).toString();
  return fetchJson<T>("Geoapify", url);
}

export const geocode = (text: string) =>
  request<GeoResult>("v1/geocode/search", { text, filter: "countrycode:in" });

export const reverseGeocode = (lat: number, lon: number) =>
  request<GeoResult>("v1/geocode/reverse", { lat: String(lat), lon: String(lon) });

export const autocomplete = (text: string) =>
  request<GeoResult>("v1/geocode/autocomplete", { text, filter: "countrycode:in", limit: "5" });

export const placeDetails = (id: string) =>
  request<GeoResult>("v2/place-details", { id, features: "details" });

export const places = (lat: number, lon: number, categories: string, limit: number) =>
  request<GeoResult>("v2/places", {
    categories,
    filter: `circle:${lon},${lat},1000`,
    bias: `proximity:${lon},${lat}`,
    limit: String(limit),
  });

export async function staticMap(params: URLSearchParams) {
  const url = new URL("https://maps.geoapify.com/v1/staticmap");
  url.search = params.toString();
  url.searchParams.set("apiKey", requireEnv("GEOAPIFY_API_KEY"));
  return fetch(url, { signal: AbortSignal.timeout(15_000) });
}
