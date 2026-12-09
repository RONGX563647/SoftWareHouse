import { randomBytes, scryptSync } from "node:crypto";
import { describe, expect, it } from "vitest";
import { verifyPassword } from "./password";

function hash(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const derived = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

describe("verifyPassword", () => {
  it("accepts the correct password", () => {
    expect(verifyPassword("demo123", hash("demo123"))).toBe(true);
  });

  it("rejects a wrong password", () => {
    expect(verifyPassword("demo124", hash("demo123"))).toBe(false);
  });

  it("is case sensitive", () => {
    expect(verifyPassword("Demo123", hash("demo123"))).toBe(false);
  });

  it("rejects malformed stored values", () => {
    expect(verifyPassword("demo123", "")).toBe(false);
    expect(verifyPassword("demo123", "no-colon")).toBe(false);
    expect(verifyPassword("demo123", "salt:")).toBe(false);
    expect(verifyPassword("demo123", ":key")).toBe(false);
  });

  it("rejects a truncated hash instead of throwing", () => {
    const stored = hash("demo123");
    const [salt] = stored.split(":");
    expect(verifyPassword("demo123", `${salt}:deadbeef`)).toBe(false);
  });

  it("uses a per-hash random salt", () => {
    expect(hash("demo123")).not.toBe(hash("demo123"));
  });
});
