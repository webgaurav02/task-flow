import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { viewWhere, dayBounds } from "@/lib/taskQuery";
import { ok, fail } from "@/lib/apiResponse";

export async function GET(request) {
  const user = await getCurrentUser();
  if (!user) return fail("Unauthorized", 401);

  const { searchParams } = new URL(request.url);
  const view = searchParams.get("view") || "all";
  const projectId = searchParams.get("projectId");
  const userId = user.id;
  const { start, tomorrow } = dayBounds();

  const scope = view === "assigned" ? { assigneeId: userId } : { userId };
  const baseWhere = { ...scope, AND: [viewWhere(view)] };
  if (projectId) baseWhere.AND.push({ projectId });

  const [all, assigned, today, upcoming, high, done, byStatus] = await Promise.all([
    prisma.task.count({ where: { userId } }),
    prisma.task.count({ where: { assigneeId: userId } }),
    prisma.task.count({
      where: { userId, dueDate: { gte: start, lt: tomorrow }, status: { not: "DONE" } },
    }),
    prisma.task.count({
      where: { userId, dueDate: { gte: tomorrow }, status: { not: "DONE" } },
    }),
    prisma.task.count({ where: { userId, priority: "HIGH", status: { not: "DONE" } } }),
    prisma.task.count({ where: { userId, status: "DONE" } }),
    prisma.task.groupBy({ by: ["status"], where: baseWhere, _count: { _all: true } }),
  ]);

  const tabs = { all: 0, TODO: 0, IN_PROGRESS: 0, IN_REVIEW: 0, DONE: 0 };
  for (const row of byStatus) {
    tabs[row.status] = row._count._all;
    tabs.all += row._count._all;
  }

  return ok({ sidebar: { all, assigned, today, upcoming, high, done }, tabs });
}
