import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { createOtp } from "@/lib/otp";
import { sendOtpEmail } from "@/lib/email";
import { isSuperAdmin, ensureAdminAccount } from "@/lib/admin";
import { isIpRateLimited, getClientIp } from "@/lib/rate-limit";

const schema = z.object({
  email: z.string().email().max(200),
  password: z.string().max(128).optional(),
  lang: z.enum(["ar", "en"]).optional(),
});

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    if (await isIpRateLimited(ip, "send-otp")) {
      return NextResponse.json({ error: "too_many_requests" }, { status: 429 });
    }

    const body = await req.json();
    const { email, password, lang } = schema.parse(body);

    // Guard: verify DB is reachable before consuming OTP quota.
    // Neon free tier cold-starts take 10–30s; Vercel kills functions at 10s.
    // A 7s timeout here lets us return a clean 503 instead of a silent kill,
    // so the UI countdown retries without burning the user's OTP allowance.
    try {
      await Promise.race([
        prisma.$queryRaw`SELECT 1`,
        new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error("db-timeout")), 7000)
        ),
      ]);
    } catch {
      return NextResponse.json({ error: "db_unavailable" }, { status: 503 });
    }

    // Auto-provision admin account on first login — no registration needed
    if (isSuperAdmin(email)) {
      await ensureAdminAccount(email);
    }

    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    });

    // If password provided, validate it — use the same error regardless of whether account
    // exists to prevent email enumeration (timing is equalized via dummy bcrypt compare)
    if (password && password.trim() && !isSuperAdmin(email)) {
      if (!user) {
        await bcrypt.compare(password, "$2b$12$dummyhashplaceholderfortimingXX");
        return NextResponse.json({ error: "invalid_credentials" }, { status: 401 });
      }
      const isValid = await bcrypt.compare(password, user.passwordHash);
      if (!isValid) {
        return NextResponse.json({ error: "invalid_credentials" }, { status: 401 });
      }
    } else if (!user) {
      // No password provided and no account — silently ignore (OTP-only flow)
      return NextResponse.json({ sent: true });
    }

    const code = await createOtp(email, "login");
    await sendOtpEmail(email, code, "login", lang ?? "ar");

    return NextResponse.json({ sent: true });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "بيانات غير صحيحة" }, { status: 400 });
    }
    if (error instanceof Error && error.message === "rate_limited") {
      return NextResponse.json({ error: "otp_rate_limited" }, { status: 429 });
    }
    console.error("[send-otp/login]", error);
    return NextResponse.json({ error: "حدث خطأ" }, { status: 500 });
  }
}
