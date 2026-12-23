// The API address comes from EXPO_PUBLIC_API_URL in apps/mobile/.env. Expo copies EXPO_PUBLIC_*
// values into the bundle at build time, so this is public config, not a secret. A missing value
// is a setup mistake: say so plainly instead of calling "undefined/api/health".
export function getApiUrl(): string {
  const url = process.env.EXPO_PUBLIC_API_URL;
  if (!url) {
    throw new Error(
      "EXPO_PUBLIC_API_URL is not set. Copy apps/mobile/.env.example to .env.",
    );
  }
  return url.replace(/\/+$/, "");
}
