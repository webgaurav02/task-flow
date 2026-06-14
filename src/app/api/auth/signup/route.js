import prisma from "@/lib/prisma";
import { signupSchema, formatZodError } from "@/lib/validation";
import { hashPassword, signToken, setAuthCookie } from "@/lib/auth";
import { ok, fail } from "@/lib/apiResponse";

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return fail("Invalid request body", 400);
  }

  const parsed = signupSchema.safeParse(body);
  if (!parsed.success) {
    return fail("Validation failed", 400, formatZodError(parsed.error));
  }

  const { name, email, password } = parsed.data;

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return fail("An account with this email already exists", 409);
  }

  const user = await prisma.user.create({
    data: { name, email, password: await hashPassword(password) },
    select: { id: true, email: true, name: true, role: true, createdAt: true },
  });

  await setAuthCookie(signToken(user));

  return ok({ user }, 201);
}
