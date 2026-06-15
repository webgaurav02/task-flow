import { DeleteObjectCommand } from "@aws-sdk/client-s3";
import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { r2, R2_BUCKET, publicUrl } from "@/lib/r2";
import { ok, fail } from "@/lib/apiResponse";
import { emitTaskEvent } from "@/lib/events";

export async function GET(request, { params }) {
  const user = await getCurrentUser();
  if (!user) return fail("Unauthorized", 401);

  const { id, attachmentId } = await params;
  const att = await prisma.attachment.findUnique({
    where: { id: attachmentId },
    include: { task: { select: { userId: true, assigneeId: true } } },
  });

  if (!att || att.taskId !== id) return fail("Not found", 404);
  if (att.task.userId !== user.id && att.task.assigneeId !== user.id && user.role !== "ADMIN") {
    return fail("Not found", 404);
  }

  return Response.redirect(publicUrl(att.key), 302);
}

export async function DELETE(request, { params }) {
  const user = await getCurrentUser();
  if (!user) return fail("Unauthorized", 401);

  const { id, attachmentId } = await params;
  const att = await prisma.attachment.findUnique({
    where: { id: attachmentId },
    include: { task: { select: { userId: true } } },
  });

  if (!att || att.taskId !== id) return fail("Not found", 404);
  if (att.task.userId !== user.id) return fail("Not found", 404);

  await r2.send(new DeleteObjectCommand({ Bucket: R2_BUCKET, Key: att.key }));
  await prisma.attachment.delete({ where: { id: attachmentId } });

  emitTaskEvent(user.id, {
    type: "attachment",
    taskId: id,
    action: "removed",
    origin: request.headers.get("x-client-id") || null,
  });
  return ok({ success: true });
}
