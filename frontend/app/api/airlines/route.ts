import { aviationResponse, airlineSearch } from "@/lib/domain/flights";
import { route } from "@/lib/http";

export const GET = route((request) => aviationResponse(request, "airlines", airlineSearch));
