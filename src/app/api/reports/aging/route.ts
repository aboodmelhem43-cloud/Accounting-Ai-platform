import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import type { ExtractedInvoiceData } from "@/types";

export const dynamic = "force-dynamic";


interface AgingRow {
  contactName: string;
  current: number;
  days30: number;
  days60: number;
  days90: number;
  total: number;
}


export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const type = searchParams.get("type");

  if (type !== "AR" && type !== "AP") {
    return NextResponse.json({ error: "type يجب أن يكون AR أو AP" }, { status: 400 });
  }

  const businessId = session.user.businessId;

  try {
  const AGING_CAP = 2000;
  const invoices = await prisma.invoice.findMany({
    where: {
      businessId,
      invoiceType: type === "AR" ? "SALES" : "PURCHASE",
      status: "CONFIRMED",
      paymentStatus: { not: "PAID" },
    },
    select: {
      id: true,
      createdAt: true,
      dueDate: true,
      extractedData: true,
      payments: { select: { amount: true } },
    },
    take: AGING_CAP,
  });

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const map = new Map<string, AgingRow>();

  for (const inv of invoices) {
    const data = inv.extractedData as Partial<ExtractedInvoiceData> | null;
    const contactName =
      (type === "AR" ? data?.customerName : data?.vendorName) ?? "Unknown";
    const totalAmount = data?.totalAmount ?? data?.grandTotal ?? 0;
    const paidAmount = inv.payments.reduce((s, p) => s + Number(p.amount), 0);
    const amount = Math.max(0, totalAmount - paidAmount);

    // Aging is measured from the due date; fall back to invoice date, then createdAt
    const dueDateRaw = inv.dueDate ?? (data?.dueDate ? new Date(data.dueDate) : null);
    const invoiceDateRaw = data?.invoiceDate;
    const referenceDate = dueDateRaw
      ? new Date(dueDateRaw)
      : invoiceDateRaw
      ? new Date(invoiceDateRaw)
      : inv.createdAt;

    const daysDiff = Math.max(
      0,
      Math.floor((today.getTime() - referenceDate.getTime()) / (1000 * 60 * 60 * 24))
    );

    if (!map.has(contactName)) {
      map.set(contactName, { contactName, current: 0, days30: 0, days60: 0, days90: 0, total: 0 });
    }

    const row = map.get(contactName)!;
    row.total += amount;

    if (daysDiff <= 30) row.current += amount;
    else if (daysDiff <= 60) row.days30 += amount;
    else if (daysDiff <= 90) row.days60 += amount;
    else row.days90 += amount;
  }

    const rows = Array.from(map.values()).sort((a, b) => b.total - a.total);
    return NextResponse.json({ type, rows });
  } catch (err) {
    const name = err instanceof Error ? err.constructor.name : "";
    const isDbError = name.includes("Prisma") || (err instanceof Error && (err.message.includes("prisma") || /^P\d{4}/.test(err.message)));
    const message = isDbError ? "خطأ في الخادم" : (err instanceof Error ? err.message : "خطأ في الخادم");
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
