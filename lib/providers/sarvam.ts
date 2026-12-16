import { optionalEnv, requireEnv } from "../env";
import { fetchJson } from "./fetch";

const BASE = "https://api.sarvam.ai";

export const hasSarvam = () => Boolean(optionalEnv("SARVAM_API_KEY"));

const headers = (json = true): Record<string, string> => ({
  "api-subscription-key": requireEnv("SARVAM_API_KEY"),
  ...(json ? { "Content-Type": "application/json" } : {}),
});

/** Split on word boundaries so each request stays under the service limit. */
export function chunkText(text: string, max: number): string[] {
  const chunks: string[] = [];
  let current = "";
  for (const word of text.split(/\s+/).filter(Boolean)) {
    for (let rest = word; rest; rest = rest.slice(max)) {
      const piece = rest.slice(0, max);
      if (current && current.length + piece.length + 1 > max) {
        chunks.push(current);
        current = "";
      }
      current = current ? `${current} ${piece}` : piece;
    }
  }
  if (current) chunks.push(current);
  return chunks;
}

/** `source` may be "auto"; the detected language is returned. */
export async function translate(text: string, source: string, target: string) {
  if (source === target) return { text, sourceLanguage: source };
  let sourceLanguage = source;
  const parts: string[] = [];
  for (const input of chunkText(text, 900)) {
    const data = await fetchJson<{ translated_text: string; source_language_code?: string }>(
      "Sarvam translation",
      `${BASE}/translate`,
      {
        method: "POST",
        headers: headers(),
        body: JSON.stringify({
          input,
          source_language_code: source,
          target_language_code: target,
          model: "mayura:v1",
        }),
      },
    );
    parts.push(data.translated_text);
    if (sourceLanguage === "auto") sourceLanguage = data.source_language_code ?? "auto";
  }
  return { text: parts.join(" "), sourceLanguage };
}

export async function speechToText(audio: Blob, filename: string) {
  const form = new FormData();
  form.append("file", audio, filename);
  form.append("model", "saaras:v4");
  form.append("language_code", "unknown"); // auto-detect
  const data = await fetchJson<{ transcript: string; language_code?: string | null }>(
    "Sarvam speech-to-text",
    `${BASE}/speech-to-text`,
    { method: "POST", headers: headers(false), body: form },
    30_000,
  );
  return { transcript: data.transcript.trim(), language: data.language_code || "en-IN" };
}

/** Returns base64 WAV clips, one per chunk, to be played in order. */
export async function textToSpeech(text: string, language: string): Promise<string[]> {
  const clips = await Promise.all(
    chunkText(text, 2000).slice(0, 3).map((chunk) =>
      fetchJson<{ audios?: string[] }>(
        "Sarvam text-to-speech",
        `${BASE}/text-to-speech`,
        {
          method: "POST",
          headers: headers(),
          body: JSON.stringify({ text: chunk, language_code: language, model: "bulbul:v3", speaker: "priya" }),
        },
        30_000,
      ),
    ),
  );
  return clips.flatMap((clip) => clip.audios?.slice(0, 1) ?? []);
}
