import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { extractInvoiceData } from "@/lib/ai/extract-invoice";
import { checkInvoiceLimit } from "@/lib/plans";
import { isIpRateLimited } from "@/lib/rate-limit";
import { detectMimeType } from "@/lib/file-magic";
import path from "path";
import fs from "fs/promises";
import { put } from "@vercel/blob";
import { randomBytes } from "crypto";

export const dynamic = "force-dynamic";


const ALLOWED_TYPES: Record<string, "image/jpeg" | "image/png" | "image/webp" | "application/pdf"> = {
  "image/jpeg": "image/jpeg",
  "image/jpg": "image/jpeg",
  "image/png": "image/png",
  "image/webp": "image/webp",
  "application/pdf": "application/pdf",
};

const MAX_SIZE = 10 * 1024 * 1024; // 10MB

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });

  // Per-user rate limit to cap Claude Vision API spend (10 req/min via shared RateLimitEntry)
  if (await isIpRateLimited(`user:${session.user.id}`, "invoice-extract")) {
    return NextResponse.json({ error: "too_many_requests" }, { status: 429 });
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    const rawInvoiceType = ((formData.get("invoiceType") as string) ?? "PURCHASE").toUpperCase();
    if (rawInvoiceType !== "PURCHASE" && rawInvoiceType !== "SALES") {
      return NextResponse.json({ error: "invoiceType يجب أن يكون PURCHASE أو SALES" }, { status: 400 });
    }
    const invoiceType = rawInvoiceType as "PURCHASE" | "SALES";

    if (!file) return NextResponse.json({ error: "لم يتم رفع ملف" }, { status: 400 });
    if (file.size > MAX_SIZE) return NextResponse.json({ error: "حجم الملف يتجاوز 10 ميجابايت" }, { status: 400 });

    // قراءة الملف كـ Buffer
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // تحقق من magic bytes للتأكد من نوع الملف الحقيقي (لا نثق بـ MIME header من العميل)
    const detectedMime = detectMimeType(buffer);
    if (!detectedMime || !ALLOWED_TYPES[detectedMime]) {
      return NextResponse.json({ error: "نوع الملف غير مدعوم — يُقبل JPG، PNG، WebP، PDF فقط" }, { status: 400 });
    }
    const mediaType = ALLOWED_TYPES[detectedMime];

    // حفظ الملف — Vercel Blob في الإنتاج، محلي في بيئة التطوير
    const ALLOWED_EXTS: Record<string, string> = {
      "image/jpeg": "jpg",
      "image/png": "png",
      "image/webp": "webp",
      "application/pdf": "pdf",
    };
    const ext = ALLOWED_EXTS[detectedMime] ?? "bin";
    const filename = `${randomBytes(16).toString("hex")}.${ext}`;
    let fileUrl: string;

    if (!process.env.BLOB_READ_WRITE_TOKEN) {
      // Fallback to local filesystem — ephemeral on Vercel (files lost on redeploy). Set BLOB_READ_WRITE_TOKEN in production.
      console.warn("[invoices/upload] BLOB_READ_WRITE_TOKEN not set — writing to local filesystem. Files will be lost on Vercel redeploy.");
      const uploadDir = path.join(process.cwd(), "public", "uploads");
      await fs.mkdir(uploadDir, { recursive: true });
      const filePath = path.join(uploadDir, filename);
      await fs.writeFile(filePath, buffer);
      fileUrl = `/uploads/${filename}`;
    } else {
      // رفع الملف إلى Vercel Blob
      const blob = await put(filename, buffer, { access: "public" });
      fileUrl = blob.url;
    }

    // استخراج البيانات بالذكاء الاصطناعي
    const extractedData = await extractInvoiceData(buffer, mediaType, session.user.country);

    // فحص الحد وحفظ الفاتورة في معاملة واحدة لمنع حالة السباق (TOCTOU)
    let invoice: Awaited<ReturnType<typeof prisma.invoice.create>>;
    try {
      invoice = await prisma.$transaction(async (tx) => {
        const limitCheck = await checkInvoiceLimit(session.user.businessId, tx);
        if (!limitCheck.allowed) {
          const err = Object.assign(new Error("plan_limit"), { limit: limitCheck.limit, plan: limitCheck.plan });
          throw err;
        }
        return tx.invoice.create({
          data: {
            businessId: session.user.businessId,
            fileUrl,
            fileType: detectedMime,
            extractedData: extractedData as object,
            invoiceType,
            status: "PENDING_REVIEW",
          },
        });
      });
    } catch (txErr) {
      if (txErr instanceof Error && txErr.message === "plan_limit") {
        const { limit, plan } = txErr as Error & { limit: number; plan?: string };
        return NextResponse.json({
          error: "plan_limit",
          message: limit === 0
            ? "انتهت فترة التجربة المجانية. يرجى الترقية للاستمرار."
            : `وصلت للحد الأقصى (${limit} فاتورة/شهر). يرجى الترقية.`,
          plan,
        }, { status: 403 });
      }
      throw txErr;
    }

    return NextResponse.json({ invoiceId: invoice.id, extractedData }, { status: 201 });
  } catch (error) {
    console.error("[invoices/upload]", error);
    return NextResponse.json({ error: "فشل في معالجة الفاتورة، يرجى المحاولة مرة أخرى" }, { status: 500 });
  }
}


export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const pageRaw = Number(searchParams.get("page") ?? 1);
  const page = Number.isFinite(pageRaw) && pageRaw >= 1 ? Math.min(Math.floor(pageRaw), 10000) : 1;
  const limit = 20;

  try {
    const [invoices, total] = await Promise.all([
      prisma.invoice.findMany({
        where: { businessId: session.user.businessId },
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
        // استبعاد extractedData (JSON كبير) من قائمة الفواتير — يُجلب فقط في صفحة التفاصيل
        select: {
          id: true, businessId: true, fileUrl: true, fileType: true, status: true,
          invoiceType: true, journalEntryId: true, contactId: true, dueDate: true,
          paymentStatus: true, createdAt: true, updatedAt: true, pdfUrl: true,
          documentType: true, relatedInvoiceId: true, invoiceNumber: true, viewToken: true,
          etaUuid: true, etaStatus: true, etaSubmittedAt: true,
          joFotaraUuid: true, joFotaraStatus: true, joFotaraSubmittedAt: true, joFotaraHash: true,
        },
      }),
      prisma.invoice.count({ where: { businessId: session.user.businessId } }),
    ]);
    return NextResponse.json({ invoices, total, page, pages: Math.ceil(total / limit) });
  } catch {
    return NextResponse.json({ error: "خطأ في تحميل الفواتير" }, { status: 500 });
  }
}
