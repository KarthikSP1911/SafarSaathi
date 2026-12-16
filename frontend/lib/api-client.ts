/** Every browser call goes to this app's own route handlers. */
export function apiUrl(path: string): string {
  return `/api/${path.replace(/^\/+/, "").replace(/^api\//, "")}`;
}
