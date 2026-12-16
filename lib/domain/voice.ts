import { MONUMENT_GUIDE } from "../data/monument-guide";
import { chat, parseJsonReply } from "../providers/groq";

export interface Turn {
  role: "user" | "assistant";
  content: string;
}

const SECTIONS = [
  ["historical_context", "Historical Context"],
  ["cultural_insights", "Cultural Insights"],
  ["travel_tips", "Travel Tips"],
  ["additional_info", "Additional Information"],
] as const;

export async function answerGuideQuestion(question: string, history: Turn[]) {
  const transcript = history.map((t) => `${t.role === "user" ? "User" : "TravelGuide"}: ${t.content}`).join("\n");
  const reply = await chat(
    `Chat history:\n${transcript}\n\nUser question: ${question}\n\nReply with a JSON object with string keys "result", ${SECTIONS.map(([k]) => `"${k}"`).join(", ")}.`,
    {
      json: true,
      temperature: 0.3,
      system: `You are "TravelGuide", an AI guide to tourist destinations, historical sites and cultural landmarks. Give concise, accurate answers, under 200 words since they are read aloud. If the question is not about travel or tourism, say you specialise in travel guidance.

Reference:
${MONUMENT_GUIDE}`,
    },
  );

  const parsed = parseJsonReply(reply);
  if (!parsed) return reply;
  return [
    String(parsed.result ?? ""),
    ...SECTIONS.filter(([key]) => parsed[key]).map(([key, title]) => `**${title}:** ${parsed[key]}`),
  ]
    .join("\n\n")
    .trim();
}
