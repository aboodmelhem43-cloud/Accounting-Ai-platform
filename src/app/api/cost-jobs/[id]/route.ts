import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import { CostJobStatus } from "@prisma/client";

export const dynamic = "force-dynamic";

const patchSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  nameAr: z.string().max(100).optional(),
  status: z.nativeEnum(CostJobStatus).optional(),
  endDate: z.string().optional().refine((s) => !s || !isNaN(new Date(s).getTime()), { message: "تاريخ غير صالح" }),
  budgetAmount: z.number().min(0).optional(),
  description: z.string().max(2000).optional(),
});

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });

  const { id } = await params;
  try {
    const job = await prisma.costJob.findUnique({
      where: { id },
      include: { _count: { select: { lines: true } } },
    });
    if (!job || job.businessId !== session.user.businessId) {
      return NextResponse.json({ error: "غير موجود" }, { status: 404 });
    }
    return NextResponse.json(job);
  } catch {
    return NextResponse.json({ error: "خطأ في تحميل المشروع" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });

  const { id } = await params;
  try {
    const job = await prisma.costJob.findUnique({ where: { id }, select: { businessId: true } });
    if (!job || job.businessId !== session.user.businessId) {
      return NextResponse.json({ error: "غير موجود" }, { status: 404 });
    }
  } catch {
    return NextResponse.json({ error: "خطأ في تحميل المشروع" }, { status: 500 });
  }

  let body: unknown;
  try { body = await req.json(); } catch { return NextResponse.json({ error: "طلب غير صالح" }, { status: 400 }); }

  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "بيانات غير صالحة", details: parsed.error.flatten() }, { status: 400 });

  try {
    const { endDate, status: newStatus, ...rest } = parsed.data;

    // منع الانتقال من CANCELLED إلى أي حالة أخرى (لا يمكن إعادة فتح مشروع ملغى)
    if (newStatus !== undefined) {
      const current = await prisma.costJob.findUnique({ where: { id }, select: { status: true } });
      if (current?.status === "CANCELLED" && newStatus !== "CANCELLED") {
        return NextResponse.json({ error: "لا يمكن تغيير حالة مشروع ملغى" }, { status: 409 });
      }
    }

    const updated = await prisma.costJob.update({
      where: { id },
      data: {
        ...rest,
        ...(newStatus !== undefined ? { status: newStatus } : {}),
        ...(endDate !== undefined ? { endDate: new Date(endDate) } : {}),
      },
    });
    return NextResponse.json(updated);
  } catch {
    return NextResponse.json({ error: "خطأ في تحديث المشروع" }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });

  const { id } = await params;
  try {
    const job = await prisma.costJob.findUnique({
      where: { id },
      include: { _count: { select: { lines: true } } },
    });
    if (!job || job.businessId !== session.user.businessId) {
      return NextResponse.json({ error: "غير موجود" }, { status: 404 });
    }
    if (job._count.lines > 0) {
      return NextResponse.json({ error: "لا يمكن حذف مشروع مرتبط بقيود محاسبية" }, { status: 409 });
    }

    await prisma.costJob.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "خطأ في حذف المشروع" }, { status: 500 });
  }
}
