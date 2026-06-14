import jwt from "jsonwebtoken";
import { getCurrentUser, AUTH_COOKIE } from "@/lib/auth";
import { subscribe } from "@/lib/events";

export const dynamic = "force-dynamic";

export async function GET(request) {
  const user = await getCurrentUser();
  if (!user) return new Response("Unauthorized", { status: 401 });

  const cid = new URL(request.url).searchParams.get("cid");
  const token = request.cookies.get(AUTH_COOKIE)?.value;
  let expiresAt = 0;
  try {
    const decoded = jwt.decode(token);
    if (decoded?.exp) expiresAt = decoded.exp * 1000;
  } catch {}

  const encoder = new TextEncoder();
  let unsubscribe = () => {};
  let ping;

  const stream = new ReadableStream({
    start(controller) {
      const write = (payload) => {
        if (cid && payload?.origin === cid) return;
        try {
          controller.enqueue(encoder.encode(`data: ${JSON.stringify(payload)}\n\n`));
        } catch {}
      };

      const teardown = () => {
        clearInterval(ping);
        unsubscribe();
        try {
          controller.close();
        } catch {}
      };

      write({ type: "connected" });
      unsubscribe = subscribe(user.id, write);

      ping = setInterval(() => {
        if (expiresAt && Date.now() >= expiresAt) {
          teardown();
          return;
        }
        try {
          controller.enqueue(encoder.encode(": ping\n\n"));
        } catch {}
      }, 25000);

      request.signal.addEventListener("abort", teardown);
    },
    cancel() {
      clearInterval(ping);
      unsubscribe();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}
