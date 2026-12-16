import { AIRPORTS } from "@/lib/domain/carbon";

export function GET() {
  return Response.json({
    airports: AIRPORTS,
    note: "These coordinates are used for automatic flight distance calculation",
  });
}
