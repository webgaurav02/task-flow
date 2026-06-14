import prisma from "@/lib/prisma";
import { loginSchema, formatZodError } from "@/lib/validation";
import { comparePassword, signToken, setAuthCookie } from "@/lib/auth";
import { ok, fail } from "@/lib/apiResponse";

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return fail("Invalid request body", 400);
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return fail("Validation failed", 400, formatZodError(parsed.error));
  }

  const { email, password } = parsed.data;

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !(await comparePassword(password, user.password))) {
    return fail("Invalid email or password", 401);
  }

  await setAuthCookie(signToken(user));

  const { password: _password, ...safeUser } = user;
  return ok({ user: safeUser });
}
