import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { updateUserSchema, formatZodError } from "@/lib/validation";
import { ok, fail } from "@/lib/apiResponse";

const SAFE = { id: true, name: true, email: true, role: true, createdAt: true };

export async function PATCH(request, { params }) {
  const user = await getCurrentUser();
  if (!user) return fail("Unauthorized", 401);
  if (user.role !== "ADMIN") return fail("Forbidden", 403);

  const { id } = await params;

  let body;
  try {
    body = await request.json();
  } catch {
    return fail("Invalid request body", 400);
  }

  const parsed = updateUserSchema.safeParse(body);
  if (!parsed.success) return fail("Validation failed", 400, formatZodError(parsed.error));
  const data = parsed.data;
  if (Object.keys(data).length === 0) return fail("No valid fields to update", 400);

  const target = await prisma.user.findUnique({ where: { id } });
  if (!target) return fail("User not found", 404);

  if (data.role === "USER" && target.role === "ADMIN") {
    const admins = await prisma.user.count({ where: { role: "ADMIN" } });
    if (admins <= 1) return fail("Can’t remove the last admin", 400);
  }

  const updated = await prisma.user.update({ where: { id }, data, select: SAFE });
  return ok({ data: updated });
}

export async function DELETE(request, { params }) {
  const user = await getCurrentUser();
  if (!user) return fail("Unauthorized", 401);
  if (user.role !== "ADMIN") return fail("Forbidden", 403);

  const { id } = await params;
  if (id === user.id) return fail("You can’t delete your own account", 400);

  const target = await prisma.user.findUnique({ where: { id } });
  if (!target) return fail("User not found", 404);

  if (target.role === "ADMIN") {
    const admins = await prisma.user.count({ where: { role: "ADMIN" } });
    if (admins <= 1) return fail("Can’t delete the last admin", 400);
  }

  await prisma.user.delete({ where: { id } });
  return ok({ success: true });
}
