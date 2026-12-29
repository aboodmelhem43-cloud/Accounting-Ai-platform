"use client";
import { useState, useEffect, useCallback } from "react";
import { useLang } from "@/components/LanguageProvider";

import type { BalanceSheet, AccountBalance } from "@/types";
import SavePdfButton from "@/components/SavePdfButton";
import { ReportAnimations } from "@/components/ReportAnimations";

function AccountsTable({
  accounts,
  isAr,
}: {
  accounts: AccountBalance[];
  isAr: boolean;
}) {
  return (
    <div>
      {accounts.length === 0 ? (
        <p className="text-gray-400 text-sm py-2">{isAr ? "لا توجد أرصدة" : "No balances"}</p>
      ) : (
        <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <tbody className="divide-y divide-gray-100">
            {accounts.map((a) => (
              <tr key={a.accountId}>
                <td className="py-1.5 text-gray-600">
                  <span className="text-gray-400 text-xs me-1">{a.accountCode}</span>
                  {isAr ? (a.accountNameAr ?? a.accountName) : a.accountName}
                </td>
                <td className="py-1.5 text-end font-mono text-gray-800">
                  {a.balance.toLocaleString(isAr ? "ar" : "en", { minimumFractionDigits: 2 })}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
      )}
    </div>
  );
}

export default function BalanceSheetPage() {
  const { lang } = useLang();
  const isAr = lang === "ar";
  const today = new Date().toISOString().split("T")[0];
  const [asOf, setAsOf] = useState(today);
  const [data, setData] = useState<BalanceSheet | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/reports/balance-sheet?asOf=${asOf}`);
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error || "Failed");
      setData(json);
    } catch {
      setError(isAr ? "خطأ في تحميل الميزانية" : "Failed to load balance sheet");
    } finally {
      setLoading(false);
    }
  }, [asOf, isAr]);

  useEffect(() => { load(); }, [load]);

  const fmt = (n: number) => n.toLocaleString(isAr ? "ar" : "en", { minimumFractionDigits: 2 });

  async function exportExcel() {
    if (!data) return;
    const rows: (string | number)[][] = [];
    rows.push([isAr ? "الأصول" : "Assets"]);
    rows.push([isAr ? "الكود" : "Code", isAr ? "الحساب" : "Account", isAr ? "الرصيد" : "Balance"]);
    for (const a of data.assets) {
      rows.push([a.accountCode, isAr ? (a.accountNameAr ?? a.accountName) : a.accountName, a.balance]);
    }
    rows.push([isAr ? "إجمالي الأصول" : "Total Assets", "", data.totalAssets]);
    rows.push([]);
    rows.push([isAr ? "الخصوم" : "Liabilities"]);
    rows.push([isAr ? "الكود" : "Code", isAr ? "الحساب" : "Account", isAr ? "الرصيد" : "Balance"]);
    for (const a of data.liabilities) {
      rows.push([a.accountCode, isAr ? (a.accountNameAr ?? a.accountName) : a.accountName, a.balance]);
    }
    rows.push([isAr ? "إجمالي الخصوم" : "Total Liabilities", "", data.totalLiabilities]);
    rows.push([]);
    rows.push([isAr ? "حقوق الملكية" : "Equity"]);
    rows.push([isAr ? "الكود" : "Code", isAr ? "الحساب" : "Account", isAr ? "الرصيد" : "Balance"]);
    for (const a of data.equity) {
      rows.push([a.accountCode, isAr ? (a.accountNameAr ?? a.accountName) : a.accountName, a.balance]);
    }
    if (data.netProfit !== 0) {
      rows.push([
        data.netProfit >= 0 ? (isAr ? "صافي الربح" : "Net Profit") : (isAr ? "صافي الخسارة" : "Net Loss"),
        "",
        data.netProfit,
      ]);
    }
    rows.push([isAr ? "إجمالي حقوق الملكية" : "Total Equity", "", data.totalEquity]);
    const XLSX = await import("xlsx");
    const ws = XLSX.utils.aoa_to_sheet(rows);
    ws["!cols"] = [{ wch: 14 }, { wch: 40 }, { wch: 18 }];
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, isAr ? "الميزانية العمومية" : "Balance Sheet");
    XLSX.writeFile(wb, `balance-sheet-${asOf.substring(0, 7)}.xlsx`);
  }

  return (
    <div id="report-content" className="space-y-6 max-w-4xl" dir={isAr ? "rtl" : "ltr"}>
      <ReportAnimations />
      <div className="gsap-report-header">
        <h1 className="text-2xl font-bold text-gray-900">
          {isAr ? "الميزانية العمومية" : "Balance Sheet"}
        </h1>
        <p className="text-gray-500 text-sm mt-1">
          {isAr ? "الأصول = الخصوم + حقوق الملكية" : "Assets = Liabilities + Equity"}
        </p>
      </div>

      <div className="gsap-report-controls card flex items-end gap-4 flex-wrap">
        <div>
          <label className="label">{isAr ? "التاريخ" : "As Of Date"}</label>
          <input
            type="date"
            value={asOf}
            max={today}
            onChange={(e) => setAsOf(e.target.value)}
            className="input"
          />
        </div>
        <button onClick={load} disabled={loading} className="btn-primary">
          {loading ? "..." : (isAr ? "تحديث" : "Update")}
        </button>
        {data && (
          <button onClick={exportExcel} className="btn-secondary">
            ⬇ {isAr ? "تصدير Excel" : "Export Excel"}
          </button>
        )}
        {data && (
          <SavePdfButton
            targetId="report-content"
            fileName={`balance-sheet-${asOf}.pdf`}
            documentName={`Balance Sheet ${asOf}`}
            label="Download PDF"
            labelAr="تحميل PDF"
          />
        )}
      </div>

      {loading && (
        <div className="text-center py-12 text-gray-400">
          <div className="spinner mb-2" />
          <p>{isAr ? "جاري الحساب..." : "Calculating..."}</p>
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-4">{error}</div>
      )}

      {!loading && data && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 report-data-fade">
          {/* Assets */}
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-gray-800">{isAr ? "الأصول" : "Assets"}</h2>
              <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-full">
                {data.currency}
              </span>
            </div>
            <AccountsTable accounts={data.assets} isAr={isAr} />
            <div className="border-t-2 border-gray-800 pt-3 mt-3 flex justify-between font-bold text-gray-900">
              <span>{isAr ? "إجمالي الأصول" : "Total Assets"}</span>
              <span className="font-mono">{fmt(data.totalAssets)}</span>
            </div>
          </div>

          {/* Liabilities + Equity */}
          <div className="space-y-4">
            <div className="card">
              <h2 className="text-lg font-bold text-gray-800 mb-4">{isAr ? "الخصوم" : "Liabilities"}</h2>
              <AccountsTable accounts={data.liabilities} isAr={isAr} />
              <div className="border-t border-gray-300 pt-2 mt-2 flex justify-between font-semibold text-gray-700">
                <span>{isAr ? "إجمالي الخصوم" : "Total Liabilities"}</span>
                <span className="font-mono">{fmt(data.totalLiabilities)}</span>
              </div>
            </div>

            <div className="card">
              <h2 className="text-lg font-bold text-gray-800 mb-4">{isAr ? "حقوق الملكية" : "Equity"}</h2>
              <AccountsTable accounts={data.equity} isAr={isAr} />
              {data.netProfit !== 0 && (
                <div className="flex justify-between text-sm py-1.5 text-gray-600">
                  <span>
                    {data.netProfit >= 0
                      ? (isAr ? "صافي الربح" : "Net Profit")
                      : (isAr ? "صافي الخسارة" : "Net Loss")}
                  </span>
                  <span className={`font-mono font-medium ${data.netProfit >= 0 ? "text-green-600" : "text-red-600"}`}>
                    {fmt(data.netProfit)}
                  </span>
                </div>
              )}
              <div className="border-t border-gray-300 pt-2 mt-2 flex justify-between font-semibold text-gray-700">
                <span>{isAr ? "إجمالي حقوق الملكية" : "Total Equity"}</span>
                <span className="font-mono">{fmt(data.totalEquity)}</span>
              </div>
            </div>

            <div className={`rounded-xl p-4 text-sm font-medium text-center ${
              Math.abs(data.totalAssets - (data.totalLiabilities + data.totalEquity)) < 0.01
                ? "bg-green-50 text-green-700 border border-green-200"
                : "bg-red-50 text-red-700 border border-red-200"
            }`}>
              {Math.abs(data.totalAssets - (data.totalLiabilities + data.totalEquity)) < 0.01
                ? (isAr ? "✓ الميزانية متوازنة" : "✓ Balance sheet is balanced")
                : (isAr ? "⚠ الميزانية غير متوازنة" : "⚠ Balance sheet is unbalanced")}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
