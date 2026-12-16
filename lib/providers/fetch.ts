import { ApiError } from "../errors";

/** JSON request to an upstream service. Failures become a 502 without leaking keys in the URL. */
export async function fetchJson<T = unknown>(
  service: string,
  url: string | URL,
  init: RequestInit = {},
  timeoutMs = 15_000,
): Promise<T> {
  let response: Response;
  try {
    response = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(timeoutMs), ...init });
  } catch {
    throw new ApiError(`${service} could not be reached`, 502);
  }
  if (!response.ok) {
    console.error(`${service} ${response.status}: ${(await response.text()).slice(0, 500)}`);
    throw new ApiError(`${service} request failed (${response.status})`, 502);
  }
  return response.json() as Promise<T>;
}
