import { SignJWT } from "jose";
import { beforeAll, describe, expect, it } from "vitest";
import { createSessionToken, verifySessionToken } from "./token";

beforeAll(() => {
  process.env.AUTH_SECRET = "test-secret-that-is-at-least-32-characters-long";
});

describe("session token", () => {
  it("round-trips the payload", async () => {
    const token = await createSessionToken({ sub: "user_1", role: "EDITOR" });
    expect(await verifySessionToken(token)).toEqual({ sub: "user_1", role: "EDITOR" });
  });

  it("rejects a tampered token", async () => {
    const token = await createSessionToken({ sub: "user_1", role: "AUTHOR" });
    const [header, , signature] = token.split(".");
    const forged = Buffer.from(JSON.stringify({ sub: "user_1", role: "ADMIN", exp: 9999999999 })).toString(
      "base64url",
    );
    expect(await verifySessionToken(`${header}.${forged}.${signature}`)).toBeNull();
  });

  it("rejects a token signed with another secret", async () => {
    const other = await new SignJWT({ role: "ADMIN" })
      .setProtectedHeader({ alg: "HS256" })
      .setSubject("user_1")
      .setExpirationTime("1h")
      .sign(new TextEncoder().encode("another-secret-that-is-also-32-characters"));
    expect(await verifySessionToken(other)).toBeNull();
  });

  it("rejects an expired token", async () => {
    const token = await createSessionToken({ sub: "user_1", role: "ADMIN" }, -10);
    expect(await verifySessionToken(token)).toBeNull();
  });

  it("rejects garbage", async () => {
    expect(await verifySessionToken("not-a-token")).toBeNull();
  });
});
