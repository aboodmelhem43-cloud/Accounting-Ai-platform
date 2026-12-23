import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getComplianceModule } from "@/compliance";
import { getServerT } from "@/lib/i18n/server";
import Link from "next/link";
import { Suspense } from "react";
import InvoiceFilters from "./InvoiceFilters";
import InvoiceBulkTable from "@/components/InvoiceBulkTable";
import { InvoicesAnimations } from "@/components/InvoicesAnimations";

const PAGE_SIZE = 25;

type ExtractedData = {
  vendorName?: string;
  customerName?: string;
  totalAmount?: number;
  invoiceNumber?: string;
  invoiceDate?: string;
};

function getPeriodRange(period: string): { from: Date; to: Date } | null {
  const now = new Date();
  if (period === "this_month") {
    return {
      from: new Date(now.getFullYear(), now.getMonth(), 1),
      to: new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999),
    };
  }
  if (period === "last_month") {
    return {
      from: new Date(now.getFullYear(), now.getMonth() - 1, 1),
      to: new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59, 999),
    };
  }
  if (period === "this_year") {
    return {
      from: new Date(now.getFullYear(), 0, 1),
      to: new Date(now.getFullYear(), 11, 31, 23, 59, 59, 999),
    };
  }
  return null;
}

export default async function InvoicesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string; period?: string; page?: string }>;
}) {
  const session = await getServerSession(authOptions);
  if (!session) return null;

  const { t, lang } = await getServerT();
  const locale = lang === "ar" ? "ar" : "en";
  const isAr = lang === "ar";
  const compliance = getComplianceModule(session.user.country);
  const { businessId } = session.user;

  const { q = "", status = "", period = "", page: pageStr = "1" } = await searchParams;
  const page = Math.max(1, parseInt(pageStr, 10) || 1);
  const periodRange = getPeriodRange(period);
  const needle = q.trim().slice(0, 100).toLowerCase();

  const VALID_STATUSES = ["PENDING_REVIEW", "CONFIRMED", "REJECTED"] as const;
  type InvoiceStatus = (typeof VALID_STATUSES)[number];
  const statusFilter = VALID_STATUSES.includes(status as InvoiceStatus) ? (status as InvoiceStatus) : undefined;

  const where = {
    businessId,
    ...(statusFilter ? { status: statusFilter } : {}),
    ...(periodRange ? { createdAt: { gte: periodRange.from, lte: periodRange.to } } : {}),
  };

  let invoices: Awaited<ReturnType<typeof prisma.invoice.findMany>>;
  let total: number;
  let totalPages: number;

  try {
    if (needle) {
      // Search by indexed invoiceNumber column first; fall back to in-memory for vendor/customer names.
      const byNumber = await prisma.invoice.findMany({
        where: { ...where, invoiceNumber: { contains: needle, mode: "insensitive" } },
        orderBy: { createdAt: "desc" },
      });
      if (byNumber.length > 0) {
        invoices = byNumber;
        total = byNumber.length;
        totalPages = 1;
      } else {
        // Fall back to in-memory search over extractedData JSON for name fields (limited to 200)
        const all = await prisma.invoice.findMany({
          where,
          orderBy: { createdAt: "desc" },
          take: 200,
        });
        invoices = all.filter((inv) => {
          const d = inv.extractedData as ExtractedData | null;
          const haystack = [d?.invoiceNumber, d?.vendorName, d?.customerName]
            .filter(Boolean)
            .join(" ")
            .toLowerCase();
          return haystack.includes(needle);
        });
        total = invoices.length;
        totalPages = 1;
      }
    } else {
      // Proper DB pagination when not searching
      [invoices, total] = await Promise.all([
        prisma.invoice.findMany({
          where,
          orderBy: { createdAt: "desc" },
          skip: (page - 1) * PAGE_SIZE,
          take: PAGE_SIZE,
        }),
        prisma.invoice.count({ where }),
      ]);
      totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
    }
  } catch (err) {
    console.error("[invoices] DB error:", err);
    invoices = [];
    total = 0;
    totalPages = 1;
  }

  const fmt = (n: number) =>
    `${n.toLocaleString(locale, { minimumFractionDigits: 2 })} ${isAr ? compliance.currencySymbol : compliance.currencySymbolEn}`;

  const statusMap: Record<string, { label: string; cls: string }> = {
    PENDING_REVIEW: { label: t("invoices.status.pending"), cls: "bg-yellow-100 text-yellow-700" },
    CONFIRMED: { label: t("invoices.status.confirmed"), cls: "bg-green-100 text-green-700" },
    REJECTED: { label: t("invoices.status.rejected"), cls: "bg-red-100 text-red-700" },
  };

  const hasFilters = !!(q || status || period);

  function buildPageUrl(p: number) {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (status) params.set("status", status);
    if (period) params.set("period", period);
    if (p > 1) params.set("page", String(p));
    const qs = params.toString();
    return `/invoices${qs ? `?${qs}` : ""}`;
  }

  return (
    <div className="space-y-6" dir={isAr ? "rtl" : "ltr"}>
      <InvoicesAnimations />
      <div className="gsap-invoices-header flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{t("invoices.title")}</h1>
          <p className="text-gray-500 text-sm mt-1">
            {total}{hasFilters ? ` ${isAr ? "نتيجة" : "results"}` : ` ${isAr ? "فاتورة" : "invoices"}`}
            {!needle && total > PAGE_SIZE && (
              <span className="text-gray-400">
                {" "}— {isAr ? `صفحة ${page} من ${totalPages}` : `page ${page} of ${totalPages}`}
              </span>
            )}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/invoices/create" className="btn-primary">
            ✏️ {isAr ? "إنشاء فاتورة" : "Create Invoice"}
          </Link>
          <Link href="/invoices/upload" className="btn-secondary">
            ⬆️ {t("invoices.upload")}
          </Link>
        </div>
      </div>

      {/* Filters */}
      <div className="gsap-invoices-filters">
        <Suspense fallback={null}>
          <InvoiceFilters />
        </Suspense>
      </div>

      {needle && total >= 200 && (
        <p className="text-xs text-gray-500 bg-gray-50 border border-gray-200 rounded-lg px-3 py-2">
          {isAr
            ? "نتائج البحث محدودة بـ 200 فاتورة — يمكن تضييق النتائج بإضافة فلتر أو كلمة أدق"
            : "Search results are limited to 200 invoices — refine with a more specific term or add a filter"}
        </p>
      )}

      {invoices.length === 0 ? (
        <div className="card text-center py-12">
          <div className="text-5xl mb-4">{hasFilters ? "🔍" : "🧾"}</div>
          <p className="text-gray-500">
            {hasFilters
              ? (isAr ? "لا توجد فواتير تطابق البحث" : "No invoices match your search")
              : t("invoices.empty")}
          </p>
          {hasFilters ? (
            <Link href="/invoices" className="btn-secondary inline-flex mt-4">
              {isAr ? "إلغاء الفلتر" : "Clear filters"}
            </Link>
          ) : (
            <div className="flex gap-3 justify-center mt-4">
              <Link href="/invoices/create" className="btn-primary inline-flex">
                ✏️ {isAr ? "إنشاء فاتورة" : "Create Invoice"}
              </Link>
              <Link href="/invoices/upload" className="btn-secondary inline-flex">
                {t("invoices.upload")}
              </Link>
            </div>
          )}
        </div>
      ) : (
        <div className="gsap-invoices-table">
          <InvoiceBulkTable
            isAr={isAr}
            invoices={invoices.map((inv) => {
              const d = inv.extractedData as ExtractedData | null;
              const isCreated = inv.fileType === "created";
              const party = isCreated
                ? (d?.customerName ?? "—")
                : (d?.vendorName ?? d?.customerName ?? "—");
              const invoiceNum = d?.invoiceNumber ?? "—";
              const invoiceDate = d?.invoiceDate
                ? new Date(d.invoiceDate).toLocaleDateString(locale)
                : new Date(inv.createdAt).toLocaleDateString(locale);
              const s = statusMap[inv.status] ?? { label: inv.status, cls: "bg-gray-100 text-gray-600" };
              return {
                id: inv.id,
                invoiceNum,
                party,
                isCreated,
                invoiceType: inv.invoiceType === "PURCHASE" ? t("invoices.type.purchase") : t("invoices.type.sales"),
                amount: d?.totalAmount ? fmt(d.totalAmount) : "—",
                date: invoiceDate,
                status: inv.status,
                statusLabel: s.label,
                statusCls: s.cls,
                etaStatus: (inv as { etaStatus?: string | null }).etaStatus ?? null,
              };
            })}
          />

          {/* Pagination controls (only shown when not searching) */}
          {!needle && totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-2">
              {page > 1 && (
                <Link
                  href={buildPageUrl(page - 1)}
                  className="btn-secondary text-sm px-4"
                >
                  {isAr ? "→ السابق" : "← Prev"}
                </Link>
              )}
              <span className="text-sm text-gray-500 px-2">
                {isAr ? `${page} / ${totalPages}` : `${page} / ${totalPages}`}
              </span>
              {page < totalPages && (
                <Link
                  href={buildPageUrl(page + 1)}
                  className="btn-secondary text-sm px-4"
                >
                  {isAr ? "← التالي" : "Next →"}
                </Link>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
