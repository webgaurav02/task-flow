import { describe, it, expect } from "vitest";
import { signupSchema, createTaskSchema, updateUserSchema } from "./validation";

describe("signupSchema", () => {
  it("accepts a valid signup and normalizes the email", () => {
    const result = signupSchema.safeParse({
      name: "Jane",
      email: "JANE@Example.com ",
      password: "secret123",
    });
    expect(result.success).toBe(true);
    expect(result.data.email).toBe("jane@example.com");
  });

  it("rejects a password shorter than 6 characters", () => {
    const result = signupSchema.safeParse({
      name: "Jane",
      email: "jane@example.com",
      password: "123",
    });
    expect(result.success).toBe(false);
  });

  it("rejects an invalid email", () => {
    const result = signupSchema.safeParse({
      name: "Jane",
      email: "not-an-email",
      password: "secret123",
    });
    expect(result.success).toBe(false);
  });
});

describe("createTaskSchema", () => {
  it("requires a non-empty title", () => {
    expect(createTaskSchema.safeParse({ title: "   " }).success).toBe(false);
  });

  it("coerces a due date string into a Date", () => {
    const result = createTaskSchema.safeParse({ title: "Test", dueDate: "2026-06-20" });
    expect(result.success).toBe(true);
    expect(result.data.dueDate).toBeInstanceOf(Date);
  });

  it("treats an empty due date as null", () => {
    const result = createTaskSchema.safeParse({ title: "Test", dueDate: "" });
    expect(result.success).toBe(true);
    expect(result.data.dueDate).toBeNull();
  });

  it("rejects an unknown status value", () => {
    expect(createTaskSchema.safeParse({ title: "Test", status: "ARCHIVED" }).success).toBe(false);
  });
});

describe("updateUserSchema", () => {
  it("accepts a valid role", () => {
    expect(updateUserSchema.safeParse({ role: "ADMIN" }).success).toBe(true);
    expect(updateUserSchema.safeParse({ role: "USER" }).success).toBe(true);
  });

  it("rejects an unknown role", () => {
    expect(updateUserSchema.safeParse({ role: "MODERATOR" }).success).toBe(false);
  });
});
