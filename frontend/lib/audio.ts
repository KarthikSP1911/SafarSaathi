import { apiUrl } from "./api-client";

export interface VoiceReply {
  original_text: string;
  text: string;
  audio_chunks: string[];
  language: string;
}

/** Browser only. Sends a recording and returns the transcript and spoken answer. */
export async function askVoiceGuide(
  recording: Blob,
  history: { role: "user" | "assistant"; content: string }[] = [],
): Promise<VoiceReply> {
  const extension = recording.type.includes("mp4") ? "mp4" : recording.type.includes("ogg") ? "ogg" : "webm";
  const form = new FormData();
  form.append("audio", recording, `speech.${extension}`);
  form.append("history", JSON.stringify(history.slice(-12).map((t) => ({ ...t, content: t.content.slice(0, 4000) }))));
  const response = await fetch(apiUrl("voice"), { method: "POST", body: form });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error ?? "Voice request failed");
  return data;
}

/** Plays base64 WAV clips one after another; returns a function that stops playback. */
export function playClips(clips: string[]) {
  let stopped = false;
  let audio: HTMLAudioElement | undefined;
  const play = (index: number) => {
    if (stopped || index >= clips.length) return;
    audio = new Audio(`data:audio/wav;base64,${clips[index]}`);
    audio.onended = () => play(index + 1);
    audio.play().catch((error) => console.error("Audio playback error:", error));
  };
  play(0);
  return () => {
    stopped = true;
    audio?.pause();
  };
}
