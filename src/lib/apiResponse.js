import { NextResponse } from "next/server";

export function ok(data, status = 200) {
  return NextResponse.json(data, { status });
}

export function fail(message, status = 400, details) {
  const body = { error: message };
  if (details) body.details = details;
  return NextResponse.json(body, { status });
}
