import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import { Prisma } from "@prisma/client";

export const dynamic = "force-dynamic";

const createSchema = z.object({
  code: z.string().min(1).max(20).regex(/^[A-Za-z0-9-]+$/, "الرمز يقبل أحرف وأرقام وشرطة فقط"),
  name: z.string().min(1).max(100),
  nameAr: z.string().max(100).optional(),
});

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const activeOnly = searchParams.get("activeOnly") === "true";

  try {
    const centers = await prisma.costCenter.findMany({
      where: {
        businessId: session.user.businessId,
        ...(activeOnly ? { isActive: true } : {}),
      },
      orderBy: { code: "asc" },
      take: 500,
    });
    return NextResponse.json(centers);
  } catch {
    return NextResponse.json({ error: "خطأ في تحميل مراكز التكلفة" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });

  let body: unknown;
  try { body = await req.json(); } catch { return NextResponse.json({ error: "طلب غير صالح" }, { status: 400 }); }

  const parsed = createSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "بيانات غير صالحة", details: parsed.error.flatten() }, { status: 400 });

  try {
    const center = await prisma.costCenter.create({
      data: {
        businessId: session.user.businessId,
        code: parsed.data.code,
        name: parsed.data.name,
        nameAr: parsed.data.nameAr,
      },
    });
    return NextResponse.json(center, { status: 201 });
  } catch (err: unknown) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      return NextResponse.json({ error: "رمز مركز التكلفة مستخدم مسبقاً" }, { status: 409 });
    }
    return NextResponse.json({ error: "خطأ في إنشاء مركز التكلفة" }, { status: 500 });
  }
}
