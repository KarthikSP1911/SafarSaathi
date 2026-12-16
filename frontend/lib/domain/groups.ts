import { asc, eq } from "drizzle-orm";
import type { Db } from "../db";
import { activities, expenses, groupMembers, groups } from "../db/schema";
import { ApiError } from "../errors";

type Group = typeof groups.$inferSelect;

/** Balances are derived from expenses on read, so they cannot drift out of step. */
export async function toGroupView(db: Db, group: Group) {
  const [members, spent, planned] = await Promise.all([
    db.select().from(groupMembers).where(eq(groupMembers.groupId, group.id)).orderBy(asc(groupMembers.createdAt)),
    db.select().from(expenses).where(eq(expenses.groupId, group.id)).orderBy(asc(expenses.createdAt)),
    db.select().from(activities).where(eq(activities.groupId, group.id)).orderBy(asc(activities.createdAt)),
  ]);
  const totalSpent = spent.reduce((sum, e) => sum + e.amount, 0);

  return {
    id: group.id,
    name: group.name,
    total_budget: group.totalBudget,
    remaining_budget: group.totalBudget - totalSpent,
    total_spent: totalSpent,
    leader_id: group.leaderId,
    members: members.map((m) => {
      const mine = spent.filter((e) => m.id in e.splits);
      return {
        id: m.id,
        name: m.name,
        personal_budget: m.personalBudget,
        remaining_budget: m.personalBudget - mine.reduce((sum, e) => sum + e.splits[m.id], 0),
        preferences: {},
        activities: planned.filter((a) => a.participants.includes(m.id)).map((a) => a.id),
        expenses: mine.map((e) => ({ expense_id: e.id, share: e.splits[m.id], description: e.description })),
        payments: Object.fromEntries(mine.map((e) => [e.id, false])),
      };
    }),
    expenses: spent.map((e) => toExpenseView(e)),
    activities: planned.map((a) => toActivityView(a)),
  };
}

export const toExpenseView = (e: typeof expenses.$inferSelect) => ({
  id: e.id,
  amount: e.amount,
  description: e.description,
  paid_by: e.paidBy,
  splits: e.splits,
  date: e.createdAt.toISOString(),
  status: e.status,
});

export const toActivityView = (a: typeof activities.$inferSelect) => ({
  id: a.id,
  name: a.name,
  cost: a.cost,
  participants: a.participants,
  activity_type: a.activityType,
  date: a.createdAt.toISOString(),
  status: a.status,
});

export async function requireGroup(db: Db, id: string) {
  const [group] = await db.select().from(groups).where(eq(groups.id, id)).limit(1);
  if (!group) throw new ApiError("Group not found", 404);
  return group;
}

export const memberIds = async (db: Db, groupId: string) =>
  (
    await db
      .select({ id: groupMembers.id })
      .from(groupMembers)
      .where(eq(groupMembers.groupId, groupId))
      .orderBy(asc(groupMembers.createdAt))
  ).map((m) => m.id);

export function splitExpense(
  amount: number,
  members: string[],
  type: "equal" | "custom",
  custom?: Record<string, number>,
): Record<string, number> {
  if (!members.length) throw new ApiError("Cannot add expense: No members in the group to split with.");
  if (type === "equal") return Object.fromEntries(members.map((id) => [id, amount / members.length]));

  const total = Object.values(custom ?? {}).reduce((sum, share) => sum + share, 0);
  if (!custom || Math.abs(total - amount) > 0.01) {
    throw new ApiError("Invalid custom splits: Sum of splits must equal total amount.");
  }
  const unknown = Object.keys(custom).find((id) => !members.includes(id));
  if (unknown) throw new ApiError(`Invalid member ID in custom splits: ${unknown}`);
  return custom;
}
