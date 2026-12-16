import { z } from "zod";
import { answerGuideQuestion } from "@/lib/domain/voice";
import { ApiError } from "@/lib/errors";
import { route } from "@/lib/http";
import { speechToText, textToSpeech, translate } from "@/lib/providers/sarvam";

export const maxDuration = 60;

const MAX_BYTES = 4 * 1024 * 1024;
const historySchema = z
  .array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().max(4000) }))
  .max(12);

export const POST = route(async (request) => {
  const form = await request.formData().catch(() => {
    throw new ApiError("Expected a form upload");
  });
  const audio = form.get("audio");
  if (!(audio instanceof File) || !audio.size) throw new ApiError("No audio received");
  if (audio.size > MAX_BYTES) throw new ApiError("Recording is too long", 413);
  let history: z.infer<typeof historySchema> = [];
  try {
    history = historySchema.parse(JSON.parse(String(form.get("history") || "[]")));
  } catch {
    throw new ApiError("Invalid chat history");
  }

  const { transcript, language } = await speechToText(audio, audio.name || "speech.webm");
  if (!transcript) throw new ApiError("Could not make out any speech", 422);

  const english = (await translate(transcript, language, "en-IN")).text;
  const englishResponse = await answerGuideQuestion(english, history);
  const text = (await translate(englishResponse, "en-IN", language)).text;
  const clips = await textToSpeech(text.replaceAll("**", ""), language).catch((error) => {
    console.error(error);
    return [];
  });

  return Response.json({
    original_text: transcript,
    english_text: english,
    english_response: englishResponse,
    text,
    audio_chunks: clips,
    language,
    timestamp: new Date().toISOString(),
  });
});
