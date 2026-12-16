import { and, eq } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { groupMembers } from "@/lib/db/schema";
import { ApiError } from "@/lib/errors";
import { route } from "@/lib/http";

export const DELETE = route<{ groupId: string; memberId: string }>(async (_request, { params }) => {
  const { groupId, memberId } = await params;
  const removed = await (await getDb())
    .delete(groupMembers)
    .where(and(eq(groupMembers.id, memberId), eq(groupMembers.groupId, groupId)))
    .returning({ id: groupMembers.id });
  if (!removed.length) throw new ApiError("Group or member not found", 404);
  return Response.json({ status: "success", message: "Member removed successfully" });
});
