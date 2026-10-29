import { jwtVerify, SignJWT } from "jose";

// Pure session-token helpers, shared by the proxy and server code.

export const SESSION_COOKIE = "nc_session";
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7;

export const ROLES = ["ADMIN", "EDITOR", "AUTHOR"] as const;
export type SessionRole = (typeof ROLES)[number];

export type SessionPayload = { sub: string; role: SessionRole };

function getSecret(): Uint8Array {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("AUTH_SECRET must be set to at least 32 characters (see .env.example)");
  }
  return new TextEncoder().encode(secret);
}

export async function createSessionToken(
  payload: SessionPayload,
  maxAgeSeconds = SESSION_MAX_AGE_SECONDS,
): Promise<string> {
  return new SignJWT({ role: payload.role })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.sub)
    .setIssuedAt()
    .setExpirationTime(`${maxAgeSeconds}s`)
    .sign(getSecret());
}

export async function verifySessionToken(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecret(), { algorithms: ["HS256"] });
    const role = payload.role;
    if (typeof payload.sub !== "string" || !ROLES.includes(role as SessionRole)) return null;
    return { sub: payload.sub, role: role as SessionRole };
  } catch {
    return null;
  }
}
