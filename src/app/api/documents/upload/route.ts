import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { checkActivePlan } from "@/lib/plans";
import { detectMimeType } from "@/lib/file-magic";
import path from "path";
import fs from "fs/promises";
import { put } from "@vercel/blob";
import { randomBytes } from "crypto";

export const dynamic = "force-dynamic";

const MAX_SIZE = 10 * 1024 * 1024; // 10MB
const ALLOWED_TYPES = new Set(["application/pdf", "image/jpeg", "image/png", "image/webp"]);
const ALLOWED_EXTS = new Set(["pdf", "jpg", "jpeg", "png", "webp"]);

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });

  const businessId = session.user.businessId;

  if (!await checkActivePlan(businessId)) {
    return NextResponse.json({ error: "plan_expired", message: "انتهت فترة التجربة المجانية. يرجى الترقية للاستمرار." }, { status: 403 });
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    const rawName = (formData.get("name") as string | null) ?? "document";
    const name = rawName.slice(0, 200);
    const ALLOWED_DOC_TYPES = new Set(["INVOICE", "CONTRACT", "RECEIPT", "OTHER", "REPORT", "TAX", "BANK_STATEMENT"]);
    const rawType = (formData.get("type") as string | null) ?? "OTHER";
    const type = ALLOWED_DOC_TYPES.has(rawType) ? rawType : "OTHER";
    const invoiceId = formData.get("invoiceId") as string | null;

    if (!file) return NextResponse.json({ error: "لم يتم رفع ملف" }, { status: 400 });
    if (file.size > MAX_SIZE) return NextResponse.json({ error: "حجم الملف يتجاوز 10 ميجابايت" }, { status: 400 });
    if (!ALLOWED_TYPES.has(file.type)) {
      return NextResponse.json({ error: "نوع الملف غير مسموح به — PDF أو JPEG أو PNG أو WebP فقط" }, { status: 400 });
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // تحقق من magic bytes — لا نثق بـ MIME header من العميل
    const detectedMime = detectMimeType(buffer);
    if (!detectedMime || !ALLOWED_TYPES.has(detectedMime)) {
      return NextResponse.json({ error: "نوع الملف غير مسموح به — PDF أو JPEG أو PNG أو WebP فقط" }, { status: 400 });
    }

    // حفظ الملف — Vercel Blob في الإنتاج، محلي في بيئة التطوير
    const MIME_TO_EXT: Record<string, string> = {
      "application/pdf": "pdf",
      "image/jpeg": "jpg",
      "image/png": "png",
      "image/webp": "webp",
    };
    const ext = MIME_TO_EXT[detectedMime] ?? "pdf";
    const filename = `${randomBytes(16).toString("hex")}.${ext}`;
    let fileUrl: string;

    if (!process.env.BLOB_READ_WRITE_TOKEN) {
      // fallback: حفظ محلي عند غياب توكن Vercel Blob
      const uploadDir = path.join(process.cwd(), "public", "uploads", "docs");
      await fs.mkdir(uploadDir, { recursive: true });
      const filePath = path.join(uploadDir, filename);
      await fs.writeFile(filePath, buffer);
      fileUrl = `/uploads/docs/${filename}`;
    } else {
      // رفع الملف إلى Vercel Blob
      const blob = await put(filename, buffer, { access: "public" });
      fileUrl = blob.url;
    }

    // حفظ سجل المستند في قاعدة البيانات
    const doc = await prisma.storedDocument.create({
      data: { businessId, type, name, fileUrl },
    });

    // تحديث رابط PDF في الفاتورة إذا تم تمرير invoiceId
    if (invoiceId) {
      await prisma.invoice.update({
        where: { id: invoiceId, businessId },
        data: { pdfUrl: fileUrl },
      });
    }

    return NextResponse.json({ url: fileUrl, id: doc.id }, { status: 201 });
  } catch (error) {
    console.error("[documents/upload]", error);
    return NextResponse.json({ error: "فشل في رفع المستند" }, { status: 500 });
  }
}
