import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";



export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const pageRaw = Number(searchParams.get("page") ?? 1);
  const page = Number.isFinite(pageRaw) && pageRaw >= 1 ? Math.min(Math.floor(pageRaw), 10000) : 1;
  const entity = searchParams.get("entity")?.slice(0, 100) ?? null;
  const entityId = searchParams.get("entityId")?.slice(0, 100) ?? null;
  const limit = 50;

  const where = {
    businessId: session.user.businessId,
    ...(entity ? { entity } : {}),
    ...(entityId ? { entityId } : {}),
  };

  try {
    const [logs, total] = await Promise.all([
      prisma.auditLog.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.auditLog.count({ where }),
    ]);

    return NextResponse.json({ logs, total, page, pages: Math.ceil(total / limit) });
  } catch (err) {
    console.error("[audit-log] DB error:", err);
    return NextResponse.json({ error: "فشل في جلب سجل التدقيق" }, { status: 500 });
  }
}
