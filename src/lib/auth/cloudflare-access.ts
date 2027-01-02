import { headers } from "next/headers";

/**
 * Zero-dependency cryptographic verifier for Cloudflare Zero Trust Access.
 *
 * When both `CF_ACCESS_TEAM_DOMAIN` (e.g. `sahityaniketan.cloudflareaccess.com`)
 * and `CF_ACCESS_AUD` (the Application Audience tag from Cloudflare Zero Trust)
 * are configured, every protected admin request / server action MUST carry a
 * valid RS256 `Cf-Access-Jwt-Assertion` header signed by Cloudflare.
 *
 * If those env vars are unset (local development or before Cloudflare Access
 * is wired up), verification is skipped cleanly so you never lock yourself out.
 */

interface JwkKey {
  kid?: string;
  kty: string;
  n?: string;
  e?: string;
  alg?: string;
  use?: string;
}

interface JwksCache {
  keys: JwkKey[];
  teamDomain: string;
  fetchedAt: number;
}

export interface CloudflareAccessResult {
  enabled: boolean;
  ok: boolean;
  email?: string;
  reason?: string;
}

const JWKS_TTL_MS = 10 * 60 * 1000;
const CLOCK_SKEW_SEC = 30;
let jwksCache: JwksCache | null = null;

function normalizeTeamDomain(raw: string): string {
  return raw
    .trim()
    .replace(/^https?:\/\//i, "")
    .replace(/\/+$/, "")
    .toLowerCase();
}

function getConfig() {
  const rawDomain = process.env.CF_ACCESS_TEAM_DOMAIN?.trim() || "";
  const aud = process.env.CF_ACCESS_AUD?.trim() || "";
  const allowedEmails = (process.env.CF_ACCESS_ALLOWED_EMAILS || "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);

  if (!rawDomain || !aud) {
    return null;
  }

  return {
    teamDomain: normalizeTeamDomain(rawDomain),
    aud,
    allowedEmails,
  };
}

function base64UrlToBytes(input: string): Uint8Array<ArrayBuffer> {
  const padded = input.replace(/-/g, "+").replace(/_/g, "/");
  const padLen = (4 - (padded.length % 4)) % 4;
  const base64 = padded + "=".repeat(padLen);
  const binary = atob(base64);
  const buf = new ArrayBuffer(binary.length);
  const out = new Uint8Array(buf);
  for (let i = 0; i < binary.length; i += 1) {
    out[i] = binary.charCodeAt(i);
  }
  return out;
}

function decodeJsonSegment<T>(segment: string): T | null {
  try {
    const bytes = base64UrlToBytes(segment);
    return JSON.parse(new TextDecoder().decode(bytes)) as T;
  } catch {
    return null;
  }
}

async function fetchJwks(teamDomain: string, forceRefresh = false): Promise<JwkKey[]> {
  const now = Date.now();
  if (
    !forceRefresh &&
    jwksCache &&
    jwksCache.teamDomain === teamDomain &&
    now - jwksCache.fetchedAt < JWKS_TTL_MS
  ) {
    return jwksCache.keys;
  }

  const res = await fetch(`https://${teamDomain}/cdn-cgi/access/certs`, {
    cache: "no-store",
    signal: AbortSignal.timeout(5000),
  });
  if (!res.ok) {
    throw new Error(`Cloudflare JWKS fetch failed (${res.status})`);
  }
  const body = (await res.json()) as { keys?: JwkKey[] };
  const keys = Array.isArray(body.keys) ? body.keys : [];
  jwksCache = { keys, teamDomain, fetchedAt: now };
  return keys;
}

async function verifySignature(
  signingInput: string,
  signatureB64: string,
  jwk: JwkKey
): Promise<boolean> {
  const key = await crypto.subtle.importKey(
    "jwk",
    jwk,
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
    false,
    ["verify"]
  );
  const data = new TextEncoder().encode(signingInput);
  const sig = base64UrlToBytes(signatureB64);
  return crypto.subtle.verify("RSASSA-PKCS1-v1_5", key, sig, data);
}

/**
 * Verifies a `Cf-Access-Jwt-Assertion` token value directly.
 */
export async function verifyCloudflareAccessToken(
  token: string | null | undefined
): Promise<CloudflareAccessResult> {
  const config = getConfig();
  if (!config) {
    return { enabled: false, ok: true };
  }

  if (!token) {
    return { enabled: true, ok: false, reason: "Missing Cloudflare Access assertion" };
  }

  const parts = token.split(".");
  if (parts.length !== 3) {
    return { enabled: true, ok: false, reason: "Malformed access token" };
  }

  const [headerB64, payloadB64, sigB64] = parts;
  const header = decodeJsonSegment<{ alg?: string; kid?: string }>(headerB64);
  const payload = decodeJsonSegment<{
    iss?: string;
    aud?: string | string[];
    exp?: number;
    nbf?: number;
    email?: string;
  }>(payloadB64);

  if (!header || !payload) {
    return { enabled: true, ok: false, reason: "Unreadable access token" };
  }

  if (header.alg !== "RS256") {
    return { enabled: true, ok: false, reason: "Unsupported signing algorithm" };
  }

  const expectedIssuer = `https://${config.teamDomain}`;
  if ((payload.iss || "").replace(/\/+$/, "").toLowerCase() !== expectedIssuer) {
    return { enabled: true, ok: false, reason: "Invalid token issuer" };
  }

  const audList = Array.isArray(payload.aud) ? payload.aud : [payload.aud].filter(Boolean);
  if (!audList.includes(config.aud)) {
    return { enabled: true, ok: false, reason: "Invalid token audience" };
  }

  const nowSec = Math.floor(Date.now() / 1000);
  if (typeof payload.exp !== "number" || payload.exp + CLOCK_SKEW_SEC < nowSec) {
    return { enabled: true, ok: false, reason: "Access token expired" };
  }
  if (typeof payload.nbf === "number" && payload.nbf - CLOCK_SKEW_SEC > nowSec) {
    return { enabled: true, ok: false, reason: "Access token not yet valid" };
  }

  try {
    let keys = await fetchJwks(config.teamDomain);
    let jwk = keys.find((k) => k.kty === "RSA" && (!header.kid || k.kid === header.kid));

    // Handle Cloudflare key rotation once cleanly
    if (!jwk) {
      keys = await fetchJwks(config.teamDomain, true);
      jwk = keys.find((k) => k.kty === "RSA" && (!header.kid || k.kid === header.kid));
    }
    if (!jwk) {
      return { enabled: true, ok: false, reason: "Matching Cloudflare signing key not found" };
    }

    const valid = await verifySignature(`${headerB64}.${payloadB64}`, sigB64, jwk);
    if (!valid) {
      return { enabled: true, ok: false, reason: "Invalid token signature" };
    }
  } catch (err) {
    console.error("Cloudflare Access JWT verification error:", err);
    return { enabled: true, ok: false, reason: "Unable to verify Cloudflare Access token" };
  }

  const email = (payload.email || "").trim().toLowerCase();
  if (config.allowedEmails.length > 0 && (!email || !config.allowedEmails.includes(email))) {
    return { enabled: true, ok: false, reason: "Email not on admin allowlist" };
  }

  return { enabled: true, ok: true, email: email || undefined };
}

/**
 * Verifies the incoming request headers inside Next.js Server Actions / Route Handlers.
 */
export async function verifyCloudflareAccessHeaders(): Promise<CloudflareAccessResult> {
  const config = getConfig();
  if (!config) {
    return { enabled: false, ok: true };
  }
  const h = await headers();
  return verifyCloudflareAccessToken(h.get("cf-access-jwt-assertion"));
}
