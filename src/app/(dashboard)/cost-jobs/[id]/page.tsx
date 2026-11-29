"use client";
import React, { useEffect, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import { useLang } from "@/components/LanguageProvider";
import Link from "next/link";

interface AccountLine {
  accountId: string;
  account: { code: string; name: string; nameAr: string | null; type: string } | null;
  totalDebit: number;
  totalCredit: number;
}

interface ReportData {
  job: {
    id: string;
    code: string;
    name: string;
    nameAr: string | null;
    status: string;
    startDate: string;
    endDate: string | null;
    budgetAmount: number | null;
    description: string | null;
  };
  totalRevenue: number;
  totalExpenses: number;
  grossProfit: number;
  budgetVariance: number | null;
  linesByCategory: Record<string, AccountLine[]>;
}

const STATUS_LABEL: Record<string, Record<string, string>> = {
  OPEN:      { ar: "مفتوح",    en: "Open" },
  CLOSED:    { ar: "مغلق",     en: "Closed" },
  CANCELLED: { ar: "ملغى",     en: "Cancelled" },
};
const STATUS_CLASS: Record<string, string> = {
  OPEN:      "bg-green-100 text-green-800",
  CLOSED:    "bg-blue-100 text-blue-800",
  CANCELLED: "bg-red-100 text-red-800",
};
const TYPE_LABEL: Record<string, Record<string, string>> = {
  REVENUE: { ar: "الإيرادات", en: "Revenue" },
  EXPENSE: { ar: "المصروفات", en: "Expenses" },
  ASSET:   { ar: "الأصول",    en: "Assets" },
  LIABILITY: { ar: "الالتزامات", en: "Liabilities" },
  EQUITY:  { ar: "حقوق الملكية", en: "Equity" },
  OTHER:   { ar: "أخرى",      en: "Other" },
};

export default function CostJobDetailPage() {
  const { lang } = useLang();
  const isAr = lang === "ar";
  const locale = isAr ? "ar" : "en";
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const today = new Date().toISOString().split("T")[0];
  const [from, setFrom] = useState("");
  const [to, setTo] = useState(today);
  const [report, setReport] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (from) params.set("from", from);
      if (to) params.set("to", to);
      const res = await fetch(`/api/cost-jobs/${id}/report?${params}`);
      if (res.status === 404) { router.push("/cost-jobs"); return; }
      if (!res.ok) throw new Error("failed");
      const data = await res.json();
      setReport(data);
      if (!from && data.job?.startDate) {
        setFrom(data.job.startDate.split("T")[0]);
      }
    } catch {
      setError(isAr ? "فشل تحميل التقرير" : "Failed to load report");
    } finally {
      setLoading(false);
    }
  }, [id, from, to, router, isAr]);

  useEffect(() => { load(); }, [id]); // initial load only

  function handleFilter(e: React.FormEvent) {
    e.preventDefault();
    load();
  }

  const fmt = (n: number) => n.toLocaleString(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const fmtDate = (s: string) => new Date(s).toLocaleDateString(locale);

  if (loading && !report) {
    return (
      <div className="p-8 space-y-4" dir={isAr ? "rtl" : "ltr"}>
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-16 bg-gray-100 rounded-xl animate-pulse" />
        ))}
      </div>
    );
  }

  if (error || !report) {
    return (
      <div className="p-8 text-center" dir={isAr ? "rtl" : "ltr"}>
        <p className="text-red-600">{error ?? (isAr ? "غير موجود" : "Not found")}</p>
        <Link href="/cost-jobs" className="text-blue-600 text-sm mt-2 inline-block hover:underline">
          {isAr ? "← العودة للمشاريع" : "← Back to Jobs"}
        </Link>
      </div>
    );
  }

  const { job, totalRevenue, totalExpenses, grossProfit, budgetVariance, linesByCategory } = report;
  const profitPositive = grossProfit >= 0;

  return (
    <div className="p-4 md:p-8 space-y-6" dir={isAr ? "rtl" : "ltr"}>

      {/* Back + Header */}
      <div>
        <Link
          href="/cost-jobs"
          className="inline-flex items-center gap-1 text-sm text-blue-600 hover:underline mb-3"
        >
          {isAr ? "← العودة للمشاريع" : "← Back to Jobs"}
        </Link>
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-2xl font-bold text-gray-900">
                {isAr && job.nameAr ? job.nameAr : job.name}
              </h1>
              <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_CLASS[job.status] ?? "bg-gray-100 text-gray-700"}`}>
                {isAr ? (STATUS_LABEL[job.status]?.ar ?? job.status) : (STATUS_LABEL[job.status]?.en ?? job.status)}
              </span>
            </div>
            <p className="text-sm text-gray-500 mt-1 font-mono">{job.code}</p>
            <div className="flex items-center gap-4 mt-2 text-xs text-gray-500 flex-wrap">
              <span dir="ltr">{isAr ? "البدء: " : "Start: "}{fmtDate(job.startDate)}</span>
              {job.endDate && <span dir="ltr">{isAr ? "الانتهاء: " : "End: "}{fmtDate(job.endDate)}</span>}
              {job.budgetAmount !== null && (
                <span dir="ltr">{isAr ? "الميزانية: " : "Budget: "}{fmt(job.budgetAmount)}</span>
              )}
            </div>
            {job.description && (
              <p className="text-sm text-gray-600 mt-2 max-w-xl">{job.description}</p>
            )}
          </div>
        </div>
      </div>

      {/* Date Range Filter */}
      <form onSubmit={handleFilter} className="bg-white rounded-xl border border-gray-200 p-4 flex flex-wrap gap-3 items-end">
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">{isAr ? "من" : "From"}</label>
          <input
            type="date"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            className="input"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">{isAr ? "إلى" : "To"}</label>
          <input
            type="date"
            value={to}
            min={from}
            onChange={(e) => setTo(e.target.value)}
            className="input"
          />
        </div>
        <button type="submit" disabled={loading} className="btn-primary">
          {loading ? (isAr ? "جارٍ التحميل..." : "Loading...") : (isAr ? "تطبيق" : "Apply")}
        </button>
      </form>

      {/* KPI Cards */}
      <div className={`grid gap-4 ${budgetVariance !== null ? "grid-cols-2 md:grid-cols-4" : "grid-cols-2 md:grid-cols-3"}`}>
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <p className="text-xs text-gray-500">{isAr ? "إجمالي الإيرادات" : "Total Revenue"}</p>
          <p className="text-2xl font-bold text-green-600 mt-1" dir="ltr">{fmt(totalRevenue)}</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <p className="text-xs text-gray-500">{isAr ? "إجمالي المصروفات" : "Total Expenses"}</p>
          <p className="text-2xl font-bold text-red-500 mt-1" dir="ltr">{fmt(totalExpenses)}</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <p className="text-xs text-gray-500">{isAr ? "الربح الإجمالي" : "Gross Profit"}</p>
          <p className={`text-2xl font-bold mt-1 ${profitPositive ? "text-green-700" : "text-red-600"}`} dir="ltr">
            {profitPositive ? "" : "−"}{fmt(Math.abs(grossProfit))}
          </p>
        </div>
        {budgetVariance !== null && (
          <div className="bg-white rounded-xl border border-gray-200 p-4">
            <p className="text-xs text-gray-500">{isAr ? "الانحراف عن الميزانية" : "Budget Variance"}</p>
            <p className={`text-2xl font-bold mt-1 ${budgetVariance >= 0 ? "text-green-700" : "text-red-600"}`} dir="ltr">
              {budgetVariance >= 0 ? "" : "−"}{fmt(Math.abs(budgetVariance))}
            </p>
            <p className="text-xs text-gray-400 mt-0.5">
              {budgetVariance >= 0
                ? (isAr ? "ضمن الميزانية" : "Within budget")
                : (isAr ? "تجاوز الميزانية" : "Over budget")}
            </p>
          </div>
        )}
      </div>

      {/* Breakdown Table */}
      {Object.keys(linesByCategory).length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 p-10 text-center text-gray-400">
          <p className="text-3xl mb-2">📊</p>
          <p>{isAr ? "لا توجد قيود لهذه الفترة" : "No posted entries for this period"}</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="px-5 py-3 border-b border-gray-100 bg-gray-50">
            <h2 className="font-semibold text-gray-700 text-sm">
              {isAr ? "تفصيل بنود التكلفة" : "Cost Breakdown by Account"}
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-4 py-3 text-start font-semibold text-gray-600">{isAr ? "الحساب" : "Account"}</th>
                  <th className="px-4 py-3 text-start font-semibold text-gray-600">{isAr ? "الاسم" : "Name"}</th>
                  <th className="px-4 py-3 text-end font-semibold text-gray-600">{isAr ? "مدين" : "Debit"}</th>
                  <th className="px-4 py-3 text-end font-semibold text-gray-600">{isAr ? "دائن" : "Credit"}</th>
                  <th className="px-4 py-3 text-end font-semibold text-gray-600">{isAr ? "الصافي" : "Net"}</th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(linesByCategory).map(([type, lines]) => (
                  <React.Fragment key={type}>
                    <tr className="bg-blue-50">
                      <td colSpan={5} className="px-4 py-2 font-semibold text-blue-800 text-xs uppercase tracking-wide">
                        {isAr ? (TYPE_LABEL[type]?.ar ?? type) : (TYPE_LABEL[type]?.en ?? type)}
                      </td>
                    </tr>
                    {lines.map((line) => {
                      const net = line.totalCredit - line.totalDebit;
                      return (
                        <tr key={line.accountId} className="border-t border-gray-100 hover:bg-gray-50">
                          <td className="px-4 py-2.5 font-mono text-xs text-gray-600">{line.account?.code ?? "—"}</td>
                          <td className="px-4 py-2.5 text-gray-800">
                            {isAr && line.account?.nameAr ? line.account.nameAr : (line.account?.name ?? "—")}
                          </td>
                          <td className="px-4 py-2.5 text-end text-gray-700" dir="ltr">{fmt(line.totalDebit)}</td>
                          <td className="px-4 py-2.5 text-end text-gray-700" dir="ltr">{fmt(line.totalCredit)}</td>
                          <td className={`px-4 py-2.5 text-end font-medium ${net >= 0 ? "text-green-700" : "text-red-600"}`} dir="ltr">
                            {net >= 0 ? "" : "−"}{fmt(Math.abs(net))}
                          </td>
                        </tr>
                      );
                    })}
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
