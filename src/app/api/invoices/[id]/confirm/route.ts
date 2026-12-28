import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createJournalEntry, suggestPurchaseJournalEntry, suggestSalesJournalEntry, LedgerError } from "@/lib/ledger";
import type { ExtractedInvoiceData } from "@/types";

export const dynamic = "force-dynamic";

const MAX_AMOUNT = 1_000_000_000;

const lineSchema = z.object({
  accountId: z.string().min(1),
  debit: z.number().min(0).max(MAX_AMOUNT),
  credit: z.number().min(0).max(MAX_AMOUNT),
  description: z.string().max(500).optional(),
});

const confirmSchema = z.object({
  // المستخدم يمكنه تعديل القيد المقترح أو الموافقة عليه كما هو
  journalLines: z.array(lineSchema).min(2).max(200),
  description: z.string().min(1).max(500),
  date: z.string().min(1).refine((s) => !isNaN(new Date(s).getTime()), { message: "تاريخ غير صالح" }),
});

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session || !session.user.id) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });

  const { id } = await params;

  const invoice = await prisma.invoice.findFirst({
    where: { id, businessId: session.user.businessId, status: "PENDING_REVIEW" },
  });

  if (!invoice) {
    return NextResponse.json({ error: "الفاتورة غير موجودة أو تم تأكيدها مسبقًا" }, { status: 404 });
  }

  try {
    const body = await req.json();
    const parseResult = confirmSchema.safeParse(body);
    if (!parseResult.success) {
      return NextResponse.json({ error: parseResult.error.errors[0].message }, { status: 400 });
    }
    const data = parseResult.data;

    // Validate that all accountIds belong to this business
    const accountIds = [...new Set(data.journalLines.map((l) => l.accountId))];
    const validAccounts = await prisma.account.findMany({
      where: { id: { in: accountIds }, businessId: session.user.businessId },
      select: { id: true },
    });
    if (validAccounts.length !== accountIds.length) {
      return NextResponse.json({ error: "حساب غير صالح" }, { status: 400 });
    }

    const { journalEntryId } = await prisma.$transaction(async (tx) => {
      // Atomically flip invoice to CONFIRMED and create journal entry.
      // The updateMany guard prevents double-confirmation under concurrent requests.
      const claimed = await tx.invoice.updateMany({
        where: { id: invoice.id, status: "PENDING_REVIEW" },
        data: { status: "CONFIRMED" },
      });
      if (claimed.count === 0) {
        throw Object.assign(new Error("already_confirmed"), { code: "ALREADY_CONFIRMED" });
      }

      const entry = await createJournalEntry(
        {
          businessId: session.user.businessId,
          userId: session.user.id,
          date: new Date(data.date),
          description: data.description,
          sourceType: "AI_INVOICE",
          lines: data.journalLines,
          invoiceId: invoice.id,
        },
        tx
      );
      return { journalEntryId: entry.id };
    });

    return NextResponse.json({ journalEntryId, message: "تم تأكيد الفاتورة وترحيل القيد بنجاح" });
  } catch (error) {
    if (error instanceof LedgerError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    if (error instanceof Error && (error as NodeJS.ErrnoException & { code?: string }).code === "ALREADY_CONFIRMED") {
      return NextResponse.json({ error: "تم تأكيد هذه الفاتورة مسبقًا" }, { status: 409 });
    }
    console.error("[invoice/confirm]", error);
    return NextResponse.json({ error: "فشل في تأكيد الفاتورة" }, { status: 500 });
  }
}

// جلب القيد المقترح لفاتورة معينة (قبل التأكيد)
export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });

  const { id } = await params;
  // Read lang from cookie (set by LanguageProvider on toggle) — more reliable than a query param
  const cookieLang = req.cookies.get("lang")?.value;
  const lang = cookieLang === "en" ? "en" : "ar";

  const invoice = await prisma.invoice.findFirst({
    where: { id, businessId: session.user.businessId },
  });

  if (!invoice) return NextResponse.json({ error: "الفاتورة غير موجودة" }, { status: 404 });

  const extracted = invoice.extractedData as ExtractedInvoiceData | null;
  if (!extracted || !extracted.totalAmount) {
    return NextResponse.json({ error: "لا توجد بيانات مستخرجة كافية لاقتراح قيد" }, { status: 400 });
  }

  const netAmount = extracted.subtotal ?? (extracted.totalAmount - (extracted.taxAmount ?? 0));
  const taxAmount = extracted.taxAmount ?? 0;
  const totalAmount = extracted.totalAmount;
  const date = extracted.invoiceDate ?? new Date().toISOString().split("T")[0];

  let suggestion;
  if (invoice.invoiceType === "PURCHASE") {
    suggestion = await suggestPurchaseJournalEntry({
      businessId: session.user.businessId,
      vendorName: extracted.vendorName ?? (lang === "en" ? "Unknown vendor" : "مورد غير محدد"),
      totalAmount,
      taxAmount,
      netAmount,
      date,
      invoiceNumber: extracted.invoiceNumber ?? undefined,
      lang,
    });
  } else {
    suggestion = await suggestSalesJournalEntry({
      businessId: session.user.businessId,
      customerName: extracted.customerName ?? (lang === "en" ? "Unknown customer" : "عميل غير محدد"),
      totalAmount,
      taxAmount,
      netAmount,
      date,
      invoiceNumber: extracted.invoiceNumber ?? undefined,
      lang,
    });
  }

  // إضافة accountId بجانب accountCode
  const accounts = await prisma.account.findMany({ where: { businessId: session.user.businessId }, take: 2000 });
  const byCode = Object.fromEntries(accounts.map((a) => [a.code, a]));

  const linesWithIds = suggestion.lines.map((l) => ({
    ...l,
    accountId: byCode[l.accountCode]?.id ?? null,
  }));

  return NextResponse.json({ ...suggestion, lines: linesWithIds });
}
