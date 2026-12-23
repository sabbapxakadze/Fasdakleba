import { healthResponseSchema, type HealthResponse } from "@fasdakleba/contracts";

// Calls GET /api/health and checks the answer against the shared contract. Without the check a
// wrong server (or a drifted response) would look like success. The timeout makes an unreachable
// PC fail in a few seconds with a message, instead of a screen that waits forever.
export async function fetchHealth(
  baseUrl: string,
  timeoutMs = 8000,
): Promise<HealthResponse> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(`${baseUrl}/api/health`, { signal: controller.signal });
    if (!response.ok) {
      throw new Error(`API answered HTTP ${response.status}`);
    }
    return healthResponseSchema.parse(await response.json());
  } finally {
    clearTimeout(timer);
  }
}
