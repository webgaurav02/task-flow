import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { ok, fail } from "@/lib/apiResponse";

export async function GET(request, { params }) {
  const user = await getCurrentUser();
  if (!user) return fail("Unauthorized", 401);

  const { id } = await params;
  const task = await prisma.task.findUnique({ where: { id } });

  if (!task || (task.userId !== user.id && user.role !== "ADMIN")) {
    return fail("Task not found", 404);
  }

  const activities = await prisma.activityLog.findMany({
    where: { taskId: id },
    orderBy: { createdAt: "desc" },
  });

  return ok({ data: activities });
}
