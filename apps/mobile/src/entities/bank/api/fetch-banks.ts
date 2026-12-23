import { banksResponseSchema, type BanksResponse } from "@fasdakleba/contracts";

import { getJson } from "@/shared/api/get-json";

// GET /api/v1/banks: every bank with its card products, checked against the shared contract.
// No user data is sent. Which cards the user has never goes in this request.
export async function fetchBanks(baseUrl: string): Promise<BanksResponse> {
  return banksResponseSchema.parse(await getJson(`${baseUrl}/api/v1/banks`));
}
