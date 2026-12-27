import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const CORE_ACCOUNTS = [
  { code: "1100", name: "Cash & Banks",              nameAr: "النقدية والبنوك",                    type: "ASSET",     isSystem: true },
  { code: "1200", name: "Accounts Receivable",        nameAr: "المدينون والعملاء",                  type: "ASSET",     isSystem: true },
  { code: "1500", name: "Fixed Assets",               nameAr: "الأصول الثابتة",                     type: "ASSET",     isSystem: true },
  { code: "1600", name: "Accumulated Depreciation",   nameAr: "مجمع الاهتلاك",                       type: "ASSET",     isSystem: true },
  { code: "2100", name: "Accounts Payable",           nameAr: "الدائنون والموردون",                  type: "LIABILITY", isSystem: true },
  { code: "2200", name: "VAT Payable",                nameAr: "ضريبة القيمة المضافة المستحقة",      type: "LIABILITY", isSystem: true },
  { code: "3100", name: "Owner Equity",               nameAr: "حقوق الملكية",                        type: "EQUITY",    isSystem: true },
  { code: "3120", name: "Retained Earnings",          nameAr: "الأرباح المبقّاة",                    type: "EQUITY",    isSystem: true },
  { code: "4100", name: "Sales Revenue",              nameAr: "إيرادات المبيعات",                    type: "REVENUE",   isSystem: true },
  { code: "4200", name: "Service Revenue",            nameAr: "إيرادات الخدمات",                     type: "REVENUE",   isSystem: true },
  { code: "5100", name: "Cost of Goods Sold",         nameAr: "تكلفة البضاعة المباعة",              type: "EXPENSE",   isSystem: true },
  { code: "5200", name: "Operating Expenses",         nameAr: "المصروفات التشغيلية",                 type: "EXPENSE",   isSystem: true },
  { code: "5400", name: "Salaries & Wages",           nameAr: "الرواتب والأجور",                     type: "EXPENSE",   isSystem: true },
  { code: "5500", name: "Rent",                       nameAr: "الإيجار",                              type: "EXPENSE",   isSystem: true },
  { code: "5600", name: "Depreciation",               nameAr: "اهتلاك الأصول",                       type: "EXPENSE",   isSystem: true },
] as const;

// GET — list all client businesses managed by this practice
export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (session.user.role !== "OWNER") {
    return NextResponse.json({ error: "Only the practice owner can manage clients" }, { status: 403 });
  }

  const practiceId = session.user.primaryBusinessId ?? session.user.businessId;

  try {
    const clients = await prisma.business.findMany({
      where: { managedByBusinessId: practiceId },
      select: {
        id: true, name: true, country: true, baseCurrency: true, plan: true,
        onboardingCompleted: true, taxNumber: true, createdAt: true,
        lsCurrentPeriodEnd: true,
        _count: { select: { users: true } },
      },
      orderBy: { createdAt: "asc" },
    });

    return NextResponse.json({ clients });
  } catch (err) {
    console.error("[practice/clients GET]", err);
    return NextResponse.json({ error: "فشل في جلب العملاء" }, { status: 500 });
  }
}

// POST — create a new client business under this practice
const createClientSchema = z.object({
  name: z.string().min(2, "Business name must be at least 2 characters").max(200),
  country: z.string().length(2).default("EG"),
  baseCurrency: z.string().min(3).max(3).default("EGP"),
  taxNumber: z.string().max(50).optional(),
});

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (session.user.role !== "OWNER") {
    return NextResponse.json({ error: "Only the practice owner can add clients" }, { status: 403 });
  }

  const practiceId = session.user.primaryBusinessId ?? session.user.businessId;
  let rawBody: unknown;
  try { rawBody = await req.json(); } catch { return NextResponse.json({ error: "Invalid request" }, { status: 400 }); }
  const clientParsed = createClientSchema.safeParse(rawBody);
  if (!clientParsed.success) return NextResponse.json({ error: clientParsed.error.errors[0].message }, { status: 400 });
  const { name, country, baseCurrency, taxNumber } = clientParsed.data;

  try {
    const client = await prisma.business.create({
      data: {
        name,
        country,
        baseCurrency,
        taxNumber,
        managedByBusinessId: practiceId,
        onboardingCompleted: true, // practice manages onboarding externally
        plan: "FREE_TRIAL",
      },
      select: {
        id: true, name: true, country: true, baseCurrency: true, plan: true, createdAt: true,
      },
    });

    // Seed core chart of accounts for the new client business
    await prisma.account.createMany({
      data: CORE_ACCOUNTS.map((a) => ({ ...a, businessId: client.id })),
      skipDuplicates: true,
    });

    return NextResponse.json({ client }, { status: 201 });
  } catch (err) {
    console.error("[practice/clients POST]", err);
    return NextResponse.json({ error: "فشل في إنشاء العميل" }, { status: 500 });
  }
}
