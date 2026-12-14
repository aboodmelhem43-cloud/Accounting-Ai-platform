import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import { createJournalEntry } from "@/lib/ledger";
import { checkActivePlan } from "@/lib/plans";
import { JournalEntryStatus } from "@prisma/client";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const page = Math.max(1, Number(searchParams.get("page") ?? 1));
  const statusParam = searchParams.get("status");
  const validStatuses = Object.values(JournalEntryStatus) as string[];
  const statusFilter = statusParam && validStatuses.includes(statusParam)
    ? (statusParam as JournalEntryStatus)
    : undefined;
  const limit = 20;

  const where = {
    businessId: session.user.businessId,
    ...(statusFilter ? { status: statusFilter } : {}),
  };

  try {
    const [entries, total] = await Promise.all([
      prisma.journalEntry.findMany({
        where,
        orderBy: { date: "desc" },
        skip: (page - 1) * limit,
        take: limit,
        include: {
          lines: { include: { account: { select: { code: true, name: true, nameAr: true, type: true } } } },
          creator:   { select: { name: true, email: true } },
          updater:   { select: { name: true, email: true } },
          submitter: { select: { name: true, email: true } },
          reviewer:  { select: { name: true, email: true } },
        },
      }),
      prisma.journalEntry.count({ where }),
    ]);

    return NextResponse.json({ entries, total, page, pages: Math.ceil(total / limit) });
  } catch {
    return NextResponse.json({ error: "خطأ في تحميل القيود" }, { status: 500 });
  }
}

const MAX_AMOUNT = 1_000_000_000;

const journalLineSchema = z.object({
  accountId: z.string().min(1),
  debit: z.number().min(0).max(MAX_AMOUNT),
  credit: z.number().min(0).max(MAX_AMOUNT),
  description: z.string().max(500).optional(),
  costCenterId: z.string().min(1).optional(),
  costJobId: z.string().min(1).optional(),
});

const createJournalSchema = z.object({
  date: z.string().min(1).refine((s) => !isNaN(new Date(s).getTime()), { message: "تاريخ غير صالح" }),
  description: z.string().min(1).max(500),
  status: z.enum(["DRAFT", "PENDING_REVIEW", "POSTED"]).default("POSTED"),
  lines: z.array(journalLineSchema).min(2).max(200),
});

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });

  if (!await checkActivePlan(session.user.businessId)) {
    return NextResponse.json({ error: "plan_expired", message: "انتهت فترة التجربة المجانية. يرجى الترقية للاستمرار." }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "طلب غير صالح" }, { status: 400 });
  }

  const parsed = createJournalSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "بيانات غير صالحة", details: parsed.error.flatten() }, { status: 400 });
  }

  const { date, description, status, lines } = parsed.data;

  try {
    // Validate that all accountIds belong to this business
    const accountIds = [...new Set(lines.map((l) => l.accountId))];
    const validAccounts = await prisma.account.findMany({
      where: { id: { in: accountIds }, businessId: session.user.businessId },
      select: { id: true },
    });
    if (validAccounts.length !== accountIds.length) {
      return NextResponse.json({ error: "حساب غير صالح" }, { status: 400 });
    }

    // Validate costCenterIds and costJobIds belong to this business
    const costCenterIds = [...new Set(lines.map((l) => l.costCenterId).filter(Boolean))] as string[];
    if (costCenterIds.length > 0) {
      const validCenters = await prisma.costCenter.findMany({
        where: { id: { in: costCenterIds }, businessId: session.user.businessId },
        select: { id: true },
      });
      if (validCenters.length !== costCenterIds.length) {
        return NextResponse.json({ error: "مركز تكلفة غير صالح" }, { status: 400 });
      }
    }
    const costJobIds = [...new Set(lines.map((l) => l.costJobId).filter(Boolean))] as string[];
    if (costJobIds.length > 0) {
      const validJobs = await prisma.costJob.findMany({
        where: { id: { in: costJobIds }, businessId: session.user.businessId },
        select: { id: true },
      });
      if (validJobs.length !== costJobIds.length) {
        return NextResponse.json({ error: "مشروع غير صالح" }, { status: 400 });
      }
    }

    // ACCOUNTANT cannot post directly — force to DRAFT if they somehow pass POSTED
    const resolvedStatus = session.user.role === "OWNER" ? status : (status === "POSTED" ? "DRAFT" : status);

    const entry = await createJournalEntry({
      businessId: session.user.businessId,
      userId: session.user.id,
      date: new Date(date),
      description,
      sourceType: "MANUAL",
      status: resolvedStatus,
      lines,
    });
    return NextResponse.json({ id: entry.id }, { status: 201 });
  } catch (err) {
    const name = err instanceof Error ? err.constructor.name : "";
    const isDbError = name.includes("Prisma") || (err instanceof Error && (err.message.includes("prisma") || /^P\d{4}/.test(err.message)));
    const message = isDbError ? "خطأ في الخادم" : (err instanceof Error ? err.message : "خطأ في الخادم");
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
