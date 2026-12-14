import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";



export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const from = searchParams.get("from");
  const to = searchParams.get("to");

  if (!from || !to) {
    return NextResponse.json({ error: "from و to مطلوبان" }, { status: 400 });
  }

  const fromDate = new Date(from);
  const toDate = new Date(to);
  toDate.setHours(23, 59, 59, 999);

  if (isNaN(fromDate.getTime()) || isNaN(toDate.getTime())) {
    return NextResponse.json({ error: "تاريخ غير صحيح" }, { status: 400 });
  }
  if (fromDate > toDate) {
    return NextResponse.json({ error: "تاريخ البداية يجب أن يكون قبل تاريخ النهاية" }, { status: 400 });
  }
  const MAX_RANGE_MS = 10 * 365.25 * 24 * 60 * 60 * 1000;
  if (toDate.getTime() - fromDate.getTime() > MAX_RANGE_MS) {
    return NextResponse.json({ error: "نطاق التاريخ يتجاوز الحد الأقصى (10 سنوات)" }, { status: 400 });
  }

  try {
  // Find the VAT account (code 2200)
  const vatAccount = await prisma.account.findFirst({
    where: { businessId: session.user.businessId, code: "2200" },
  });

  if (!vatAccount) {
    return NextResponse.json({
      outputVat: 0, inputVat: 0, netVat: 0, lines: [],
      warning: "لم يتم العثور على حساب ضريبة القيمة المضافة (2200)",
    });
  }

  // Get all VAT journal lines in the period (cap at 2000 to prevent timeout)
  const VAT_LINE_CAP = 2000;
  const vatLines = await prisma.journalLine.findMany({
    where: {
      accountId: vatAccount.id,
      journalEntry: {
        businessId: session.user.businessId,
        status: "POSTED",
        date: { gte: fromDate, lte: toDate },
      },
    },
    include: {
      journalEntry: {
        select: { id: true, date: true, description: true, sourceType: true },
      },
    },
    orderBy: { journalEntry: { date: "asc" } },
    take: VAT_LINE_CAP,
  });
  const vatLinesCapped = vatLines.length === VAT_LINE_CAP;

  // Credits = output VAT (we owe to tax authority)
  // Debits = input VAT (we can reclaim)
  let outputVat = 0;
  let inputVat = 0;

  const lines = vatLines.map((line) => {
    const credit = Number(line.credit);
    const debit = Number(line.debit);
    outputVat += credit;
    inputVat += debit;
    return {
      date: line.journalEntry.date,
      description: line.journalEntry.description,
      sourceType: line.journalEntry.sourceType,
      journalEntryId: line.journalEntry.id,
      outputVat: credit > 0 ? credit : 0,
      inputVat: debit > 0 ? debit : 0,
    };
  });

    return NextResponse.json({
      from,
      to,
      outputVat,
      inputVat,
      netVat: outputVat - inputVat,
      lines,
      vatAccountCode: vatAccount.code,
      capped: vatLinesCapped,
    });
  } catch (err) {
    const name = err instanceof Error ? err.constructor.name : "";
    const isDbError = name.includes("Prisma") || (err instanceof Error && (err.message.includes("prisma") || /^P\d{4}/.test(err.message)));
    const message = isDbError ? "خطأ في الخادم" : (err instanceof Error ? err.message : "خطأ في الخادم");
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
