import { desc, eq } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { bookings } from "@/lib/db/schema";
import { route } from "@/lib/http";

export const GET = route<{ username: string }>(async (_request, { params }) => {
  const rows = await (await getDb())
    .select()
    .from(bookings)
    .where(eq(bookings.username, (await params).username))
    .orderBy(desc(bookings.createdAt));
  return Response.json({
    count: rows.length,
    tickets: rows.map((b) => ({ ticket_id: b.id, place: b.place, booked_at: b.createdAt.toISOString() })),
  });
});
