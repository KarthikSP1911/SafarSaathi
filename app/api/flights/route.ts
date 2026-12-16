import { aviationResponse, airportPair } from "@/lib/domain/flights";
import { route } from "@/lib/http";

export const GET = route((request) => aviationResponse(request, "flights", airportPair));
