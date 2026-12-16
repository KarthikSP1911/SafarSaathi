import { ZodError, type ZodType } from "zod";
import { ApiError } from "./errors";

type Context<P> = { params: Promise<P> };

/** One error shape for every route. `error` and `message` are both read by existing pages. */
export function errorResponse(message: string, status: number) {
  return Response.json({ status: "error", error: message, message }, { status });
}

export function route<P = Record<string, never>>(
  handler: (request: Request, context: Context<P>) => Promise<Response>,
) {
  return async (request: Request, context: Context<P>) => {
    try {
      return await handler(request, context);
    } catch (error) {
      if (error instanceof ApiError) return errorResponse(error.message, error.status);
      if (error instanceof ZodError) {
        const issue = error.issues[0];
        const field = issue.path.join(".");
        return errorResponse(field ? `${field}: ${issue.message}` : issue.message, 400);
      }
      console.error(error);
      return errorResponse("Internal server error", 500);
    }
  };
}

export async function readBody<T>(request: Request, schema: ZodType<T>): Promise<T> {
  const body = await request.json().catch(() => {
    throw new ApiError("Request body must be JSON");
  });
  return schema.parse(body);
}

export function readQuery<T>(request: Request, schema: ZodType<T>): T {
  return schema.parse(Object.fromEntries(new URL(request.url).searchParams));
}
