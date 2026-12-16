"use client";
import { useState, useEffect, useCallback } from "react";
import { useLang } from "@/components/LanguageProvider";

interface CenterRow {
  centerId: string | null;
  center: { id: string; code: string; name: string; nameAr: string | null } | null;
  totalRevenue: number;
  totalExpenses: number;
  netProfit: number;
}

interface ReportData {
  from: string;
  to: string;
  centers: CenterRow[];
}

function todayStr() {
  return new Date().toISOString().split("T")[0];
}
function firstOfMonthStr() {
  const d = new Date();
  return new Date(d.getFullYear(), d.getMonth(), 1).toISOString().split("T")[0];
}

export default function CostCentersReportPage() {
  const { lang } = useLang();
  const isAr = lang === "ar";

  const [from, setFrom] = useState(firstOfMonthStr());
  const [to, setTo] = useState(todayStr());
  const [data, setData] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchReport = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/reports/cost-centers?from=${from}&to=${to}`);
      const j = await res.json() as ReportData & { error?: string };
      if (!res.ok) throw new Error(j.error ?? (isAr ? "حدث خطأ" : "An error occurred"));
      setData(j);
    } catch (err) {
      setError(err instanceof Error ? err.message : (isAr ? "حدث خطأ" : "An error occurred"));
    } finally {
      setLoading(false);
    }
  }, [from, to, isAr]);

  useEffect(() => { void fetchReport(); }, [fetchReport]);

  const fmt = (n: number) =>
    n.toLocaleString(isAr ? "ar" : "en", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  const totalRevenue = data?.centers.reduce((s, c) => s + c.totalRevenue, 0) ?? 0;
  const totalExpenses = data?.centers.reduce((s, c) => s + c.totalExpenses, 0) ?? 0;
  const totalNet = totalRevenue - totalExpenses;

  return (
    <div className="space-y-6" dir={isAr ? "rtl" : "ltr"}>
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          {isAr ? "تقرير مراكز التكلفة" : "Cost Centers Report"}
        </h1>
        <p className="text-gray-500 text-sm mt-1">
          {isAr ? "الإيرادات والمصروفات وصافي الربح مقسمةً حسب مركز التكلفة"
            : "Revenue, expenses and net profit broken down by cost center"}
        </p>
      </div>

      {/* Date range filter */}
      <div className="card flex flex-wrap gap-4 items-end">
        <div>
          <label className="label">{isAr ? "من" : "From"}</label>
          <input
            type="date"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            className="input"
          />
        </div>
        <div>
          <label className="label">{isAr ? "إلى" : "To"}</label>
          <input
            type="date"
            value={to}
            min={from}
            onChange={(e) => setTo(e.target.value)}
            className="input"
          />
        </div>
        <button
          onClick={() => void fetchReport()}
          disabled={loading}
          className="btn-primary"
        >
          {loading ? (isAr ? "جاري التحميل..." : "Loading...") : (isAr ? "عرض" : "Show")}
        </button>
      </div>

      {loading && (
        <div className="text-center py-12 text-gray-400">
          <div className="spinner mb-2" />
          <p>{isAr ? "جاري الحساب..." : "Calculating..."}</p>
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-3 text-sm">
          {error}
        </div>
      )}

      {data && !loading && (
        <div className="card overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="pb-3 text-start font-semibold text-gray-700">
                  {isAr ? "مركز التكلفة" : "Cost Center"}
                </th>
                <th className="pb-3 text-end font-semibold text-gray-700">
                  {isAr ? "الإيرادات" : "Revenue"}
                </th>
                <th className="pb-3 text-end font-semibold text-gray-700">
                  {isAr ? "المصروفات" : "Expenses"}
                </th>
                <th className="pb-3 text-end font-semibold text-gray-700">
                  {isAr ? "صافي الربح" : "Net Profit"}
                </th>
                <th className="pb-3 text-end font-semibold text-gray-700">
                  {isAr ? "% من الإجمالي" : "% of Total"}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {data.centers.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-gray-400">
                    {isAr ? "لا توجد بيانات في هذه الفترة" : "No data for this period"}
                  </td>
                </tr>
              ) : (
                <>
                  {data.centers.map((row, i) => {
                    const isUnallocated = row.centerId === null;
                    const pct = totalRevenue > 0 ? (row.totalRevenue / totalRevenue) * 100 : 0;
                    return (
                      <tr key={i} className={isUnallocated ? "bg-gray-50 italic text-gray-500" : ""}>
                        <td className="py-3">
                          {isUnallocated ? (
                            isAr ? "غير مخصص" : "Unallocated"
                          ) : (
                            <span>
                              <span className="font-mono text-xs text-gray-400 me-2">
                                {row.center?.code}
                              </span>
                              {isAr ? (row.center?.nameAr ?? row.center?.name) : row.center?.name}
                            </span>
                          )}
                        </td>
                        <td className="py-3 text-end font-mono text-blue-700">
                          {fmt(row.totalRevenue)}
                        </td>
                        <td className="py-3 text-end font-mono text-red-600">
                          {fmt(row.totalExpenses)}
                        </td>
                        <td className={`py-3 text-end font-mono font-semibold ${row.netProfit >= 0 ? "text-green-700" : "text-red-600"}`}>
                          {fmt(row.netProfit)}
                        </td>
                        <td className="py-3 text-end text-gray-500">
                          {pct.toFixed(1)}%
                        </td>
                      </tr>
                    );
                  })}
                  {/* Total row */}
                  <tr className="border-t-2 border-gray-300 font-bold bg-gray-50">
                    <td className="py-3">{isAr ? "الإجمالي" : "Total"}</td>
                    <td className="py-3 text-end font-mono text-blue-700">{fmt(totalRevenue)}</td>
                    <td className="py-3 text-end font-mono text-red-600">{fmt(totalExpenses)}</td>
                    <td className={`py-3 text-end font-mono ${totalNet >= 0 ? "text-green-700" : "text-red-600"}`}>
                      {fmt(totalNet)}
                    </td>
                    <td className="py-3 text-end text-gray-500">100%</td>
                  </tr>
                </>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
