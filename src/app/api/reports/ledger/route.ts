import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";



export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const accountId = searchParams.get("accountId");
  const fromStr = searchParams.get("from");
  const toStr = searchParams.get("to");

  if (!accountId) {
    return NextResponse.json({ error: "accountId مطلوب" }, { status: 400 });
  }

  // التحقق من ملكية الحساب
  const account = await prisma.account.findFirst({
    where: { id: accountId, businessId: session.user.businessId },
  });
  if (!account) return NextResponse.json({ error: "الحساب غير موجود" }, { status: 404 });

  const now = new Date();
  const from = fromStr ? new Date(fromStr) : new Date(now.getFullYear(), 0, 1);
  const to = toStr ? new Date(toStr) : now;
  if (toStr) to.setHours(23, 59, 59, 999);

  if (isNaN(from.getTime()) || isNaN(to.getTime())) {
    return NextResponse.json({ error: "تاريخ غير صالح" }, { status: 400 });
  }

  try {
  const LEDGER_CAP = 5000;
  const lines = await prisma.journalLine.findMany({
    where: {
      accountId,
      journalEntry: {
        businessId: session.user.businessId,
        status: "POSTED",
        date: { gte: from, lte: to },
      },
    },
    include: {
      journalEntry: {
        select: {
          id: true,
          date: true,
          description: true,
          sourceType: true,
        },
      },
    },
    orderBy: { journalEntry: { date: "asc" } },
    take: LEDGER_CAP,
  });

    return NextResponse.json({
      account,
      lines,
      from: from.toISOString(),
      to: to.toISOString(),
      capped: lines.length === LEDGER_CAP,
    });
  } catch (err) {
    const name = err instanceof Error ? err.constructor.name : "";
    const isDbError = name.includes("Prisma") || (err instanceof Error && (err.message.includes("prisma") || /^P\d{4}/.test(err.message)));
    const message = isDbError ? "خطأ في الخادم" : (err instanceof Error ? err.message : "خطأ في الخادم");
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
