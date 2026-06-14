import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { ok, fail } from "@/lib/apiResponse";

export async function GET(request) {
  const user = await getCurrentUser();
  if (!user) return fail("Unauthorized", 401);
  if (user.role !== "ADMIN") return fail("Forbidden", 403);

  const { searchParams } = new URL(request.url);
  const search = searchParams.get("search")?.trim();

  const where = search
    ? {
        OR: [
          { name: { contains: search, mode: "insensitive" } },
          { email: { contains: search, mode: "insensitive" } },
        ],
      }
    : {};

  const users = await prisma.user.findMany({
    where,
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      createdAt: true,
      _count: { select: { tasks: true } },
    },
    orderBy: { createdAt: "asc" },
  });

  return ok({ data: users });
}
