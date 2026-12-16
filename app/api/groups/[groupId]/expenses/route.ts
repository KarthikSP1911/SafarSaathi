import { z } from "zod";
import { getDb } from "@/lib/db";
import { expenses } from "@/lib/db/schema";
import { memberIds, requireGroup, splitExpense, toExpenseView } from "@/lib/domain/groups";
import { readBody, route } from "@/lib/http";

const body = z.object({
  amount: z.coerce.number().positive(),
  description: z.string().trim().min(1).max(300),
  paid_by: z.string().trim().min(1).max(80),
  split_type: z.enum(["equal", "custom"]).default("equal"),
  custom_splits: z.record(z.string(), z.number()).optional(),
});

export const POST = route<{ groupId: string }>(async (request, { params }) => {
  const input = await readBody(request, body);
  const db = await getDb();
  const { id: groupId } = await requireGroup(db, (await params).groupId);
  const splits = splitExpense(input.amount, await memberIds(db, groupId), input.split_type, input.custom_splits);
  const [expense] = await db
    .insert(expenses)
    .values({
      id: crypto.randomUUID(),
      groupId,
      amount: input.amount,
      description: input.description,
      paidBy: input.paid_by,
      splits,
    })
    .returning();
  return Response.json(
    { status: "success", message: "Expense added successfully", data: toExpenseView(expense) },
    { status: 201 },
  );
});
