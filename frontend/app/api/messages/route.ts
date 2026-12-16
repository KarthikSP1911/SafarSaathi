import { asc, desc } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { messages } from "@/lib/db/schema";
import { readBody, route } from "@/lib/http";
import { translate } from "@/lib/providers/sarvam";

export const dynamic = "force-dynamic";

const toView = (m: typeof messages.$inferSelect) => ({
  id: m.id,
  sender: m.senderName,
  senderType: m.senderType,
  content: m.content,
  originalContent: m.originalContent,
  originalLanguage: m.originalLanguage,
  translatedLanguage: m.translatedLanguage,
  timestamp: m.createdAt.toISOString(),
});

export const GET = route(async () => {
  const latest = (await getDb()).select().from(messages).orderBy(desc(messages.id)).limit(200).as("latest");
  const rows = await (await getDb()).select().from(latest).orderBy(asc(latest.id));
  return Response.json({ success: true, messages: rows.map(toView) });
});

const body = z.object({
  message: z.string().trim().min(1).max(2000),
  originalLang: z.string().max(10).default("auto"),
  targetLang: z.string().max(10).default("en-IN"),
  senderType: z.enum(["traveller", "native"]).default("traveller"),
  senderName: z.string().trim().max(80).default("Anonymous"),
});

export const POST = route(async (request) => {
  const input = await readBody(request, body);
  const translated = await translate(input.message, input.originalLang, input.targetLang);
  const [saved] = await (await getDb())
    .insert(messages)
    .values({
      senderType: input.senderType,
      senderName: input.senderName || "Anonymous",
      content: translated.text,
      originalContent: input.message,
      originalLanguage: translated.sourceLanguage,
      translatedLanguage: input.targetLang,
    })
    .returning();
  return Response.json({ success: true, message: toView(saved) });
});
