import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const schema = z.object({ email: z.string().email() });

// Clears OTP rate-limit records for a specific email so the user can log in again.
// Secured with ADMIN_SECRET — never expose this URL publicly.
export async function POST(req: NextRequest) {
  const secret = process.env.ADMIN_SECRET;
  const auth = req.headers.get("authorization");
  if (!secret || auth !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => ({}));
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "email required" }, { status: 400 });
  }

  const { email } = parsed.data;
  const { count } = await prisma.otpCode.deleteMany({
    where: { email: email.toLowerCase() },
  });

  return NextResponse.json({ ok: true, deleted: count, email });
}
