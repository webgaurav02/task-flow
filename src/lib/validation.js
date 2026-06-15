import { z } from "zod";

export const STATUSES = ["TODO", "IN_PROGRESS", "IN_REVIEW", "DONE"];
export const PRIORITIES = ["LOW", "MEDIUM", "HIGH"];
export const ROLES = ["USER", "ADMIN"];

export const updateUserSchema = z.object({
  role: z.enum(ROLES).optional(),
  name: z.string().trim().min(1, "Name is required").max(80).optional(),
});

export const signupSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(80),
  email: z.string().trim().toLowerCase().email("Enter a valid email"),
  password: z.string().min(6, "Password must be at least 6 characters").max(100),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email"),
  password: z.string().min(1, "Password is required"),
});

const dueDate = z
  .preprocess(
    (v) => (v === "" || v == null ? null : v),
    z.coerce.date().nullable()
  )
  .optional();

const optionalId = z
  .preprocess((v) => (v === "" || v == null ? null : v), z.string().uuid().nullable())
  .optional();

const optionalTag = z
  .preprocess(
    (v) => (v === "" || v == null ? null : v),
    z.string().trim().max(40).nullable()
  )
  .optional();

export const createTaskSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(150),
  description: z.string().trim().max(2000).nullable().optional(),
  status: z.enum(STATUSES).optional(),
  priority: z.enum(PRIORITIES).optional(),
  dueDate,
  projectId: optionalId,
  assigneeId: optionalId,
  tag: optionalTag,
});

export const updateTaskSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(150).optional(),
  description: z.string().trim().max(2000).nullable().optional(),
  status: z.enum(STATUSES).optional(),
  priority: z.enum(PRIORITIES).optional(),
  dueDate,
  projectId: optionalId,
  assigneeId: optionalId,
  tag: optionalTag,
});

export function formatZodError(error) {
  return error.issues.map((issue) => ({
    field: issue.path.join("."),
    message: issue.message,
  }));
}
