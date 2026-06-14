import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { parseTaskListQuery, TASK_INCLUDE } from "@/lib/taskQuery";
import { ok, fail } from "@/lib/apiResponse";

export async function GET(request) {
  const user = await getCurrentUser();
  if (!user) return fail("Unauthorized", 401);
  if (user.role !== "ADMIN") return fail("Forbidden", 403);

  const { searchParams } = new URL(request.url);
  const { where, orderBy, page, limit, skip } = parseTaskListQuery(searchParams);

  const [total, tasks] = await Promise.all([
    prisma.task.count({ where }),
    prisma.task.findMany({
      where,
      orderBy,
      skip,
      take: limit,
      include: {
        ...TASK_INCLUDE,
        user: { select: { id: true, name: true, email: true } },
      },
    }),
  ]);

  return ok({
    data: tasks,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) || 1 },
  });
}
