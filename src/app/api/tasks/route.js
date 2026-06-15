import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { createTaskSchema, formatZodError } from "@/lib/validation";
import { parseTaskListQuery, TASK_INCLUDE } from "@/lib/taskQuery";
import { emitTaskEvent } from "@/lib/events";
import { ok, fail } from "@/lib/apiResponse";

export async function GET(request) {
  const user = await getCurrentUser();
  if (!user) return fail("Unauthorized", 401);

  const { searchParams } = new URL(request.url);
  const { where, orderBy, page, limit, skip } = parseTaskListQuery(searchParams);
  if (searchParams.get("view") === "assigned") where.assigneeId = user.id;
  else where.userId = user.id;

  const [total, tasks] = await Promise.all([
    prisma.task.count({ where }),
    prisma.task.findMany({ where, orderBy, skip, take: limit, include: TASK_INCLUDE }),
  ]);

  return ok({
    data: tasks,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) || 1 },
  });
}

export async function POST(request) {
  const user = await getCurrentUser();
  if (!user) return fail("Unauthorized", 401);

  let body;
  try {
    body = await request.json();
  } catch {
    return fail("Invalid request body", 400);
  }

  const parsed = createTaskSchema.safeParse(body);
  if (!parsed.success) {
    return fail("Validation failed", 400, formatZodError(parsed.error));
  }

  const { title, description, status, priority, dueDate, projectId, assigneeId, tag } =
    parsed.data;

  const task = await prisma.task.create({
    data: {
      title,
      description: description || null,
      status: status || "TODO",
      priority: priority || "MEDIUM",
      dueDate: dueDate || null,
      tag: tag || null,
      projectId: projectId || null,
      assigneeId: assigneeId || null,
      userId: user.id,
      activities: { create: { action: "created", userId: user.id } },
    },
    include: TASK_INCLUDE,
  });

  emitTaskEvent(user.id, {
    type: "task",
    action: "created",
    taskId: task.id,
    origin: request.headers.get("x-client-id") || null,
  });
  return ok({ data: task }, 201);
}
