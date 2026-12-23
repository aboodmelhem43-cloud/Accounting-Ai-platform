import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { logAudit } from "@/lib/audit";
import { sendJvRejectedEmail } from "@/lib/email";
import { isEmailEnabled } from "@/lib/email-prefs";

export const dynamic = "force-dynamic";

const schema = z.object({
  reason: z.string().min(1).max(500),
});

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });

  if (session.user.role !== "OWNER") {
    return NextResponse.json({ error: "صلاحيات المالك مطلوبة للرفض" }, { status: 403 });
  }

  const body = await req.json().catch(() => ({}));
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "سبب الرفض مطلوب" }, { status: 400 });
  }

  const { id } = await params;
  try {
  const entry = await prisma.journalEntry.findFirst({
    where: { id, businessId: session.user.businessId },
  });

  if (!entry) return NextResponse.json({ error: "القيد غير موجود" }, { status: 404 });
  if (entry.status !== "PENDING_REVIEW") {
    return NextResponse.json({ error: "القيد ليس بانتظار المراجعة" }, { status: 400 });
  }

  const updated = await prisma.journalEntry.update({
    where: { id },
    data: {
      status: "REJECTED",
      reviewedById: session.user.id,
      reviewedAt: new Date(),
      updatedById: session.user.id,
      rejectionReason: parsed.data.reason,
    },
  });

  await logAudit({
    businessId: session.user.businessId,
    userId: session.user.id,
    userName: session.user.name ?? undefined,
    userEmail: session.user.email,
    action: "REJECT",
    entity: "JournalEntry",
    entityId: id,
    description: `رفض القيد: ${entry.description} — السبب: ${parsed.data.reason}`,
  });

  // إرسال إشعار للمحاسب الذي قدّم القيد
  if (entry.submittedById) {
    const submitter = await prisma.user.findUnique({
      where: { id: entry.submittedById },
      select: { id: true, email: true },
    });
    const business = await prisma.business.findUnique({
      where: { id: session.user.businessId },
      select: { name: true },
    });
    if (submitter?.email && await isEmailEnabled(submitter.id, "jvRejected")) {
      sendJvRejectedEmail({
        accountantEmail: submitter.email,
        ownerName: session.user.name ?? session.user.email,
        entryDescription: entry.description,
        entryId: id,
        rejectionReason: parsed.data.reason,
        businessName: business?.name ?? "",
      }).catch((e) => console.error("[email] JV reject notification failed:", e));
    }
  }

  return NextResponse.json({ status: updated.status });
  } catch (err) {
    console.error("[journal/[id]/reject PATCH]", err);
    return NextResponse.json({ error: "حدث خطأ" }, { status: 500 });
  }
}
