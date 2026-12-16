/** Call a route handler the way Next.js would. */
type Handler = (request: Request, context: { params: Promise<never> }) => Response | Promise<Response>;

export async function call(
  handler: Handler,
  url: string,
  options: { body?: unknown; params?: Record<string, string>; method?: string } = {},
) {
  const { body, params = {}, method = body === undefined ? "GET" : "POST" } = options;
  const request = new Request(`http://test${url}`, {
    method,
    headers: body === undefined ? undefined : { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const response = await handler(request, { params: Promise.resolve(params) as Promise<never> });
  const type = response.headers.get("content-type") ?? "";
  return {
    status: response.status,
    body: type.includes("json") ? await response.json() : await response.arrayBuffer(),
  };
}
