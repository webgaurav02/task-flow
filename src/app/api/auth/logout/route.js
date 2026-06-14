import { clearAuthCookie } from "@/lib/auth";
import { ok } from "@/lib/apiResponse";

export async function POST() {
  await clearAuthCookie();
  return ok({ success: true });
}
