import { chat, parseJsonReply } from "../providers/groq";

const PROMPT = `You are an expert virtual tour guide specializing in Indian historical and cultural sites. Analyze the main subject in this image.

If it is a recognizable historical monument, building, or significant cultural site, primarily within India, respond with a JSON object with the keys:
"object_name": the official or most common name of the site.
"info": 4-6 vivid sentences on its significance, architectural style and what makes it unique.
"history": 3-5 sentences of historical narrative with dates, periods and key figures.

If it is not a recognizable Indian cultural or historical site, or you are uncertain, respond with:
{"object_name": "Unknown Site", "info": "I'm sorry, I couldn't identify this as a known Indian historical or cultural site from the image. Perhaps try a different angle or a more prominent landmark.", "history": ""}`;

export async function describeMonument(image: string) {
  const reply = await chat(PROMPT, { image, temperature: 0.2 });
  const parsed = parseJsonReply(reply);
  if (!parsed) {
    return { object_name: "Unknown Site", info: "Could not process the visual information correctly.", history: "" };
  }
  return {
    object_name: String(parsed.object_name || "Unknown Site"),
    info: String(parsed.info || "Analysis failed or object not recognized."),
    history: String(parsed.history || ""),
  };
}
