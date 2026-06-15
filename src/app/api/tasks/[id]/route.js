import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { updateTaskSchema, formatZodError } from "@/lib/validation";
import { buildChangeDetail } from "@/lib/activity";
import { TASK_INCLUDE } from "@/lib/taskQuery";
import { emitTaskEvent } from "@/lib/events";
import { ok, fail } from "@/lib/apiResponse";

export async function GET(request, { params }) {
  const user = await getCurrentUser();
  if (!user) return fail("Unauthorized", 401);

  const { id } = await params;
  const task = await prisma.task.findUnique({ where: { id }, include: TASK_INCLUDE });

  if (!task || (task.userId !== user.id && task.assigneeId !== user.id && user.role !== "ADMIN")) {
    return fail("Task not found", 404);
  }

  return ok({ data: task });
}

export async function PATCH(request, { params }) {
  const user = await getCurrentUser();
  if (!user) return fail("Unauthorized", 401);

  const { id } = await params;

  let body;
  try {
    body = await request.json();
  } catch {
    return fail("Invalid request body", 400);
  }

  const parsed = updateTaskSchema.safeParse(body);
  if (!parsed.success) {
    return fail("Validation failed", 400, formatZodError(parsed.error));
  }

  const existing = await prisma.task.findUnique({ where: { id } });
  if (!existing || (existing.userId !== user.id && existing.assigneeId !== user.id)) {
    return fail("Task not found", 404);
  }

  const data = parsed.data;
  const updateData = {};
  for (const key of ["title", "status", "priority"]) {
    if (data[key] !== undefined) updateData[key] = data[key];
  }
  if (data.description !== undefined) updateData.description = data.description || null;
  if (data.dueDate !== undefined) updateData.dueDate = data.dueDate || null;
  if (data.tag !== undefined) updateData.tag = data.tag || null;
  if (data.projectId !== undefined) updateData.projectId = data.projectId || null;
  if (data.assigneeId !== undefined) updateData.assigneeId = data.assigneeId || null;

  const isOwner = existing.userId === user.id;
  if (!isOwner) {
    const assigneeWritable = ["status", "description", "tag"];
    for (const key of Object.keys(updateData)) {
      if (!assigneeWritable.includes(key)) delete updateData[key];
    }
  }

  if (Object.keys(updateData).length === 0) {
    return fail("No valid fields to update", 400);
  }

  const changes = buildChangeDetail(existing, updateData);

  let action = "updated";
  if (updateData.status === "DONE" && existing.status !== "DONE") action = "completed";
  if (updateData.status !== "DONE" && existing.status === "DONE") action = "reopened";

  const task = await prisma.task.update({
    where: { id },
    data: {
      ...updateData,
      ...(changes.length
        ? { activities: { create: { action, detail: changes.join("; "), userId: user.id } } }
        : {}),
    },
    include: TASK_INCLUDE,
  });

  emitTaskEvent(user.id, {
    type: "task",
    action: "updated",
    taskId: task.id,
    origin: request.headers.get("x-client-id") || null,
  });
  return ok({ data: task });
}

export async function DELETE(request, { params }) {
  const user = await getCurrentUser();
  if (!user) return fail("Unauthorized", 401);

  const { id } = await params;
  const existing = await prisma.task.findUnique({ where: { id } });

  if (!existing || existing.userId !== user.id) {
    return fail("Task not found", 404);
  }

  await prisma.task.delete({ where: { id } });
  emitTaskEvent(user.id, {
    type: "task",
    action: "deleted",
    taskId: id,
    origin: request.headers.get("x-client-id") || null,
  });
  return ok({ success: true });
}
