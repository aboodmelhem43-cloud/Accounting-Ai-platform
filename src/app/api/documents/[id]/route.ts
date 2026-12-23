import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });

  const { id } = await params;
  const businessId = session.user.businessId;

  try {
    await prisma.storedDocument.deleteMany({
      where: { id, businessId },
    });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[documents/[id] DELETE]", err);
    return NextResponse.json({ error: "حدث خطأ" }, { status: 500 });
  }
}
