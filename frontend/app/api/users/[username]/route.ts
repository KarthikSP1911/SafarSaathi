import { getDb } from "@/lib/db";
import { findUser, toUserView } from "@/lib/domain/users";
import { ApiError } from "@/lib/errors";
import { route } from "@/lib/http";

export const GET = route<{ username: string }>(async (_request, { params }) => {
  const user = await findUser(await getDb(), (await params).username);
  if (!user) throw new ApiError("User not found", 404);
  return Response.json(toUserView(user));
});
