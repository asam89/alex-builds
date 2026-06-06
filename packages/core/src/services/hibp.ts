import { createHash } from "node:crypto";
import type { BreachRecord } from "../types.js";

const HIBP_API_BASE = "https://haveibeenpwned.com/api/v3";
const HIBP_PASSWORD_API = "https://api.pwnedpasswords.com";

/**
 * Check if an email appears in known data breaches via HIBP.
 * Requires an API key for the breaches endpoint.
 */
export async function checkBreaches(
  email: string,
  apiKey: string
): Promise<BreachRecord[]> {
  const response = await fetch(
    `${HIBP_API_BASE}/breachedaccount/${encodeURIComponent(email)}?truncateResponse=false`,
    {
      headers: {
        "hibp-api-key": apiKey,
        "user-agent": "SecureMe/0.1.0",
      },
    }
  );

  if (response.status === 404) return [];
  if (response.status === 429) {
    throw new Error("HIBP rate limit exceeded. Please wait and try again.");
  }
  if (!response.ok) {
    throw new Error(`HIBP API error: ${response.status} ${response.statusText}`);
  }

  const data = (await response.json()) as Array<{
    Name: string;
    Domain: string;
    BreachDate: string;
    AddedDate: string;
    PwnCount: number;
    Description: string;
    DataClasses: string[];
    IsVerified: boolean;
    IsSensitive: boolean;
  }>;

  return data.map((b) => ({
    name: b.Name,
    domain: b.Domain,
    breachDate: b.BreachDate,
    addedDate: b.AddedDate,
    pwnCount: b.PwnCount,
    description: b.Description,
    dataClasses: b.DataClasses,
    isVerified: b.IsVerified,
    isSensitive: b.IsSensitive,
  }));
}

/**
 * Check if a password has been exposed in data breaches.
 * Uses k-anonymity — only the first 5 chars of the SHA-1 hash are sent.
 * No API key required.
 */
export async function checkPassword(password: string): Promise<number> {
  const sha1 = createHash("sha1").update(password).digest("hex").toUpperCase();
  const prefix = sha1.slice(0, 5);
  const suffix = sha1.slice(5);

  const response = await fetch(`${HIBP_PASSWORD_API}/range/${prefix}`, {
    headers: { "user-agent": "SecureMe/0.1.0" },
  });

  if (!response.ok) {
    throw new Error(`HIBP password API error: ${response.status}`);
  }

  const body = await response.text();
  const lines = body.split("\n");

  for (const line of lines) {
    const [hashSuffix, count] = line.split(":");
    if (hashSuffix?.trim() === suffix) {
      return parseInt(count?.trim() ?? "0", 10);
    }
  }

  return 0;
}
