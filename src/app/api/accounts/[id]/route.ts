import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { logAudit } from "@/lib/audit";

export const dynamic = "force-dynamic";

const updateSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  nameAr: z.string().max(100).optional(),
  description: z.string().max(500).optional(),
});

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });

  const { id } = await params;

  const account = await prisma.account.findUnique({
    where: { id, businessId: session.user.businessId },
  });
  if (!account) return NextResponse.json({ error: "الحساب غير موجود" }, { status: 404 });
  if (account.isSystem) {
    return NextResponse.json({ error: "لا يمكن تعديل حسابات النظام الافتراضية" }, { status: 403 });
  }

  let body: unknown;
  try { body = await req.json(); } catch { return NextResponse.json({ error: "طلب غير صالح" }, { status: 400 }); }
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.errors[0].message }, { status: 400 });
  }

  const updated = await prisma.account.update({
    where: { id },
    data: parsed.data,
  });

  await logAudit({
    businessId: session.user.businessId,
    userId: session.user.id,
    action: "ACCOUNT_UPDATE",
    entity: "Account",
    entityId: id,
    description: `تحديث الحساب: ${updated.name}`,
  });

  return NextResponse.json(updated);
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });

  const { id } = await params;

  const account = await prisma.account.findUnique({ where: { id, businessId: session.user.businessId } });
  if (!account) return NextResponse.json({ error: "الحساب غير موجود" }, { status: 404 });
  if (account.isSystem) {
    return NextResponse.json({ error: "لا يمكن حذف حسابات النظام الافتراضية" }, { status: 403 });
  }

  // منع الحذف إذا كان الحساب مستخدماً في قيود
  const usedInJournal = await prisma.journalLine.findFirst({ where: { accountId: id } });
  if (usedInJournal) {
    return NextResponse.json(
      { error: "لا يمكن حذف هذا الحساب لأنه مستخدم في قيود محاسبية" },
      { status: 409 }
    );
  }

  await prisma.account.delete({ where: { id } });

  await logAudit({
    businessId: session.user.businessId,
    userId: session.user.id,
    action: "ACCOUNT_DELETE",
    entity: "Account",
    entityId: id,
    description: `حذف الحساب: ${account.name}`,
  });

  return NextResponse.json({ ok: true });
}
