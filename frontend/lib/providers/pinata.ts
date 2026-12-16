import { optionalEnv, requireEnv } from "../env";
import { fetchJson } from "./fetch";

const authorization = () => ({ Authorization: `Bearer ${requireEnv("PINATA_JWT")}` });

export async function pinataStatus(): Promise<"connected" | "disconnected"> {
  if (!optionalEnv("PINATA_JWT")) return "disconnected";
  return fetchJson("Pinata", "https://api.pinata.cloud/data/testAuthentication", { headers: authorization() }, 5_000)
    .then(() => "connected" as const)
    .catch(() => "disconnected" as const);
}

/** Uploads are private: a photo is only readable through a short-lived signed link. */
export async function uploadPrivateFile(file: Blob, name: string): Promise<string> {
  const form = new FormData();
  form.append("file", file, name);
  form.append("network", "private");
  const result = await fetchJson<{ data: { cid: string } }>(
    "Pinata",
    "https://uploads.pinata.cloud/v3/files",
    { method: "POST", headers: authorization(), body: form },
    30_000,
  );
  return result.data.cid;
}

export async function signedLink(cid: string): Promise<string> {
  const gateway = requireEnv("PINATA_GATEWAY").replace(/^https?:\/\//, "").replace(/\/+$/, "");
  const result = await fetchJson<{ data: string }>("Pinata", "https://api.pinata.cloud/v3/files/private/download_link", {
    method: "POST",
    headers: { ...authorization(), "Content-Type": "application/json" },
    body: JSON.stringify({
      url: `https://${gateway}/files/${cid}`,
      date: Math.floor(Date.now() / 1000),
      expires: 300,
      method: "GET",
    }),
  });
  return result.data;
}
