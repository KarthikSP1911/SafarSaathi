import { eq } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { groups } from "@/lib/db/schema";
import { requireGroup, toGroupView } from "@/lib/domain/groups";
import { route } from "@/lib/http";

export const GET = route<{ groupId: string }>(async (_request, { params }) => {
  const db = await getDb();
  const group = await requireGroup(db, (await params).groupId);
  return Response.json({ status: "success", data: await toGroupView(db, group) });
});

export const DELETE = route<{ groupId: string }>(async (_request, { params }) => {
  const db = await getDb();
  const { id } = await requireGroup(db, (await params).groupId);
  await db.delete(groups).where(eq(groups.id, id));
  return Response.json({ status: "success", message: "Group deleted successfully" });
});
