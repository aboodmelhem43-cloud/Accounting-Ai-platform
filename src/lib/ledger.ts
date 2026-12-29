import { prisma } from "./prisma";
import { DEFAULT_CHART_OF_ACCOUNTS } from "./accounts";
import type { SuggestedJournalEntry, IncomeStatement, AccountBalance, BalanceSheet, CashFlowStatement } from "@/types";
import type { Prisma } from "@prisma/client";

const DEFAULT_BY_CODE = Object.fromEntries(DEFAULT_CHART_OF_ACCOUNTS.map((a) => [a.code, a]));

// خطأ تطبيقي من منطق الـ ledger — يُعرض للمستخدم مباشرة (ليس خطأ DB)
export class LedgerError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "LedgerError";
  }
}

// التحقق من توازن القيد — مجموع المدين يجب أن يساوي مجموع الدائن
export function validateJournalBalance(
  lines: { debit: number; credit: number }[]
): boolean {
  const totalDebit = lines.reduce((sum, l) => sum + l.debit, 0);
  const totalCredit = lines.reduce((sum, l) => sum + l.credit, 0);
  // نستخدم تقريبًا لتفادي أخطاء الفاصلة العائمة
  return Math.abs(totalDebit - totalCredit) < 0.001;
}

// حفظ قيد يومية متوازن — يرفض القيد غير المتوازن
export async function createJournalEntry(
  params: {
    businessId: string;
    userId: string;
    date: Date;
    description: string;
    sourceType: "MANUAL" | "AI_INVOICE" | "AI_SALES";
    status?: "DRAFT" | "PENDING_REVIEW" | "POSTED";
    lines: { accountId: string; debit: number; credit: number; description?: string; foreignCurrency?: string; foreignAmount?: number; exchangeRate?: number; costCenterId?: string; costJobId?: string }[];
    invoiceId?: string;
  },
  tx?: Prisma.TransactionClient
) {
  const { businessId, userId, date, description, sourceType, status = "POSTED", lines, invoiceId } = params;

  if (!validateJournalBalance(lines)) {
    throw new LedgerError("القيد غير متوازن: مجموع المدين لا يساوي مجموع الدائن");
  }

  if (lines.length < 2) {
    throw new LedgerError("القيد يحتاج على الأقل سطرين (مدين ودائن)");
  }

  // القيد المزدوج يلزمه سطر مدين واحد على الأقل وسطر دائن واحد على الأقل
  const hasDebitLine = lines.some((l) => l.debit > 0);
  const hasCreditLine = lines.some((l) => l.credit > 0);
  if (!hasDebitLine || !hasCreditLine) {
    throw new LedgerError("القيد يجب أن يحتوي على سطر مدين واحد على الأقل وسطر دائن واحد على الأقل");
  }

  // رفض القيود التي جميع سطورها بمبالغ صفرية (no-op entry)
  const hasNonZeroLine = lines.some((l) => l.debit > 0 || l.credit > 0);
  if (!hasNonZeroLine) {
    throw new LedgerError("القيد لا يحتوي على أي مبالغ — جميع السطور بمبلغ صفر");
  }

  // رفض السطور بمبالغ سالبة — ضروري لحماية القيود البرمجية (recurring templates, AI)
  const hasNegative = lines.some((l) => l.debit < 0 || l.credit < 0);
  if (hasNegative) {
    throw new LedgerError("مبالغ سطور القيد لا يمكن أن تكون سالبة");
  }

  const client = tx ?? prisma;

  // التحقق من الفترة المحاسبية
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;
  const isPastPeriod = year < currentYear || (year === currentYear && month < currentMonth);

  const period = await client.accountingPeriod.findUnique({
    where: { businessId_year_month: { businessId, year, month } },
    select: { status: true },
  });

  if (isPastPeriod) {
    // يُقبل ترحيل الشهور السابقة ما لم تكن الفترة مقفلة صراحةً (status = CLOSED).
    // غياب السجل = مفتوح افتراضيًا؛ لا نمنع الترحيل.
    if (period?.status === "CLOSED") {
      throw new LedgerError(
        `لا يمكن تسجيل قيود في شهور سابقة — الفترة ${year}/${String(month).padStart(2, "0")} مقفلة`
      );
    }
  } else if (period?.status === "CLOSED") {
    // الشهر الحالي أو المستقبلي مُقفل يدويًا
    throw new LedgerError(`الفترة المحاسبية ${year}/${String(month).padStart(2, "0")} مقفلة — لا يمكن إضافة قيود عليها`);
  }

  const run = async (innerTx: Prisma.TransactionClient) => {
    const journalEntry = await innerTx.journalEntry.create({
      data: {
        businessId,
        createdById: userId,
        date,
        description,
        sourceType,
        status,
        lines: {
          create: lines.map((l) => ({
            accountId: l.accountId,
            debit: l.debit,
            credit: l.credit,
            description: l.description,
            foreignCurrency: l.foreignCurrency,
            foreignAmount: l.foreignAmount,
            exchangeRate: l.exchangeRate,
            costCenterId: l.costCenterId,
            costJobId: l.costJobId,
          })),
        },
      },
      include: { lines: { include: { account: true } } },
    });

    // ربط الفاتورة بالقيد لو موجودة
    if (invoiceId) {
      const inv = await innerTx.invoice.findUnique({ where: { id: invoiceId }, select: { extractedData: true, invoiceNumber: true } });
      const extractedNum = (inv?.extractedData as Record<string, unknown> | null)?.invoiceNumber as string | undefined;
      await innerTx.invoice.update({
        where: { id: invoiceId },
        data: {
          journalEntryId: journalEntry.id,
          status: "CONFIRMED",
          // populate indexed column from extractedData if not already set
          ...(extractedNum && !inv?.invoiceNumber ? { invoiceNumber: extractedNum } : {}),
        },
      });
    }

    return journalEntry;
  };

  // إذا أُعطي transaction خارجي، نعمل داخله مباشرةً؛ وإلا نفتح transaction جديداً
  return tx ? run(tx) : prisma.$transaction(run);
}

// رصيد النقدية الجارية — مجموع حركات حسابات النقدية والبنوك (1100-1199) من دفتر القيود
export async function computeCashBalance(businessId: string): Promise<number> {
  const cashAccounts = await prisma.account.findMany({
    where: { businessId, type: "ASSET", code: { startsWith: "11" } },
    select: { id: true },
  });

  if (cashAccounts.length === 0) {
    // لا توجد حسابات نقدية في دليل الحسابات — نرجع مجموع الأرصدة الافتتاحية للبنوك
    const fallback = await prisma.bankAccount.aggregate({
      where: { businessId },
      _sum: { openingBalance: true },
    });
    return Number(fallback._sum.openingBalance ?? 0);
  }

  const result = await prisma.journalLine.aggregate({
    where: {
      accountId: { in: cashAccounts.map((a) => a.id) },
      journalEntry: { businessId, status: "POSTED" },
    },
    _sum: { debit: true, credit: true },
  });

  const totalDebit = Number(result._sum.debit ?? 0);
  const totalCredit = Number(result._sum.credit ?? 0);
  const ledgerBalance = totalDebit - totalCredit;

  // إذا لم تكن هناك أي قيود مُرحَّلة، نرجع الأرصدة الافتتاحية
  if (totalDebit === 0 && totalCredit === 0) {
    const fallback = await prisma.bankAccount.aggregate({
      where: { businessId },
      _sum: { openingBalance: true },
    });
    return Number(fallback._sum.openingBalance ?? 0);
  }

  return ledgerBalance;
}

// حساب رصيد حساب معين في فترة زمنية
export async function getAccountBalance(
  accountId: string,
  businessId: string,
  from?: Date,
  to?: Date
): Promise<number> {
  const where: Prisma.JournalLineWhereInput = {
    accountId,
    journalEntry: {
      businessId,
      status: "POSTED",
      ...(from || to
        ? {
            date: {
              ...(from ? { gte: from } : {}),
              ...(to ? { lte: to } : {}),
            },
          }
        : {}),
    },
  };

  const result = await prisma.journalLine.aggregate({
    where,
    _sum: { debit: true, credit: true },
  });

  const totalDebit = Number(result._sum.debit ?? 0);
  const totalCredit = Number(result._sum.credit ?? 0);

  return totalDebit - totalCredit;
}

// قائمة الدخل — محسوبة من الـ ledger مباشرة
export async function computeIncomeStatement(
  businessId: string,
  from: Date,
  to: Date
): Promise<IncomeStatement> {
  const business = await prisma.business.findUniqueOrThrow({
    where: { id: businessId },
  });

  const accounts = await prisma.account.findMany({
    where: { businessId, type: { in: ["REVENUE", "EXPENSE"] } },
    select: { id: true, code: true, name: true, nameAr: true, type: true },
    orderBy: { code: "asc" },
  });

  const sums = await prisma.journalLine.groupBy({
    by: ["accountId"],
    where: {
      accountId: { in: accounts.map((a) => a.id) },
      journalEntry: { businessId, status: "POSTED", date: { gte: from, lte: to } },
    },
    _sum: { debit: true, credit: true },
  });
  const sumByAccountIncome = new Map(sums.map((s) => [s.accountId, s._sum]));

  const revenueAccounts: AccountBalance[] = [];
  const expenseAccounts: AccountBalance[] = [];

  for (const acc of accounts) {
    const accSum = sumByAccountIncome.get(acc.id);
    const totalDebit = Number(accSum?.debit ?? 0);
    const totalCredit = Number(accSum?.credit ?? 0);
    // إيرادات: رصيد = دائن - مدين | مصروفات: رصيد = مدين - دائن
    const balance =
      acc.type === "REVENUE" ? totalCredit - totalDebit : totalDebit - totalCredit;

    const entry: AccountBalance = {
      accountId: acc.id,
      accountCode: acc.code,
      accountName: acc.name,
      accountNameAr: acc.nameAr,
      balance,
      type: acc.type,
    };

    if (acc.type === "REVENUE" && balance !== 0) revenueAccounts.push(entry);
    else if (acc.type === "EXPENSE" && balance !== 0) expenseAccounts.push(entry);
  }

  const totalRevenue = revenueAccounts.reduce((s, a) => s + a.balance, 0);
  const totalExpenses = expenseAccounts.reduce((s, a) => s + a.balance, 0);

  return {
    period: { from: from.toISOString(), to: to.toISOString() },
    revenue: revenueAccounts,
    expenses: expenseAccounts,
    totalRevenue,
    totalExpenses,
    netProfit: totalRevenue - totalExpenses,
    currency: business.baseCurrency,
  };
}

function pickName(acc: { code: string; name: string; nameAr: string | null }, lang: string): string {
  if (lang === "en") {
    // Prefer the canonical English name from our chart of accounts definition,
    // then the stored name, in case the DB row has Arabic in the name column.
    return DEFAULT_BY_CODE[acc.code]?.name || acc.name || acc.nameAr || "";
  }
  return acc.nameAr || DEFAULT_BY_CODE[acc.code]?.nameAr || acc.name;
}

// اقتراح قيد محاسبي لفاتورة مشتريات
export async function suggestPurchaseJournalEntry(params: {
  businessId: string;
  vendorName: string;
  totalAmount: number;
  taxAmount: number;
  netAmount: number;
  date: string;
  invoiceNumber?: string;
  lang?: string;
}): Promise<SuggestedJournalEntry> {
  const { businessId, vendorName, totalAmount, taxAmount, netAmount, date, invoiceNumber, lang = "ar" } = params;

  const accounts = await prisma.account.findMany({
    where: { businessId, code: { in: ["2100", "5300", "2200", "5200"] } },
  });

  const byCode = Object.fromEntries(accounts.map((a) => [a.code, a]));

  const lines = [];
  const taxAcc = taxAmount > 0 ? (byCode["2200"] ?? null) : null;
  // إذا كان هناك ضريبة لكن لا يوجد حساب VAT، نضمّ الضريبة في المصروف لنُبقي القيد متوازنًا
  const expenseDebit = taxAcc ? netAmount : totalAmount;

  // مصروفات الشراء (مدين)
  const expenseAcc = byCode["5300"] ?? byCode["5200"];
  if (expenseAcc) {
    lines.push({ accountCode: expenseAcc.code, accountName: pickName(expenseAcc, lang), debit: expenseDebit, credit: 0 });
  }

  // ضريبة القيمة المضافة على المدخلات (مدين) — فقط لو يوجد حساب VAT
  if (taxAcc) {
    lines.push({ accountCode: taxAcc.code, accountName: lang === "en" ? "Input VAT" : "ضريبة مدخلات (VAT)", debit: taxAmount, credit: 0 });
  }

  // دائنون (دائن)
  const apAcc = byCode["2100"];
  if (apAcc) {
    lines.push({ accountCode: apAcc.code, accountName: pickName(apAcc, lang), debit: 0, credit: totalAmount });
  }

  const desc = lang === "en"
    ? `Purchase invoice — ${vendorName}${invoiceNumber ? ` No. ${invoiceNumber}` : ""}`
    : `فاتورة مشتريات — ${vendorName}${invoiceNumber ? ` رقم ${invoiceNumber}` : ""}`;

  return { description: desc, date, lines };
}

// اقتراح قيد محاسبي لفاتورة مبيعات
export async function suggestSalesJournalEntry(params: {
  businessId: string;
  customerName: string;
  totalAmount: number;
  taxAmount: number;
  netAmount: number;
  date: string;
  invoiceNumber?: string;
  lang?: string;
}): Promise<SuggestedJournalEntry> {
  const { businessId, customerName, totalAmount, taxAmount, netAmount, date, invoiceNumber, lang = "ar" } = params;

  const accounts = await prisma.account.findMany({
    where: { businessId, code: { in: ["1200", "4100", "2200"] } },
  });

  const byCode = Object.fromEntries(accounts.map((a) => [a.code, a]));

  const lines = [];
  const taxAcc = taxAmount > 0 ? (byCode["2200"] ?? null) : null;
  // إذا كان هناك ضريبة لكن لا يوجد حساب VAT، نضمّها في الإيراد لنُبقي القيد متوازنًا
  const revenueCredit = taxAcc ? netAmount : totalAmount;

  // مدينون (مدين)
  const arAcc = byCode["1200"];
  if (arAcc) {
    lines.push({ accountCode: arAcc.code, accountName: pickName(arAcc, lang), debit: totalAmount, credit: 0 });
  }

  // إيرادات المبيعات (دائن)
  const revAcc = byCode["4100"];
  if (revAcc) {
    lines.push({ accountCode: revAcc.code, accountName: pickName(revAcc, lang), debit: 0, credit: revenueCredit });
  }

  // ضريبة القيمة المضافة على المخرجات (دائن) — فقط لو يوجد حساب VAT
  if (taxAcc) {
    lines.push({ accountCode: taxAcc.code, accountName: lang === "en" ? "Output VAT" : "ضريبة مخرجات (VAT)", debit: 0, credit: taxAmount });
  }

  const desc = lang === "en"
    ? `Sales invoice — ${customerName}${invoiceNumber ? ` No. ${invoiceNumber}` : ""}`
    : `فاتورة مبيعات — ${customerName}${invoiceNumber ? ` رقم ${invoiceNumber}` : ""}`;

  return { description: desc, date, lines };
}

// الميزانية العمومية — محسوبة من الـ ledger
export async function computeBalanceSheet(
  businessId: string,
  asOf: Date
): Promise<BalanceSheet> {
  const business = await prisma.business.findUniqueOrThrow({
    where: { id: businessId },
  });

  const accounts = await prisma.account.findMany({
    where: { businessId },
    select: { id: true, code: true, name: true, nameAr: true, type: true },
  });

  const bsSums = await prisma.journalLine.groupBy({
    by: ["accountId"],
    where: {
      accountId: { in: accounts.map((a) => a.id) },
      journalEntry: { businessId, status: "POSTED", date: { lte: asOf } },
    },
    _sum: { debit: true, credit: true },
  });
  const sumByAccountBS = new Map(bsSums.map((s) => [s.accountId, s._sum]));

  const assets: AccountBalance[] = [];
  const liabilities: AccountBalance[] = [];
  const equity: AccountBalance[] = [];
  let totalRevenue = 0;
  let totalExpenses = 0;

  for (const acc of accounts) {
    const accSum = sumByAccountBS.get(acc.id);
    const totalDebit = Number(accSum?.debit ?? 0);
    const totalCredit = Number(accSum?.credit ?? 0);

    const entry: AccountBalance = {
      accountId: acc.id,
      accountCode: acc.code,
      accountName: acc.name,
      accountNameAr: acc.nameAr,
      balance: 0,
      type: acc.type,
    };

    switch (acc.type) {
      case "ASSET":
        entry.balance = totalDebit - totalCredit;
        if (entry.balance !== 0) assets.push(entry);
        break;
      case "LIABILITY":
        entry.balance = totalCredit - totalDebit;
        if (entry.balance !== 0) liabilities.push(entry);
        break;
      case "EQUITY":
        entry.balance = totalCredit - totalDebit;
        if (entry.balance !== 0) equity.push(entry);
        break;
      case "REVENUE":
        totalRevenue += totalCredit - totalDebit;
        break;
      case "EXPENSE":
        totalExpenses += totalDebit - totalCredit;
        break;
    }
  }

  const netProfit = totalRevenue - totalExpenses;
  const totalAssets = assets.reduce((s, a) => s + a.balance, 0);
  const totalLiabilities = liabilities.reduce((s, a) => s + a.balance, 0);
  const totalEquity = equity.reduce((s, a) => s + a.balance, 0) + netProfit;

  return {
    asOf: asOf.toISOString(),
    assets,
    liabilities,
    equity,
    totalAssets,
    totalLiabilities,
    totalEquity,
    netProfit,
    currency: business.baseCurrency,
    balanced: Math.abs(totalAssets - (totalLiabilities + totalEquity)) < 0.01,
  };
}

// قائمة التدفقات النقدية — طريقة مباشرة مبسطة
export async function computeCashFlow(
  businessId: string,
  from: Date,
  to: Date
): Promise<CashFlowStatement> {
  const business = await prisma.business.findUniqueOrThrow({
    where: { id: businessId },
  });

  // حسابات النقدية والبنوك — جميع حسابات 11xx
  const cashAccountList = await prisma.account.findMany({
    where: { businessId, type: "ASSET", code: { startsWith: "11" } },
    select: { id: true },
  });

  if (cashAccountList.length === 0) {
    return {
      period: { from: from.toISOString(), to: to.toISOString() },
      operatingActivities: [],
      investingActivities: [],
      financingActivities: [],
      netOperating: 0,
      netInvesting: 0,
      netFinancing: 0,
      netChange: 0,
      currency: business.baseCurrency,
    };
  }

  const cashAccountIds = new Set(cashAccountList.map((a) => a.id));

  // جلب حركات النقدية مع الحسابات المقابلة
  const cashLines = await prisma.journalLine.findMany({
    where: {
      accountId: { in: [...cashAccountIds] },
      journalEntry: { businessId, status: "POSTED", date: { gte: from, lte: to } },
    },
    include: {
      journalEntry: {
        include: {
          lines: {
            where: { accountId: { notIn: [...cashAccountIds] } },
            include: { account: true },
          },
        },
      },
    },
  });

  const operatingActivities: { description: string; amount: number }[] = [];
  const investingActivities: { description: string; amount: number }[] = [];
  const financingActivities: { description: string; amount: number }[] = [];

  for (const line of cashLines) {
    const amount = Number(line.debit) - Number(line.credit); // موجب = تدفق داخل، سالب = تدفق خارج
    if (amount === 0) continue;

    const counterpartAccount = line.journalEntry.lines[0]?.account;
    const description = line.journalEntry.description;

    if (!counterpartAccount) {
      operatingActivities.push({ description, amount });
      continue;
    }

    const code = counterpartAccount.code;
    const twoDigit = code.slice(0, 2);
    const firstDigit = code[0];

    // تصنيف النشاط بناءً على أول رقمين من رمز الحساب المقابل:
    // - الأصول المتداولة (12xx ذمم مدينة، 13xx مخزون، 14xx مدفوع مقدمًا) → تشغيلي
    // - الأصول غير المتداولة (15xx+ أصول ثابتة) → استثماري
    // - المطلوبات المتداولة (21xx موردون، 22xx ضريبة، 23xx مستحقات) → تشغيلي
    // - المطلوبات طويلة الأجل والقروض (24xx+) وحقوق الملكية (3x) → تمويلي
    // - الإيرادات (4x) والمصروفات (5x) → تشغيلي
    if (firstDigit === "4" || firstDigit === "5") {
      operatingActivities.push({ description, amount });
    } else if (firstDigit === "1") {
      // current assets (12-14xx) = operating; non-current (15xx+) = investing
      if (twoDigit >= "12" && twoDigit <= "14") {
        operatingActivities.push({ description, amount });
      } else {
        investingActivities.push({ description, amount });
      }
    } else if (firstDigit === "2") {
      // current liabilities (21-23xx) = operating; long-term (24xx+) = financing
      if (twoDigit >= "21" && twoDigit <= "23") {
        operatingActivities.push({ description, amount });
      } else {
        financingActivities.push({ description, amount });
      }
    } else if (firstDigit === "3") {
      // equity → financing
      financingActivities.push({ description, amount });
    } else {
      operatingActivities.push({ description, amount });
    }
  }

  const netOperating = operatingActivities.reduce((s, a) => s + a.amount, 0);
  const netInvesting = investingActivities.reduce((s, a) => s + a.amount, 0);
  const netFinancing = financingActivities.reduce((s, a) => s + a.amount, 0);

  return {
    period: { from: from.toISOString(), to: to.toISOString() },
    operatingActivities,
    investingActivities,
    financingActivities,
    netOperating,
    netInvesting,
    netFinancing,
    netChange: netOperating + netInvesting + netFinancing,
    currency: business.baseCurrency,
  };
}
