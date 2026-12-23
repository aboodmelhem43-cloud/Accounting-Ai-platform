import { NextRequest, NextResponse } from "next/server";
import { timingSafeEqual } from "crypto";
import { isSuperAdmin } from "@/lib/admin";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

// One-shot endpoint to fix existing FREE_TRIAL accounts created under the old limit.
// Updates trialEndsAt to createdAt + 14 days for every FREE_TRIAL business where
// the corrected date is later than the current trialEndsAt.
// Protected by ADMIN_SECRET env variable, or a super-admin session.
export async function POST(req: NextRequest) {
  const secret = req.headers.get("x-admin-secret");
  const adminSecret = process.env.ADMIN_SECRET;
  const secretMatch = secret && adminSecret &&
    secret.length === adminSecret.length &&
    timingSafeEqual(Buffer.from(secret), Buffer.from(adminSecret));
  if (!secretMatch) {
    // Also allow super-admin session (belt-and-suspenders)
    const { getServerSession } = await import("next-auth");
    const { authOptions } = await import("@/lib/auth");
    const session = await getServerSession(authOptions);
    if (!session || !isSuperAdmin(session.user.email)) {
      return NextResponse.json({ error: "غير مصرح" }, { status: 403 });
    }
  }

  try {
  const businesses = await prisma.business.findMany({
    where: { plan: "FREE_TRIAL" },
    select: { id: true, name: true, createdAt: true, trialEndsAt: true },
  });

  const updated: string[] = [];
  for (const biz of businesses) {
    const correctedEnd = new Date(biz.createdAt);
    correctedEnd.setDate(correctedEnd.getDate() + 14);

    const current = biz.trialEndsAt ? new Date(biz.trialEndsAt) : new Date(0);
    if (correctedEnd > current) {
      await prisma.business.update({
        where: { id: biz.id },
        data: { trialEndsAt: correctedEnd },
      });
      updated.push(`${biz.name} → ${correctedEnd.toISOString().split("T")[0]}`);
    }
  }

  return NextResponse.json({
    updated: updated.length,
    businesses: updated,
  });
  } catch (err) {
    console.error("[admin/extend-trials POST]", err);
    return NextResponse.json({ error: "حدث خطأ" }, { status: 500 });
  }
}
