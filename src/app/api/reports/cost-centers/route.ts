import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const fromParam = searchParams.get("from");
  const toParam = searchParams.get("to");

  if (!fromParam || !toParam) {
    return NextResponse.json({ error: "from و to مطلوبان" }, { status: 400 });
  }

  const fromDate = new Date(fromParam);
  const toDate = new Date(new Date(toParam).setHours(23, 59, 59, 999));

  if (isNaN(fromDate.getTime()) || isNaN(toDate.getTime())) {
    return NextResponse.json({ error: "تواريخ غير صالحة" }, { status: 400 });
  }

  const businessId = session.user.businessId;

  try {
  // DB-level groupBy on costCenterId across POSTED lines in date range
  const groups = await prisma.journalLine.groupBy({
    by: ["costCenterId", "accountId"],
    where: {
      journalEntry: {
        businessId,
        status: "POSTED",
        date: { gte: fromDate, lte: toDate },
      },
    },
    _sum: { debit: true, credit: true },
    orderBy: { accountId: "asc" },
  });

  if (groups.length === 0) {
    return NextResponse.json({ from: fromParam, to: toParam, centers: [] });
  }

  // Fetch all referenced cost centers and accounts
  const centerIds = [...new Set(groups.map((g) => g.costCenterId).filter(Boolean))] as string[];
  const accountIds = [...new Set(groups.map((g) => g.accountId))];

  const [centers, accounts] = await Promise.all([
    prisma.costCenter.findMany({
      where: { id: { in: centerIds }, businessId },
      select: { id: true, code: true, name: true, nameAr: true },
    }),
    prisma.account.findMany({
      where: { id: { in: accountIds }, businessId },
      select: { id: true, code: true, name: true, nameAr: true, type: true },
    }),
  ]);

  const centerMap = Object.fromEntries(centers.map((c) => [c.id, c]));
  const accountMap = Object.fromEntries(accounts.map((a) => [a.id, a]));

  // Aggregate per center
  type CenterSummary = {
    centerId: string | null;
    center: (typeof centers)[number] | null;
    totalRevenue: number;
    totalExpenses: number;
    netProfit: number;
  };

  const summaryMap = new Map<string | null, CenterSummary>();

  for (const g of groups) {
    const key = g.costCenterId ?? null;
    if (!summaryMap.has(key)) {
      summaryMap.set(key, {
        centerId: key,
        center: key ? (centerMap[key] ?? null) : null,
        totalRevenue: 0,
        totalExpenses: 0,
        netProfit: 0,
      });
    }
    const summary = summaryMap.get(key)!;
    const account = accountMap[g.accountId];
    const credit = Number(g._sum.credit ?? 0);
    const debit = Number(g._sum.debit ?? 0);

    if (account?.type === "REVENUE") summary.totalRevenue += credit;
    if (account?.type === "EXPENSE") summary.totalExpenses += debit;
  }

  // Compute net profit and sort: named centers first (by code), then unallocated
  const result = Array.from(summaryMap.values()).map((s) => ({
    ...s,
    netProfit: s.totalRevenue - s.totalExpenses,
  }));

  result.sort((a, b) => {
    if (a.centerId === null) return 1;
    if (b.centerId === null) return -1;
    return (a.center?.code ?? "").localeCompare(b.center?.code ?? "");
  });

    return NextResponse.json({ from: fromParam, to: toParam, centers: result });
  } catch (err) {
    const name = err instanceof Error ? err.constructor.name : "";
    const isDbError = name.includes("Prisma") || (err instanceof Error && (err.message.includes("prisma") || /^P\d{4}/.test(err.message)));
    const message = isDbError ? "خطأ في الخادم" : (err instanceof Error ? err.message : "خطأ في الخادم");
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
