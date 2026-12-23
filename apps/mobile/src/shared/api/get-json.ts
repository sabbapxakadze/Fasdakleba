import { ApiError } from "./api-error";

// One place for "call the API and get JSON". Callers check the shape with a contract schema.
// The timeout makes an unreachable PC fail in a few seconds instead of loading forever, and every
// failure becomes an ApiError so the screen can say what happened in plain words.
export async function getJson(url: string, timeoutMs = 8000): Promise<unknown> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) throw new ApiError("http", response.status);
    return await response.json();
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(controller.signal.aborted ? "timeout" : "network");
  } finally {
    clearTimeout(timer);
  }
}
