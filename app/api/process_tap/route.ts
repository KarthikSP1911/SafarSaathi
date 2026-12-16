import { z } from "zod";
import { describeMonument } from "@/lib/domain/monument";
import { readBody, route } from "@/lib/http";
import { hasSarvam, textToSpeech, translate } from "@/lib/providers/sarvam";

export const maxDuration = 60;

const body = z.object({
  image: z
    .string({ error: "No image data provided" })
    .regex(/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/, "Expected an image data URL")
    .max(4_000_000, "Image is too large"),
  language: z.string().max(10).default("en-IN"),
});

export const POST = route(async (request) => {
  const { image, language } = await readBody(request, body);
  let { object_name, info, history } = await describeMonument(image);
  let audio: string | undefined;

  // Translation and narration are extras; the description is returned even if they fail.
  if (hasSarvam()) {
    try {
      if (language !== "en-IN") {
        const tr = async (text: string) => (text ? (await translate(text, "en-IN", language)).text : "");
        [object_name, info, history] = await Promise.all([tr(object_name), tr(info), tr(history)]);
      }
      [audio] = await textToSpeech(`${object_name}. ${info} ${history}`.slice(0, 1450), language);
    } catch (error) {
      console.error(error);
    }
  }

  return Response.json({
    object_name,
    info,
    history,
    audio_base64: audio,
    audio_url: audio ? `data:audio/wav;base64,${audio}` : undefined,
  });
});
