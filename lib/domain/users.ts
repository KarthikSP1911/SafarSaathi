import { eq, sql } from "drizzle-orm";
import type { Db } from "../db";
import { users } from "../db/schema";

export function toUserView(user: typeof users.$inferSelect) {
  return {
    id: user.id,
    username: user.username,
    role: user.role,
    points: user.points,
    home_lat: user.homeLat,
    home_lon: user.homeLon,
  };
}

export async function findUser(db: Db, username: string) {
  const [user] = await db.select().from(users).where(eq(users.username, username)).limit(1);
  return user;
}

/** No-op for unknown usernames, matching the Python behaviour. */
export async function addPoints(db: Db, username: string, points: number) {
  if (points <= 0) return;
  await db
    .update(users)
    .set({ points: sql`${users.points} + ${points}` })
    .where(eq(users.username, username));
}
