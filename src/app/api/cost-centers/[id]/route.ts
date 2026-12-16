import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

export const dynamic = "force-dynamic";

const patchSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  nameAr: z.string().max(100).optional(),
  isActive: z.boolean().optional(),
});

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });

  const { id } = await params;
  try {
    const center = await prisma.costCenter.findUnique({ where: { id } });
    if (!center || center.businessId !== session.user.businessId) {
      return NextResponse.json({ error: "غير موجود" }, { status: 404 });
    }
    return NextResponse.json(center);
  } catch {
    return NextResponse.json({ error: "خطأ في تحميل مركز التكلفة" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });

  const { id } = await params;
  const center = await prisma.costCenter.findUnique({ where: { id }, select: { businessId: true } });
  if (!center || center.businessId !== session.user.businessId) {
    return NextResponse.json({ error: "غير موجود" }, { status: 404 });
  }

  let body: unknown;
  try { body = await req.json(); } catch { return NextResponse.json({ error: "طلب غير صالح" }, { status: 400 }); }

  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "بيانات غير صالحة", details: parsed.error.flatten() }, { status: 400 });

  try {
    const updated = await prisma.costCenter.update({ where: { id }, data: parsed.data });
    return NextResponse.json(updated);
  } catch {
    return NextResponse.json({ error: "خطأ في تحديث مركز التكلفة" }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });

  const { id } = await params;
  try {
    const center = await prisma.costCenter.findUnique({
      where: { id },
      include: { _count: { select: { lines: true } } },
    });
    if (!center || center.businessId !== session.user.businessId) {
      return NextResponse.json({ error: "غير موجود" }, { status: 404 });
    }
    if (center._count.lines > 0) {
      return NextResponse.json({ error: "لا يمكن حذف مركز تكلفة مرتبط بقيود محاسبية" }, { status: 409 });
    }
    await prisma.costCenter.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "خطأ في حذف مركز التكلفة" }, { status: 500 });
  }
}
