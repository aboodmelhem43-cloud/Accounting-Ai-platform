import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { randomUUID } from "crypto";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { isIpRateLimited } from "@/lib/rate-limit";
import { Resend } from "resend";
import type { ExtractedInvoiceData } from "@/types";

export const dynamic = "force-dynamic";

const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;
const FROM_EMAIL = process.env.FROM_EMAIL ?? "onboarding@resend.dev";
const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

const sendSchema = z.object({
  to: z.string().email().max(200),
  subject: z.string().max(300).optional(),
  message: z.string().max(2000).optional(),
});

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });

  if (await isIpRateLimited(`user:${session.user.id}`, "invoice-send")) {
    return NextResponse.json({ error: "too_many_requests" }, { status: 429 });
  }

  const { id } = await params;

  try {
  const invoice = await prisma.invoice.findFirst({
    where: { id, businessId: session.user.businessId },
    include: { contact: true },
  });

  if (!invoice) return NextResponse.json({ error: "الفاتورة غير موجودة" }, { status: 404 });
  if (invoice.status === "PENDING_REVIEW") {
    return NextResponse.json({ error: "لا يمكن إرسال فاتورة لم تتم مراجعتها بعد" }, { status: 400 });
  }

  const body = await req.json().catch(() => ({}));
  const parseResult = sendSchema.safeParse(body);
  if (!parseResult.success) {
    return NextResponse.json({ error: "بريد إلكتروني غير صالح" }, { status: 400 });
  }
  const { to: rawTo, subject, message } = parseResult.data;
  const to = rawTo.toLowerCase();

  const extracted = invoice.extractedData as ExtractedInvoiceData | null;
  const businessName = session.user.businessName;
  const invoiceNumber = extracted?.invoiceNumber ?? id.slice(-8).toUpperCase();
  const totalAmount = extracted?.totalAmount ?? 0;
  const currency = session.user.currency;
  const invoiceDate = extracted?.invoiceDate ?? new Date().toISOString().split("T")[0];
  const dueDate = invoice.dueDate?.toISOString().split("T")[0] ?? "";

  // توليد أو استرجاع توكن العرض العام للفاتورة
  let viewToken = invoice.viewToken;
  if (!viewToken) {
    viewToken = randomUUID();
    await prisma.invoice.update({ where: { id }, data: { viewToken } });
  }

  const escapeHtml = (s: string) =>
    s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

  const safeBusinessName = escapeHtml(businessName);
  const safeInvoiceNumber = escapeHtml(invoiceNumber);
  const safeInvoiceDate = escapeHtml(invoiceDate);
  const safeDueDate = escapeHtml(dueDate);
  const safeCurrency = escapeHtml(currency);

  const emailSubject = subject ?? `فاتورة رقم ${safeInvoiceNumber} من ${safeBusinessName}`;
  const viewUrl = `${APP_URL}/invoice/${viewToken}`;

  const html = `
<!DOCTYPE html>
<html dir="rtl" lang="ar">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width"></head>
<body style="font-family:Arial,sans-serif;background:#f4f4f5;padding:40px 0;margin:0">
  <div style="max-width:560px;margin:0 auto;background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,.08)">
    <div style="background:#1d4ed8;padding:24px 32px">
      <div style="color:#fff;font-size:20px;font-weight:bold">${safeBusinessName}</div>
      <div style="color:#bfdbfe;font-size:14px;margin-top:4px">فاتورة رقم: ${safeInvoiceNumber}</div>
    </div>
    <div style="padding:32px">
      ${message ? `<p style="color:#374151;font-size:15px;margin:0 0 24px;line-height:1.6">${escapeHtml(message)}</p>` : ""}
      <table style="width:100%;border-collapse:collapse;margin-bottom:24px">
        <tr>
          <td style="padding:10px 0;border-bottom:1px solid #e5e7eb;color:#6b7280;font-size:14px">تاريخ الفاتورة</td>
          <td style="padding:10px 0;border-bottom:1px solid #e5e7eb;color:#111827;font-size:14px;text-align:left">${safeInvoiceDate}</td>
        </tr>
        ${safeDueDate ? `<tr>
          <td style="padding:10px 0;border-bottom:1px solid #e5e7eb;color:#6b7280;font-size:14px">تاريخ الاستحقاق</td>
          <td style="padding:10px 0;border-bottom:1px solid #e5e7eb;color:#111827;font-size:14px;text-align:left">${safeDueDate}</td>
        </tr>` : ""}
        <tr>
          <td style="padding:12px 0;color:#111827;font-size:16px;font-weight:bold">المبلغ الإجمالي</td>
          <td style="padding:12px 0;color:#1d4ed8;font-size:20px;font-weight:bold;text-align:left">${totalAmount.toLocaleString("ar-EG")} ${safeCurrency}</td>
        </tr>
      </table>
      <a href="${viewUrl}" style="display:inline-block;background:#1d4ed8;color:#fff;font-weight:bold;font-size:15px;padding:14px 32px;border-radius:10px;text-decoration:none;margin-bottom:24px">
        عرض الفاتورة
      </a>
      <p style="color:#9ca3af;font-size:12px;margin:16px 0 0">
        هذه رسالة تلقائية من منصة محاسب Ai — يرجى عدم الرد على هذا البريد.
      </p>
    </div>
  </div>
</body>
</html>`;

  if (!resend) {
    console.log(`[INVOICE-EMAIL] to=${to} invoiceId=${id}`);
    return NextResponse.json({ sent: true, preview: true });
  }

  const result = await resend.emails.send({ from: FROM_EMAIL, to, subject: emailSubject, html });
  if (result.error) {
    console.error("[invoice-send] resend error:", result.error.message);
    return NextResponse.json({ error: "فشل في إرسال البريد الإلكتروني" }, { status: 500 });
  }

  return NextResponse.json({ sent: true, messageId: result.data?.id });
  } catch (err) {
    console.error("[invoices/[id]/send POST]", err);
    return NextResponse.json({ error: "حدث خطأ في إرسال الفاتورة" }, { status: 500 });
  }
}
