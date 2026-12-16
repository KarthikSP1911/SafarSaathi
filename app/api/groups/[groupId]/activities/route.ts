import { z } from "zod";
import { getDb } from "@/lib/db";
import { activities } from "@/lib/db/schema";
import { memberIds, requireGroup, toActivityView } from "@/lib/domain/groups";
import { ApiError } from "@/lib/errors";
import { readBody, route } from "@/lib/http";

const body = z.object({
  name: z.string().trim().min(1).max(100),
  cost: z.coerce.number().min(0),
  participants: z.array(z.string()),
  activity_type: z.string().trim().min(1).max(50),
});

export const POST = route<{ groupId: string }>(async (request, { params }) => {
  const input = await readBody(request, body);
  const db = await getDb();
  const { id: groupId } = await requireGroup(db, (await params).groupId);
  const members = await memberIds(db, groupId);
  const participants = input.participants
    .map((id) => (id === "current_user" ? members[0] : id))
    .filter((id) => members.includes(id));
  if (input.participants.length && !participants.length) {
    throw new ApiError("No valid participants found for the activity.");
  }

  const [activity] = await db
    .insert(activities)
    .values({
      id: crypto.randomUUID(),
      groupId,
      name: input.name,
      cost: input.cost,
      participants,
      activityType: input.activity_type,
    })
    .returning();
  return Response.json(
    { status: "success", message: "Activity added successfully", data: toActivityView(activity) },
    { status: 201 },
  );
});
