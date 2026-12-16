import { optionalEnv } from "../env";
import { fetchJson } from "./fetch";

interface Current {
  main: { temp: number; humidity: number };
  weather: { description: string }[];
  wind: { speed: number };
  timezone: number; // seconds from UTC
}
interface Forecast {
  list: { dt_txt: string; main: { temp: number }; weather: { description: string }[] }[];
}

/** Current conditions plus five days, or null when unavailable. */
export async function getWeather(location: string) {
  const key = optionalEnv("WEATHER_API_KEY");
  if (!key) return null;
  const query = new URLSearchParams({ q: location, appid: key, units: "metric" });
  try {
    const [now, next] = await Promise.all([
      fetchJson<Current>("OpenWeather", `https://api.openweathermap.org/data/2.5/weather?${query}`),
      fetchJson<Forecast>("OpenWeather", `https://api.openweathermap.org/data/2.5/forecast?${query}`),
    ]);
    const days = next.list
      .filter((_, i) => i % 8 === 0)
      .map((f) => `${f.dt_txt.slice(0, 10)}: ${f.main.temp}°C, ${f.weather[0].description}`);
    const local = new Date(Date.now() + now.timezone * 1000).toISOString().slice(0, 16).replace("T", " ");
    return {
      temperature: now.main.temp,
      report:
        `Current Weather in ${location}: ${now.main.temp}°C, ${now.weather[0].description}, ` +
        `Humidity: ${now.main.humidity}%, Wind: ${now.wind.speed} m/s\n5-day Forecast: ${days.join("; ")}`,
      localTime: `Current Local Time: ${local}`,
    };
  } catch (error) {
    console.error(error);
    return null;
  }
}
