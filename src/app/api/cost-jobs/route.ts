import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import { Prisma, CostJobStatus } from "@prisma/client";
import { checkActivePlan } from "@/lib/plans";

export const dynamic = "force-dynamic";

const createSchema = z.object({
  code: z.string().min(1).max(20).regex(/^[A-Za-z0-9-]+$/, "الرمز يقبل أحرف وأرقام وشرطة فقط"),
  name: z.string().min(1).max(100),
  nameAr: z.string().max(100).optional(),
  startDate: z.string().min(1).refine((s) => !isNaN(new Date(s).getTime()), { message: "تاريخ غير صالح" }),
  endDate: z.string().optional().refine((s) => !s || !isNaN(new Date(s).getTime()), { message: "تاريخ غير صالح" }),
  budgetAmount: z.number().min(0).optional(),
  description: z.string().max(2000).optional(),
}).refine((d) => {
  if (!d.endDate) return true;
  return new Date(d.endDate) >= new Date(d.startDate);
}, { message: "تاريخ الانتهاء يجب أن يكون بعد تاريخ البدء", path: ["endDate"] });

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const statusParam = searchParams.get("status");
  const validStatuses = Object.values(CostJobStatus) as string[];
  const statusFilter = statusParam && validStatuses.includes(statusParam)
    ? (statusParam as CostJobStatus)
    : undefined;

  try {
    const jobs = await prisma.costJob.findMany({
      where: {
        businessId: session.user.businessId,
        ...(statusFilter ? { status: statusFilter } : {}),
      },
      orderBy: { startDate: "desc" },
      take: 500,
      include: { _count: { select: { lines: true } } },
    });
    return NextResponse.json(jobs);
  } catch {
    return NextResponse.json({ error: "خطأ في تحميل المشاريع" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });

  const planOk = await checkActivePlan(session.user.businessId);
  if (!planOk) return NextResponse.json({ error: "انتهت فترة الاشتراك" }, { status: 403 });

  let body: unknown;
  try { body = await req.json(); } catch { return NextResponse.json({ error: "طلب غير صالح" }, { status: 400 }); }

  const parsed = createSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "بيانات غير صالحة", details: parsed.error.flatten() }, { status: 400 });

  const { code, name, nameAr, startDate, endDate, budgetAmount, description } = parsed.data;

  try {
    const job = await prisma.costJob.create({
      data: {
        businessId: session.user.businessId,
        code,
        name,
        nameAr,
        startDate: new Date(startDate),
        endDate: endDate ? new Date(endDate) : undefined,
        budgetAmount: budgetAmount !== undefined ? budgetAmount : undefined,
        description,
      },
    });
    return NextResponse.json(job, { status: 201 });
  } catch (err: unknown) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      return NextResponse.json({ error: "رمز المشروع مستخدم مسبقاً" }, { status: 409 });
    }
    return NextResponse.json({ error: "خطأ في إنشاء المشروع" }, { status: 500 });
  }
}
