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
  // Single SQL statement instead of N individual updates
  await prisma.$executeRaw`
    UPDATE "Business"
    SET "trialEndsAt" = "createdAt" + INTERVAL '14 days'
    WHERE plan = 'FREE_TRIAL'
      AND ("trialEndsAt" IS NULL OR "trialEndsAt" < "createdAt" + INTERVAL '14 days')
  `;

  // Fetch the updated rows for the response log
  const businesses = await prisma.business.findMany({
    where: { plan: "FREE_TRIAL" },
    select: { name: true, trialEndsAt: true },
    orderBy: { name: "asc" },
  });

  const updated = businesses.map(b => `${b.name} → ${b.trialEndsAt?.toISOString().split("T")[0] ?? "-"}`);

  return NextResponse.json({
    updated: updated.length,
    businesses: updated,
  });
  } catch (err) {
    console.error("[admin/extend-trials POST]", err);
    return NextResponse.json({ error: "حدث خطأ" }, { status: 500 });
  }
}
