import { healthResponseSchema, type HealthResponse } from "@fasdakleba/contracts";

import { getJson } from "./get-json";

// Calls GET /api/health and checks the answer against the shared contract. Without the check a
// wrong server (or a drifted response) would look like success.
export async function fetchHealth(
  baseUrl: string,
  timeoutMs = 8000,
): Promise<HealthResponse> {
  return healthResponseSchema.parse(await getJson(`${baseUrl}/api/health`, timeoutMs));
}
