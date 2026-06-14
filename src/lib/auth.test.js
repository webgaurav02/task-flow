import { describe, it, expect, beforeAll, vi } from "vitest";
import jwt from "jsonwebtoken";

vi.mock("next/headers", () => ({ cookies: vi.fn() }));
vi.mock("./prisma", () => ({ default: {} }));

import { hashPassword, comparePassword, signToken } from "./auth";

beforeAll(() => {
  process.env.JWT_SECRET = "test_secret";
});

describe("password hashing", () => {
  it("does not store the plaintext password", async () => {
    const hash = await hashPassword("secret123");
    expect(hash).not.toBe("secret123");
    expect(hash.length).toBeGreaterThan(20);
  });

  it("verifies a correct password and rejects a wrong one", async () => {
    const hash = await hashPassword("secret123");
    expect(await comparePassword("secret123", hash)).toBe(true);
    expect(await comparePassword("wrongpass", hash)).toBe(false);
  });
});

describe("signToken", () => {
  it("issues a verifiable token carrying the user id and role", () => {
    const token = signToken({ id: "user-1", role: "ADMIN" });
    const decoded = jwt.verify(token, "test_secret");
    expect(decoded.id).toBe("user-1");
    expect(decoded.role).toBe("ADMIN");
  });
});
