import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { logAudit } from "@/lib/audit";
import { sendJvApprovedEmail } from "@/lib/email";
import { isEmailEnabled } from "@/lib/email-prefs";

export const dynamic = "force-dynamic";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });

  if (session.user.role !== "OWNER") {
    return NextResponse.json({ error: "صلاحيات المالك مطلوبة للموافقة" }, { status: 403 });
  }

  const { id } = await params;
  const entry = await prisma.journalEntry.findFirst({
    where: { id, businessId: session.user.businessId },
  });

  if (!entry) return NextResponse.json({ error: "القيد غير موجود" }, { status: 404 });
  if (entry.status !== "PENDING_REVIEW") {
    return NextResponse.json({ error: "القيد ليس بانتظار المراجعة" }, { status: 400 });
  }

  // التحقق من أن الفترة المحاسبية للقيد ليست مقفلة
  const entryYear = entry.date.getFullYear();
  const entryMonth = entry.date.getMonth() + 1;
  const lockedPeriod = await prisma.accountingPeriod.findUnique({
    where: { businessId_year_month: { businessId: session.user.businessId, year: entryYear, month: entryMonth } },
    select: { status: true },
  });
  if (lockedPeriod?.status === "CLOSED") {
    return NextResponse.json({ error: "الفترة المحاسبية مقفلة — لا يمكن الموافقة على قيد في فترة مقفلة" }, { status: 409 });
  }

  let updated: { status: string };
  try {
    updated = await prisma.journalEntry.update({
      where: { id },
      data: {
        status: "POSTED",
        reviewedById: session.user.id,
        reviewedAt: new Date(),
        updatedById: session.user.id,
        rejectionReason: null,
      },
    });
  } catch (err) {
    console.error("[journal/approve] DB error:", err);
    return NextResponse.json({ error: "فشل في تحديث القيد" }, { status: 500 });
  }

  await logAudit({
    businessId: session.user.businessId,
    userId: session.user.id,
    userName: session.user.name ?? undefined,
    userEmail: session.user.email,
    action: "POST",
    entity: "JournalEntry",
    entityId: id,
    description: `موافقة وترحيل القيد: ${entry.description}`,
  }).catch((e) => console.error("[journal/approve] audit log failed:", e));

  // إرسال إشعار للمحاسب الذي قدّم القيد
  if (entry.submittedById) {
    const submitter = await prisma.user.findUnique({
      where: { id: entry.submittedById },
      select: { id: true, email: true },
    }).catch(() => null);
    const business = await prisma.business.findUnique({
      where: { id: session.user.businessId },
      select: { name: true },
    }).catch(() => null);
    if (submitter?.email && await isEmailEnabled(submitter.id, "jvApproved").catch(() => false)) {
      sendJvApprovedEmail({
        accountantEmail: submitter.email,
        ownerName: session.user.name ?? session.user.email,
        entryDescription: entry.description,
        entryId: id,
        businessName: business?.name ?? "",
      }).catch((e) => console.error("[email] JV approve notification failed:", e));
    }
  }

  return NextResponse.json({ status: updated.status });
}
