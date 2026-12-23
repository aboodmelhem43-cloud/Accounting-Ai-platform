import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });

  const { id } = await params;
  try {
  const job = await prisma.costJob.findUnique({ where: { id } });
  if (!job || job.businessId !== session.user.businessId) {
    return NextResponse.json({ error: "غير موجود" }, { status: 404 });
  }

  const { searchParams } = new URL(req.url);
  const fromParam = searchParams.get("from");
  const toParam = searchParams.get("to");

  const fromDate = fromParam ? new Date(fromParam) : undefined;
  const toDate = toParam ? new Date(new Date(toParam).setHours(23, 59, 59, 999)) : undefined;

  if (fromDate && isNaN(fromDate.getTime())) {
    return NextResponse.json({ error: "تاريخ البدء غير صالح" }, { status: 400 });
  }
  if (toDate && isNaN(toDate.getTime())) {
    return NextResponse.json({ error: "تاريخ الانتهاء غير صالح" }, { status: 400 });
  }

  const dateFilter = {
    ...(fromDate ? { gte: fromDate } : {}),
    ...(toDate ? { lte: toDate } : {}),
  };

  // DB-level aggregation: group by accountId + account type + debit/credit direction
  const lineGroups = await prisma.journalLine.groupBy({
    by: ["accountId"],
    where: {
      costJobId: id,
      journalEntry: {
        status: "POSTED",
        businessId: session.user.businessId,
        ...(Object.keys(dateFilter).length ? { date: dateFilter } : {}),
      },
    },
    _sum: { debit: true, credit: true },
    orderBy: { accountId: "asc" },
  });

  if (lineGroups.length === 0) {
    return NextResponse.json({
      job,
      totalRevenue: 0,
      totalExpenses: 0,
      grossProfit: 0,
      budgetVariance: job.budgetAmount !== null ? Number(job.budgetAmount) : null,
      linesByAccount: [],
    });
  }

  // Fetch account details for aggregated lines
  const accountIds = lineGroups.map((g) => g.accountId);
  const accounts = await prisma.account.findMany({
    where: { id: { in: accountIds }, businessId: session.user.businessId },
    select: { id: true, code: true, name: true, nameAr: true, type: true },
  });
  const accountMap = Object.fromEntries(accounts.map((a) => [a.id, a]));

  let totalRevenue = 0;
  let totalExpenses = 0;

  const linesByAccount = lineGroups.map((g) => {
    const account = accountMap[g.accountId];
    const debit = Number(g._sum.debit ?? 0);
    const credit = Number(g._sum.credit ?? 0);

    if (account?.type === "REVENUE") totalRevenue += credit;
    if (account?.type === "EXPENSE") totalExpenses += debit;

    return {
      accountId: g.accountId,
      account: account ?? null,
      totalDebit: debit,
      totalCredit: credit,
    };
  });

  // Group by account type
  type LineGroup = typeof linesByAccount[number];
  const linesByCategory = linesByAccount.reduce<Record<string, LineGroup[]>>((acc, line) => {
    const type = line.account?.type ?? "OTHER";
    if (!acc[type]) acc[type] = [];
    acc[type].push(line);
    return acc;
  }, {});

  const grossProfit = totalRevenue - totalExpenses;
  const budgetVariance = job.budgetAmount !== null
    ? Number(job.budgetAmount) - totalExpenses
    : null;

  return NextResponse.json({
    job,
    totalRevenue,
    totalExpenses,
    grossProfit,
    budgetVariance,
    linesByCategory,
  });
  } catch (err) {
    console.error("[cost-jobs/[id]/report GET]", err);
    return NextResponse.json({ error: "حدث خطأ" }, { status: 500 });
  }
}
