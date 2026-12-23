import { offersResponseSchema, type OffersResponse } from "@fasdakleba/contracts";

import { getJson } from "@/shared/api/get-json";

// GET /api/v1/offers, checked against the shared contract. The first page only for now (the API
// default is 50); "my cards" filtering and paging come in later slices.
export async function fetchOffers(baseUrl: string): Promise<OffersResponse> {
  return offersResponseSchema.parse(await getJson(`${baseUrl}/api/v1/offers`));
}
