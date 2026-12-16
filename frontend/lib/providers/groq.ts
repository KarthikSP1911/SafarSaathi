import Groq from "groq-sdk";
import type { ChatCompletionMessageParam } from "groq-sdk/resources/chat/completions";
import { optionalEnv, requireEnv } from "../env";

/** Groq retired the llama3/llama-4 models the Python code used (2025-2026). */
const TEXT_MODEL = "openai/gpt-oss-120b";
const VISION_MODEL = "qwen/qwen3.8-27b";

export interface ChatOptions {
  system?: string;
  temperature?: number;
  json?: boolean;
  /** Image as a data URL; switches to the vision model. */
  image?: string;
}

export function hasGroq() {
  return Boolean(optionalEnv("GROQ_API_KEY"));
}

export async function chat(prompt: string, options: ChatOptions = {}): Promise<string> {
  const client = new Groq({ apiKey: requireEnv("GROQ_API_KEY"), timeout: 30_000 });
  const messages: ChatCompletionMessageParam[] = [];
  if (options.system) messages.push({ role: "system", content: options.system });
  messages.push({
    role: "user",
    content: options.image
      ? [
          { type: "text", text: prompt },
          { type: "image_url", image_url: { url: options.image } },
        ]
      : prompt,
  });

  const completion = await client.chat.completions.create({
    model: options.image
      ? (optionalEnv("GROQ_VISION_MODEL") ?? VISION_MODEL)
      : (optionalEnv("GROQ_MODEL") ?? TEXT_MODEL),
    messages,
    temperature: options.temperature ?? 0.3,
    ...(options.json ? { response_format: { type: "json_object" as const } } : {}),
  });
  return completion.choices[0]?.message.content?.trim() ?? "";
}

/** Pull the first JSON object out of a model reply, tolerating code fences. */
export function parseJsonReply(reply: string): Record<string, unknown> | null {
  const start = reply.indexOf("{");
  const end = reply.lastIndexOf("}");
  if (start < 0 || end <= start) return null;
  try {
    return JSON.parse(reply.slice(start, end + 1));
  } catch {
    return null;
  }
}
