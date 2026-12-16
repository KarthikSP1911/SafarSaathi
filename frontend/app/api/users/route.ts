import { z } from "zod";
import { getDb } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { findUser } from "@/lib/domain/users";
import { readBody, route } from "@/lib/http";

const body = z.object({
  username: z.string().trim().min(1).max(50),
  role: z.string().trim().min(1).max(30),
});

export const POST = route(async (request) => {
  const { username, role } = await readBody(request, body);
  const db = await getDb();
  const [created] = await db.insert(users).values({ username, role }).onConflictDoNothing().returning();
  if (created) {
    return Response.json({ message: "User created successfully", user_id: created.id }, { status: 201 });
  }
  const existing = await findUser(db, username);
  return Response.json({ message: "User already exists", user_id: existing.id });
});
