import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const asOfParam = searchParams.get("asOf");

  const asOf = asOfParam ? new Date(asOfParam) : new Date();
  asOf.setHours(23, 59, 59, 999);

  if (isNaN(asOf.getTime())) {
    return NextResponse.json({ error: "تاريخ غير صحيح" }, { status: 400 });
  }

  const businessId = session.user.businessId;

  try {
  const accounts = await prisma.account.findMany({
    where: { businessId },
    select: { id: true, code: true, name: true, nameAr: true, type: true },
    orderBy: { code: "asc" },
  });

  const tbSums = await prisma.journalLine.groupBy({
    by: ["accountId"],
    where: {
      accountId: { in: accounts.map((a) => a.id) },
      journalEntry: {
        businessId,
        status: "POSTED",
        date: { lte: asOf },
      },
    },
    _sum: { debit: true, credit: true },
  });
  const sumByAccountTB = new Map(tbSums.map((s) => [s.accountId, s._sum]));

  const rows = accounts
    .map((acc) => {
      const accSum = sumByAccountTB.get(acc.id);
      const totalDebits = Number(accSum?.debit ?? 0);
      const totalCredits = Number(accSum?.credit ?? 0);
      const balance =
        acc.type === "ASSET" || acc.type === "EXPENSE"
          ? totalDebits - totalCredits
          : totalCredits - totalDebits;

      return {
        accountCode: acc.code,
        accountName: acc.name,
        accountNameAr: acc.nameAr,
        accountType: acc.type,
        totalDebits,
        totalCredits,
        balance,
      };
    })
    .filter((r) => r.totalDebits !== 0 || r.totalCredits !== 0);

  const totalDebits = rows.reduce((s, r) => s + r.totalDebits, 0);
  const totalCredits = rows.reduce((s, r) => s + r.totalCredits, 0);

    return NextResponse.json({ asOf: asOf.toISOString(), rows, totalDebits, totalCredits, balanced: Math.abs(totalDebits - totalCredits) < 0.01 });
  } catch (err) {
    const name = err instanceof Error ? err.constructor.name : "";
    const isDbError = name.includes("Prisma") || (err instanceof Error && (err.message.includes("prisma") || /^P\d{4}/.test(err.message)));
    const message = isDbError ? "خطأ في الخادم" : (err instanceof Error ? err.message : "خطأ في الخادم");
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
