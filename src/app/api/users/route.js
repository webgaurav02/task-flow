import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { ok, fail } from "@/lib/apiResponse";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return fail("Unauthorized", 401);

  const users = await prisma.user.findMany({
    select: { id: true, name: true },
    orderBy: { name: "asc" },
  });
  return ok({ data: users });
}
