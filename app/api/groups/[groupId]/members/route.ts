import { z } from "zod";
import { getDb } from "@/lib/db";
import { groupMembers } from "@/lib/db/schema";
import { requireGroup } from "@/lib/domain/groups";
import { readBody, route } from "@/lib/http";

const body = z.object({
  name: z.string().trim().min(1).max(80),
  personal_budget: z.coerce.number().min(0),
});

export const POST = route<{ groupId: string }>(async (request, { params }) => {
  const input = await readBody(request, body);
  const db = await getDb();
  const { id: groupId } = await requireGroup(db, (await params).groupId);
  const id = crypto.randomUUID();
  await db.insert(groupMembers).values({ id, groupId, name: input.name, personalBudget: input.personal_budget });
  return Response.json(
    {
      status: "success",
      message: "Member added successfully",
      data: {
        id,
        name: input.name,
        personal_budget: input.personal_budget,
        remaining_budget: input.personal_budget,
        preferences: {},
        activities: [],
        expenses: [],
        payments: {},
      },
    },
    { status: 201 },
  );
});
