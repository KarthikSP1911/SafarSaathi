import { and, eq } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { memories } from "@/lib/db/schema";
import { ApiError } from "@/lib/errors";
import { route } from "@/lib/http";
import { signedLink } from "@/lib/providers/pinata";

export const GET = route<{ username: string; id: string }>(async (_request, { params }) => {
  const { username, id } = await params;
  const memoryId = Number(id);
  const [memory] = Number.isSafeInteger(memoryId)
    ? await (await getDb())
        .select()
        .from(memories)
        .where(and(eq(memories.id, memoryId), eq(memories.username, username)))
    : [];
  if (!memory) throw new ApiError("Memory not found", 404);
  return Response.json({ access_link: await signedLink(memory.ipfsCid) });
});
