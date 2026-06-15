import { randomUUID } from "crypto";
import { PutObjectCommand } from "@aws-sdk/client-s3";
import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { r2, R2_BUCKET } from "@/lib/r2";
import { ok, fail } from "@/lib/apiResponse";
import { emitTaskEvent } from "@/lib/events";

const MAX_SIZE = 5 * 1024 * 1024;
const ALLOWED = new Set([
  "image/png",
  "image/jpeg",
  "image/gif",
  "image/webp",
  "application/pdf",
  "text/plain",
  "text/csv",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
]);

const INLINE_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/gif",
  "image/webp",
  "application/pdf",
]);

const META = {
  id: true,
  filename: true,
  mimeType: true,
  size: true,
  createdAt: true,
};

export async function GET(request, { params }) {
  const user = await getCurrentUser();
  if (!user) return fail("Unauthorized", 401);

  const { id } = await params;
  const task = await prisma.task.findUnique({
    where: { id },
    select: { userId: true, assigneeId: true },
  });
  if (!task || (task.userId !== user.id && task.assigneeId !== user.id && user.role !== "ADMIN")) {
    return fail("Task not found", 404);
  }

  const attachments = await prisma.attachment.findMany({
    where: { taskId: id },
    select: META,
    orderBy: { createdAt: "desc" },
  });
  return ok({ data: attachments });
}

export async function POST(request, { params }) {
  const user = await getCurrentUser();
  if (!user) return fail("Unauthorized", 401);

  const { id } = await params;
  const task = await prisma.task.findUnique({ where: { id }, select: { userId: true } });
  if (!task || task.userId !== user.id) return fail("Task not found", 404);

  let form;
  try {
    form = await request.formData();
  } catch {
    return fail("Invalid upload", 400);
  }

  const file = form.get("file");
  if (!file || typeof file === "string") return fail("No file provided", 400);
  if (file.size === 0) return fail("File is empty", 400);
  if (file.size > MAX_SIZE) return fail("File exceeds the 5 MB limit", 400);
  if (!ALLOWED.has(file.type)) return fail("Unsupported file type", 400);

  const key = `attachments/${id}/${randomUUID()}`;
  const buffer = Buffer.from(await file.arrayBuffer());
  const inline = INLINE_TYPES.has(file.type);
  const filename = file.name || "file";

  await r2.send(
    new PutObjectCommand({
      Bucket: R2_BUCKET,
      Key: key,
      Body: buffer,
      ContentType: file.type,
      ContentLength: file.size,
      ContentDisposition: `${inline ? "inline" : "attachment"}; filename="${encodeURIComponent(filename)}"`,
    })
  );

  const created = await prisma.attachment.create({
    data: {
      taskId: id,
      filename: file.name || "file",
      mimeType: file.type,
      size: file.size,
      key,
    },
    select: META,
  });

  emitTaskEvent(user.id, {
    type: "attachment",
    taskId: id,
    action: "added",
    origin: request.headers.get("x-client-id") || null,
  });
  return ok({ data: created }, 201);
}
