import { LANGUAGES } from "../i18n/strings";
import { chat, parseJsonReply } from "../providers/groq";
import { getWeather } from "../providers/weather";

const DETAIL_FIELDS = [
  "destination",
  "price_range",
  "currency_conversion",
  "travel_duration",
  "weather_report",
  "local_time",
  "cultural_highlights",
  "packing_suggestions",
  "travel_tips",
  "itinerary",
] as const;

export type TravelDetails = Record<(typeof DETAIL_FIELDS)[number], string>;

export interface TravelProfile {
  budget?: string;
  currency?: string;
  group_size?: string;
  group_type?: string;
  interests?: string;
  travel_dates?: string;
  default_location?: string;
  home_location?: string;
}

const asText = (value: unknown): string =>
  value == null ? "" : typeof value === "string" ? value : Array.isArray(value) ? value.map(asText).join("\n") : JSON.stringify(value);

export async function answerTravelQuery(message: string, profile: TravelProfile, safety: string, language = "en") {
  const replyIn = LANGUAGES.find(([code]) => code === language && code !== "en")?.[2];
  const prompt = `Travel profile:
- Budget: ${profile.budget ?? "30000"} ${profile.currency ?? "INR"}
- Group: ${profile.group_size ?? "2"} (${profile.group_type ?? "couple"})
- Interests: ${profile.interests ?? "culture, food, sightseeing"}
- Dates: ${profile.travel_dates ?? "flexible"}
- Preferred destination: ${profile.default_location ?? "not given"}
- Home location: ${profile.home_location ?? "not given"}

${safety}

Question: ${message}

Reply with a JSON object with these string keys: "response" (your main answer), ${DETAIL_FIELDS.map((f) => `"${f}"`).join(", ")}.
Set "destination" to the place the question is about, or the preferred destination if it names none. Use "" for anything not relevant. Do not state current weather or local time.`;

  const reply = await chat(prompt, {
    json: true,
    temperature: 0.7,
    system:
      "You are SafarSaathi, a friendly travel planner focused on heritage. Match recommendations to the stated budget, " +
      "suggest budget options under 20000 and premium experiences over 50000, emphasise cultural heritage for Indian " +
      "destinations, and " + (replyIn ? `write every value in ${replyIn}, keeping "destination" in English.` : "answer in the user's language."),
  });
  const parsed = parseJsonReply(reply) ?? { response: reply };
  const details = Object.fromEntries(DETAIL_FIELDS.map((f) => [f, asText(parsed[f])])) as TravelDetails;

  // Live data replaces anything the model might guess.
  const weather = details.destination ? await getWeather(details.destination) : null;
  details.weather_report = weather?.report ?? "";
  details.local_time = weather?.localTime ?? "";
  if (weather) {
    details.packing_suggestions ||=
      weather.temperature > 25
        ? "Light clothing and sunscreen"
        : weather.temperature < 15
          ? "Warm layers and a jacket"
          : "Comfortable clothing with a light jacket";
  }

  return { message: asText(parsed.response) || "I could not produce an answer. Please try again.", details };
}
