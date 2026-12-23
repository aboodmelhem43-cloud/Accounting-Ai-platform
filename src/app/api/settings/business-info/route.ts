import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getComplianceModule } from "@/compliance";
import { toInvoiceCompliance } from "@/lib/invoice-compliance";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });

  try {
    const business = await prisma.business.findUnique({
      where: { id: session.user.businessId },
      select: { name: true, country: true, baseCurrency: true, taxNumber: true, address: true, phone: true, logo: true, defaultPaymentTerms: true, invoiceNumberPrefix: true, invoiceNumberSeed: true },
    });

    const compliance = toInvoiceCompliance(getComplianceModule(business?.country ?? "EG"));
    return NextResponse.json({ ...(business ?? {}), compliance });
  } catch (err) {
    console.error("[settings/business-info] DB error:", err);
    return NextResponse.json({ error: "فشل في جلب بيانات المنشأة" }, { status: 500 });
  }
}
