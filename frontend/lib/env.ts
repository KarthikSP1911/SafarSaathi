import { ApiError } from "./errors";

/** Server-only access to environment variables. Never import from client components. */
export function optionalEnv(name: string): string | undefined {
  return process.env[name]?.trim() || undefined;
}

export function requireEnv(name: string): string {
  const value = optionalEnv(name);
  if (!value) throw new ApiError(`${name} is not configured on the server`, 503);
  return value;
}
