import { PLACES } from "../data/places";
import { ApiError } from "../errors";
import { autocomplete, placeDetails, type GeoFeature } from "../providers/geoapify";
import { chat, hasGroq } from "../providers/groq";

export interface FoundPlace {
  name: string;
  lat: number;
  lon: number;
  confidence: number;
  searchType: string;
  categories: string[];
  placeId?: string;
  seeded: boolean;
}

export const fromSeed = (name: string, score = 1): FoundPlace | undefined => {
  const p = PLACES.find((place) => place.name.toLowerCase() === name.trim().toLowerCase());
  return p && {
    name: p.name, lat: p.latitude, lon: p.longitude, confidence: score,
    searchType: "text", categories: [p.category], seeded: true,
  };
};

export const fromFeature = ({ properties: p }: GeoFeature): FoundPlace => ({
  name: p.name ?? p.formatted,
  lat: p.lat,
  lon: p.lon,
  confidence: p.rank?.confidence ?? 0,
  searchType: "external_api",
  categories: p.categories ?? [],
  placeId: p.place_id,
  seeded: false,
});

export async function findExternal(query: string): Promise<FoundPlace | undefined> {
  const feature = (await autocomplete(query)).features?.[0];
  return feature && fromFeature(feature);
}

const TOURIST_CATEGORIES = [
  "tourism.attraction", "tourism.sights", "entertainment.museum", "historic", "heritage",
  "tourism.information", "entertainment.culture", "leisure.park", "natural", "national_park",
];

export async function isTouristAttraction(place: FoundPlace): Promise<boolean> {
  // Seeded destinations are tourist spots by definition.
  if (place.seeded) return true;

  if (place.placeId) {
    try {
      const details = (await placeDetails(place.placeId)).features?.[0];
      if (details) return (details.properties.categories ?? []).some((c) => TOURIST_CATEGORIES.includes(c));
      return false;
    } catch (error) {
      if (!(error instanceof ApiError)) throw error;
    }
  }

  const has = (words: string[]) => place.categories.some((c) => words.some((w) => c.includes(w)));
  if (has(["residential", "apartment", "housing", "private", "office"])) return false;
  if (has(["tourism", "attraction", "sights", "museum", "historic", "heritage", "park"])) return true;
  const answer = await ask(`Is '${place.name}' in India a tourist attraction? Answer 'Yes' or 'No'.`, "Factual answers only.");
  return answer.toLowerCase().startsWith("yes");
}

/** AI extras are optional: a missing key or an outage yields an empty string. */
async function ask(prompt: string, system: string): Promise<string> {
  if (!hasGroq()) return "";
  return chat(prompt, { system, temperature: 0.2 }).catch((error) => {
    console.error(error);
    return "";
  });
}

export async function crowdDensity(name: string): Promise<"High" | "Medium" | "Low"> {
  const answer = await ask(
    `Estimate crowd density at '${name}' in India. Reply with one word: High, Medium, or Low.`,
    "Tourism expert, concise.",
  );
  return (["High", "Medium", "Low"] as const).find((level) => answer.startsWith(level)) ?? "Medium";
}

export async function travelTip(name: string) {
  const tip = await ask(`Give a factual travel tip for '${name}' in India, under 100 words.`, "Tourism guru, keep it tight.");
  return tip || `Explore '${name}' and check local weather.`;
}

export const dynamicPrice = (base: number, density: "High" | "Medium" | "Low") =>
  Math.round(base * { High: 1.8, Medium: 1.5, Low: 1.2 }[density] * 100) / 100;

export const mapEmbedUrl = (lat: number, lon: number, name: string) =>
  `https://maps.google.com/maps?${new URLSearchParams({ q: `${lat},${lon} (${name})`, z: "14", output: "embed" })}`;

export async function virtualTourVideos(name: string) {
  const query = encodeURIComponent(`${name} india virtual tour 360`);
  try {
    const response = await fetch(`https://www.youtube.com/results?search_query=${query}`, {
      headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36" },
      signal: AbortSignal.timeout(8_000),
    });
    if (response.ok) {
      const ids = [...(await response.text()).matchAll(/videoId":"([\w-]+)/g)].map((m) => m[1]);
      const unique = [...new Set(ids)].slice(0, 3);
      if (unique.length) {
        return unique.map((video_id, i) => ({ title: `${name} Virtual Tour ${i + 1}`, video_id }));
      }
    }
  } catch (error) {
    console.error(error);
  }
  return [
    { title: "Incredible India - Virtual Reality Tour", video_id: "ICqFo9DZhxM" },
    { title: "India in 360° - Amazing Heritage Sites", video_id: "vQpaGpkgVQs" },
  ];
}
