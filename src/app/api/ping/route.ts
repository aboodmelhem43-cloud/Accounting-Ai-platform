import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// DB keepalive endpoint. Called by the login page on load to pre-warm Neon
// before the user submits credentials, preventing cold-start 500s.
export async function GET() {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 503 });
  }
}
