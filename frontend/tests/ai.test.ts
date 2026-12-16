import { afterEach, describe, expect, it, vi } from "vitest";
import * as chatbot from "@/app/api/chatbot/route";
import * as tap from "@/app/api/process_tap/route";
import * as voice from "@/app/api/voice/route";
import { call } from "./api";

const groqReply = vi.hoisted(() => ({ content: "" }));
vi.mock("groq-sdk", () => ({
  default: class {
    chat = { completions: { create: async () => ({ choices: [{ message: { content: groqReply.content } }] }) } };
  },
}));

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("AI routes", () => {
  it("says which key is missing", async () => {
    const res = await call(chatbot.POST, "/api/chatbot", { body: { message: "hi" } });
    expect(res.status).toBe(503);
    expect(res.body.error).toContain("GROQ_API_KEY");
  });

  it("returns the answer with travel details", async () => {
    vi.stubEnv("GROQ_API_KEY", "test");
    groqReply.content = JSON.stringify({ response: "Visit in winter.", destination: "Agra", itinerary: ["Day 1", "Day 2"] });
    const res = await call(chatbot.POST, "/api/chatbot", { body: { message: "When?", profile: { budget: 20000 } } });
    expect(res.body).toMatchObject({ status: "success", message: "Visit in winter." });
    expect(res.body.details).toMatchObject({ destination: "Agra", itinerary: "Day 1\nDay 2", weather_report: "" });
  });

  it("describes a monument from a photo", async () => {
    vi.stubEnv("GROQ_API_KEY", "test");
    groqReply.content = '```json\n{"object_name":"Hampi","info":"Ruins.","history":"Vijayanagara."}\n```';
    const res = await call(tap.POST, "/api/process_tap", { body: { image: "data:image/jpeg;base64,AAAA" } });
    expect(res.body.object_name).toBe("Hampi");
  });

  it("rejects something that is not an image", async () => {
    const res = await call(tap.POST, "/api/process_tap", { body: { image: "https://example.com/a.jpg" } });
    expect(res.status).toBe(400);
  });

  it("turns speech into a spoken answer", async () => {
    vi.stubEnv("GROQ_API_KEY", "test");
    vi.stubEnv("SARVAM_API_KEY", "test");
    vi.stubGlobal("fetch", async (url: string) =>
      Response.json(
        url.endsWith("speech-to-text")
          ? { transcript: "Tell me about Hampi", language_code: "en-IN" }
          : { audios: ["UklGRg=="] },
      ),
    );
    groqReply.content = JSON.stringify({ result: "Hampi is a ruined city.", travel_tips: "Carry water." });

    const form = new FormData();
    form.append("audio", new Blob(["x"], { type: "audio/webm" }), "speech.webm");
    const response = await voice.POST(new Request("http://test/api/voice", { method: "POST", body: form }), {
      params: Promise.resolve({}),
    });
    const body = await response.json();
    expect(body.text).toBe("Hampi is a ruined city.\n\n**Travel Tips:** Carry water.");
    expect(body.audio_chunks).toEqual(["UklGRg=="]);
  });
});
