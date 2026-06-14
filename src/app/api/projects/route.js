import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { ok, fail } from "@/lib/apiResponse";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return fail("Unauthorized", 401);

  const projects = await prisma.project.findMany({ orderBy: { createdAt: "asc" } });
  return ok({ data: projects });
}
