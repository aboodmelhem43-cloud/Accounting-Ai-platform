import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import { createJournalEntry, LedgerError } from "@/lib/ledger";
import { logAudit } from "@/lib/audit";
import { checkInvoiceLimit } from "@/lib/plans";

export const dynamic = "force-dynamic";

const schema = z.object({
  amount: z.number().positive().max(1_000_000_000),
  date: z.string().min(1).refine((s) => !isNaN(new Date(s).getTime()), { message: "تاريخ الإشعار غير صالح" }),
  reason: z.string().min(1).max(500),
});

type ExtractedData = {
  invoiceNumber?: string;
  grandTotal?: number;
  totalAmount?: number;
  taxAmount?: number;
  currencySymbol?: string;
  lineItems?: { description: string; quantity: number; unitPrice: number }[];
};

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });

  const { id } = await params;

  let body: unknown;
  try { body = await req.json(); } catch { return NextResponse.json({ error: "طلب غير صالح" }, { status: 400 }); }

  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "بيانات غير صالحة" }, { status: 400 });

  const { amount, date, reason } = parsed.data;

  const invoice = await prisma.invoice.findUnique({
    where: { id },
    include: { journalEntry: { include: { lines: { include: { account: true } } } } },
  });

  if (!invoice) return NextResponse.json({ error: "الفاتورة غير موجودة" }, { status: 404 });
  if (invoice.businessId !== session.user.businessId) return NextResponse.json({ error: "غير مصرح" }, { status: 403 });
  if (invoice.status !== "CONFIRMED") return NextResponse.json({ error: "يمكن إصدار الإشعار للفواتير المؤكدة فقط" }, { status: 400 });
  if (invoice.documentType !== "INVOICE") return NextResponse.json({ error: "لا يمكن إصدار إشعار لإشعار آخر" }, { status: 400 });

  const d = invoice.extractedData as ExtractedData | null;
  const originalTotal = d?.grandTotal ?? d?.totalAmount ?? 0;

  if (amount > originalTotal) {
    return NextResponse.json({ error: `المبلغ (${amount}) أكبر من إجمالي الفاتورة الأصلية (${originalTotal})` }, { status: 400 });
  }

  // Build reverse journal entry
  const originalLines = invoice.journalEntry?.lines ?? [];

  // For credit note: reverse the original proportionally
  const ratio = amount / (originalTotal || 1);
  const reverseLines = originalLines.map((line) => ({
    accountId: line.accountId,
    debit: Number(line.credit) * ratio,
    credit: Number(line.debit) * ratio,
    description: `إشعار دائن — ${line.description ?? ""}`,
  })).filter((l) => l.debit > 0 || l.credit > 0);

  if (reverseLines.length === 0) {
    return NextResponse.json({ error: "لم يتم العثور على قيود للعكس" }, { status: 400 });
  }

  let result: Awaited<ReturnType<typeof prisma.invoice.create>>;
  try {
    result = await prisma.$transaction(async (tx) => {
      // فحص الحد داخل المعاملة لمنع حالة السباق (TOCTOU)
      const limitCheck = await checkInvoiceLimit(session.user.businessId, tx);
      if (!limitCheck.allowed) {
        throw Object.assign(new Error("plan_limit"), { limit: limitCheck.limit });
      }

      // فحص مجموع الإشعارات الدائنة السابقة داخل المعاملة لمنع حالة السباق
      const existingCreditNotes = await tx.invoice.findMany({
        where: { businessId: session.user.businessId, relatedInvoiceId: id, documentType: "CREDIT_NOTE" },
        select: { extractedData: true },
      });
      const alreadyCredited = existingCreditNotes.reduce((sum, cn) => {
        const cnData = cn.extractedData as ExtractedData | null;
        return sum + (cnData?.grandTotal ?? cnData?.totalAmount ?? 0);
      }, 0);
      if (alreadyCredited + amount > originalTotal + 0.001) {
        throw Object.assign(new Error("exceeds_total"), { alreadyCredited, amount, originalTotal });
      }

      const creditNoteEntry = await createJournalEntry({
      businessId: session.user.businessId,
      userId: session.user.id,
      date: new Date(date),
      description: `إشعار دائن — ${d?.invoiceNumber ?? id} — ${reason}`,
      sourceType: "MANUAL",
      status: "POSTED",
      lines: reverseLines,
    }, tx);

    const creditNote = await tx.invoice.create({
      data: {
        businessId: session.user.businessId,
        fileUrl: invoice.fileUrl,
        fileType: invoice.fileType,
        extractedData: {
          ...(d ?? {}),
          grandTotal: amount,
          totalAmount: amount,
          invoiceNumber: `CN-${d?.invoiceNumber ?? id}`,
          notes: reason,
        },
        status: "CONFIRMED",
        invoiceType: invoice.invoiceType,
        documentType: "CREDIT_NOTE",
        relatedInvoiceId: id,
        contactId: invoice.contactId,
        journalEntryId: creditNoteEntry.id,
      },
    });

      return creditNote;
    });
  } catch (err) {
    if (err instanceof Error && err.message === "plan_limit") {
      return NextResponse.json({ error: "وصلت للحد الأقصى من الفواتير في خطتك الحالية" }, { status: 403 });
    }
    if (err instanceof Error && err.message === "exceeds_total") {
      const e = err as Error & { alreadyCredited: number; amount: number; originalTotal: number };
      return NextResponse.json({
        error: `مجموع الإشعارات الدائنة (${(e.alreadyCredited + e.amount).toFixed(2)}) يتجاوز إجمالي الفاتورة الأصلية (${e.originalTotal})`,
      }, { status: 400 });
    }
    if (err instanceof LedgerError) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    return NextResponse.json({ error: "خطأ في الخادم" }, { status: 500 });
  }

  await logAudit({
    businessId: session.user.businessId,
    userId: session.user.id,
    userName: session.user.name ?? undefined,
    userEmail: session.user.email,
    action: "CREATE",
    entity: "Invoice",
    entityId: result.id,
    description: `إشعار دائن للفاتورة ${d?.invoiceNumber ?? id} بمبلغ ${amount}`,
  });

  return NextResponse.json({ creditNoteId: result.id }, { status: 201 });
}
