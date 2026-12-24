/**
 * Offers carry a source link that the app opens when tapped. The contract only checks that the
 * text is a URL, which would also accept `javascript:` or `data:` links. Open only plain https
 * links, and none with a user name or password in them (a common phishing trick).
 */
export function isSafeSourceUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && url.username === "" && url.password === "";
  } catch {
    return false;
  }
}
