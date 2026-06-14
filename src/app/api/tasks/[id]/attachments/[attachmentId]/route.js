import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { ok, fail } from "@/lib/apiResponse";
import { emitTaskEvent } from "@/lib/events";

const INLINE_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/gif",
  "image/webp",
  "application/pdf",
]);

export async function GET(request, { params }) {
  const user = await getCurrentUser();
  if (!user) return fail("Unauthorized", 401);

  const { id, attachmentId } = await params;
  const att = await prisma.attachment.findUnique({
    where: { id: attachmentId },
    include: { task: { select: { userId: true } } },
  });

  if (!att || att.taskId !== id) return fail("Not found", 404);
  if (att.task.userId !== user.id && user.role !== "ADMIN") return fail("Not found", 404);

  const inline = INLINE_TYPES.has(att.mimeType);
  const contentType = inline ? att.mimeType : "application/octet-stream";
  const disposition = inline ? "inline" : "attachment";

  return new Response(new Uint8Array(att.data), {
    headers: {
      "Content-Type": contentType,
      "Content-Disposition": `${disposition}; filename="${encodeURIComponent(att.filename)}"`,
      "Content-Length": String(att.size),
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'; sandbox",
      "Cache-Control": "private, max-age=0",
    },
  });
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

  await prisma.attachment.delete({ where: { id: attachmentId } });
  emitTaskEvent(user.id, {
    type: "attachment",
    taskId: id,
    action: "removed",
    origin: request.headers.get("x-client-id") || null,
  });
  return ok({ success: true });
}
