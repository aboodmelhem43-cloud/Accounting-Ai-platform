"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useLang } from "@/components/LanguageProvider";
import { PageAnimations } from "@/components/PageAnimations";

interface Account {
  id: string;
  code: string;
  name: string;
  nameAr: string | null;
  type: string;
}

interface CostCenter {
  id: string;
  code: string;
  name: string;
  nameAr: string | null;
}

interface CostJob {
  id: string;
  code: string;
  name: string;
  nameAr: string | null;
}

interface JournalLine {
  _id: string;
  accountId: string;
  debit: string;
  credit: string;
  description: string;
  costCenterId: string;
  costJobId: string;
}

let _lineCounter = 0;
const emptyLine = (): JournalLine => ({
  _id: `line-${++_lineCounter}`,
  accountId: "",
  debit: "",
  credit: "",
  description: "",
  costCenterId: "",
  costJobId: "",
});

export default function NewJournalEntryPage() {
  const { lang, t } = useLang();
  const { data: session } = useSession();
  const currency = session?.user.currency ?? "";
  const router = useRouter();

  const today = new Date().toISOString().split("T")[0];
  const currentMonthStart = (() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1).toISOString().split("T")[0];
  })();
  const currentMonthEnd = (() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth() + 1, 0).toISOString().split("T")[0];
  })();

  const [date, setDate] = useState(today);
  const [description, setDescription] = useState("");
  const [lines, setLines] = useState<JournalLine[]>([emptyLine(), emptyLine()]);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [costCenters, setCostCenters] = useState<CostCenter[]>([]);
  const [costJobs, setCostJobs] = useState<CostJob[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // جلب الحسابات ومراكز التكلفة والوظائف
  useEffect(() => {
    Promise.all([
      fetch("/api/accounts").then((r) => r.json()),
      fetch("/api/cost-centers?activeOnly=true").then((r) => r.json()),
      fetch("/api/cost-jobs?status=OPEN").then((r) => r.json()),
    ])
      .then(([accts, centers, jobs]: [Account[], CostCenter[], CostJob[]]) => {
        setAccounts(accts);
        setCostCenters(Array.isArray(centers) ? centers : []);
        setCostJobs(Array.isArray(jobs) ? jobs : []);
      })
      .catch(() => { setError(lang === "ar" ? "فشل تحميل بيانات الحسابات" : "Failed to load account data"); });
  }, []);

  // تجميع الحسابات حسب النوع لـ optgroup
  const groupedAccounts = accounts.reduce<Record<string, Account[]>>((acc, acct) => {
    const key = acct.type;
    if (!acc[key]) acc[key] = [];
    acc[key].push(acct);
    return acc;
  }, {});

  const typeLabel: Record<string, string> = {
    ASSET: lang === "ar" ? "أصول" : "Assets",
    LIABILITY: lang === "ar" ? "خصوم" : "Liabilities",
    EQUITY: lang === "ar" ? "حقوق الملكية" : "Equity",
    REVENUE: lang === "ar" ? "إيرادات" : "Revenue",
    EXPENSE: lang === "ar" ? "مصروفات" : "Expenses",
  };

  // حساب الإجماليات
  const totalDebit = lines.reduce((s, l) => s + (parseFloat(l.debit) || 0), 0);
  const totalCredit = lines.reduce((s, l) => s + (parseFloat(l.credit) || 0), 0);
  const diff = Math.abs(totalDebit - totalCredit);
  const isBalanced = diff < 0.001;
  const hasMinimumLines = lines.filter(
    (l) => l.accountId && ((parseFloat(l.debit) || 0) > 0 || (parseFloat(l.credit) || 0) > 0)
  ).length >= 2;

  const canSubmit = isBalanced && hasMinimumLines && totalDebit > 0;

  function updateLine(index: number, field: keyof JournalLine, value: string) {
    setLines((prev) => prev.map((l, i) => (i === index ? { ...l, [field]: value } : l)));
  }

  function addLine() {
    setLines((prev) => [...prev, emptyLine()]);
  }

  function removeLine(index: number) {
    if (lines.length <= 2) return;
    setLines((prev) => prev.filter((_, i) => i !== index));
  }

  async function submitEntry(statusValue: "DRAFT" | "PENDING_REVIEW" | "POSTED") {
    if (!canSubmit) return;

    setLoading(true);
    setError(null);

    const payload = {
      date,
      description,
      status: statusValue,
      lines: lines
        .filter((l) => l.accountId)
        .map((l) => ({
          accountId: l.accountId,
          debit: parseFloat(l.debit) || 0,
          credit: parseFloat(l.credit) || 0,
          description: l.description || undefined,
          costCenterId: l.costCenterId || undefined,
          costJobId: l.costJobId || undefined,
        })),
    };

    try {
      const res = await fetch("/api/journal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const data = await res.json() as { error?: string };
        throw new Error(data.error ?? (lang === "ar" ? "حدث خطأ" : "An error occurred"));
      }

      router.push("/journal");
    } catch (err) {
      setError(err instanceof Error ? err.message : (lang === "ar" ? "حدث خطأ" : "An error occurred"));
      setLoading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    await submitEntry("POSTED");
  }

  const fmt = (n: number) => n.toLocaleString(lang === "ar" ? "ar" : "en", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  return (
    <div className="space-y-6 max-w-4xl" dir={lang === "ar" ? "rtl" : "ltr"}>
      <PageAnimations />
      <div className="gsap-page-header">
        <h1 className="text-2xl font-bold text-gray-900">
          {lang === "ar" ? "قيد يومية جديد" : "New Journal Entry"}
        </h1>
        <p className="text-gray-500 text-sm mt-1">
          {lang === "ar" ? "أدخل تفاصيل القيد المحاسبي" : "Enter journal entry details"}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* حقول الرأس */}
        <div className="card gsap-page-controls grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="label">{t("journal.date")}</label>
            <input
              type="date"
              value={date}
              min={currentMonthStart}
              max={currentMonthEnd}
              onChange={(e) => setDate(e.target.value)}
              required
              className="input"
            />
          </div>
          <div>
            <label className="label">{t("journal.description")}</label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
              placeholder={lang === "ar" ? "بيان القيد..." : "Entry description..."}
              className="input"
            />
          </div>
        </div>

        {/* سطور القيد */}
        <div className="card gsap-page-content">
          <h2 className="font-semibold text-gray-800 mb-4">
            {lang === "ar" ? "سطور القيد" : "Entry Lines"}
          </h2>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="pb-2 text-end font-medium text-gray-600 text-xs w-4/12">
                    {t("journal.account")}
                  </th>
                  <th className="pb-2 text-end font-medium text-gray-600 text-xs w-2/12">
                    {t("journal.debit")}{currency ? ` (${currency})` : ""}
                  </th>
                  <th className="pb-2 text-end font-medium text-gray-600 text-xs w-2/12">
                    {t("journal.credit")}{currency ? ` (${currency})` : ""}
                  </th>
                  <th className="pb-2 text-end font-medium text-gray-600 text-xs w-1/12">
                    {lang === "ar" ? "بيان" : "Note"}
                  </th>
                  {costCenters.length > 0 && (
                    <th className="pb-2 text-end font-medium text-gray-600 text-xs w-2/12">
                      {lang === "ar" ? "مركز التكلفة" : "Cost Center"}
                    </th>
                  )}
                  {costJobs.length > 0 && (
                    <th className="pb-2 text-end font-medium text-gray-600 text-xs w-2/12">
                      {lang === "ar" ? "المشروع" : "Job"}
                    </th>
                  )}
                  <th className="pb-2 w-6" />
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {lines.map((line, i) => (
                  <tr key={line._id}>
                    <td className="py-2 pe-2">
                      <select
                        value={line.accountId}
                        onChange={(e) => updateLine(i, "accountId", e.target.value)}
                        className="input text-sm"
                      >
                        <option value="">{lang === "ar" ? "اختر حساب..." : "Select account..."}</option>
                        {Object.entries(groupedAccounts).map(([type, accts]) => (
                          <optgroup key={type} label={typeLabel[type] ?? type}>
                            {accts.map((a) => (
                              <option key={a.id} value={a.id}>
                                {a.code} — {lang === "ar" ? (a.nameAr ?? a.name) : a.name}
                              </option>
                            ))}
                          </optgroup>
                        ))}
                      </select>
                    </td>
                    <td className="py-2 pe-2">
                      <input
                        type="number"
                        inputMode="decimal"
                        min="0"
                        step="0.01"
                        value={line.debit}
                        onChange={(e) => updateLine(i, "debit", e.target.value)}
                        placeholder="0.00"
                        className="input text-sm font-mono"
                      />
                    </td>
                    <td className="py-2 pe-2">
                      <input
                        type="number"
                        inputMode="decimal"
                        min="0"
                        step="0.01"
                        value={line.credit}
                        onChange={(e) => updateLine(i, "credit", e.target.value)}
                        placeholder="0.00"
                        className="input text-sm font-mono"
                      />
                    </td>
                    <td className="py-2 pe-2">
                      <input
                        type="text"
                        value={line.description}
                        onChange={(e) => updateLine(i, "description", e.target.value)}
                        placeholder={lang === "ar" ? "اختياري" : "Optional"}
                        className="input text-sm"
                      />
                    </td>
                    {costCenters.length > 0 && (
                      <td className="py-2 pe-2">
                        <select
                          value={line.costCenterId}
                          onChange={(e) => updateLine(i, "costCenterId", e.target.value)}
                          className="input text-xs"
                        >
                          <option value="">{lang === "ar" ? "— بدون —" : "— None —"}</option>
                          {costCenters.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.code} — {lang === "ar" ? (c.nameAr ?? c.name) : c.name}
                            </option>
                          ))}
                        </select>
                      </td>
                    )}
                    {costJobs.length > 0 && (
                      <td className="py-2 pe-2">
                        <select
                          value={line.costJobId}
                          onChange={(e) => updateLine(i, "costJobId", e.target.value)}
                          className="input text-xs"
                        >
                          <option value="">{lang === "ar" ? "— بدون —" : "— None —"}</option>
                          {costJobs.map((j) => (
                            <option key={j.id} value={j.id}>
                              {j.code} — {lang === "ar" ? (j.nameAr ?? j.name) : j.name}
                            </option>
                          ))}
                        </select>
                      </td>
                    )}
                    <td className="py-2">
                      <button
                        type="button"
                        onClick={() => removeLine(i)}
                        disabled={lines.length <= 2}
                        className="text-red-400 hover:text-red-600 disabled:opacity-30 disabled:cursor-not-allowed text-lg"
                        title={lang === "ar" ? "حذف السطر" : "Remove row"}
                        aria-label={lang === "ar" ? "حذف السطر" : "Remove row"}
                      >
                        ×
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <button
            type="button"
            onClick={addLine}
            className="mt-3 text-sm text-blue-600 hover:text-blue-800 font-medium"
          >
            + {lang === "ar" ? "إضافة سطر" : "Add Row"}
          </button>

          {/* ميزان القيد */}
          <div className="mt-4 pt-4 border-t border-gray-200">
            <div className="flex justify-end gap-8 text-sm">
              <div className="text-end">
                <div className="text-gray-500 text-xs">{t("journal.debit")}</div>
                <div className="font-mono font-semibold text-gray-800">{fmt(totalDebit)} <span className="text-xs text-gray-400">{currency}</span></div>
              </div>
              <div className="text-end">
                <div className="text-gray-500 text-xs">{t("journal.credit")}</div>
                <div className="font-mono font-semibold text-gray-800">{fmt(totalCredit)} <span className="text-xs text-gray-400">{currency}</span></div>
              </div>
              <div className="text-end">
                <div className="text-gray-500 text-xs">{lang === "ar" ? "الفرق" : "Diff"}</div>
                <div className={`font-mono font-semibold ${isBalanced && totalDebit > 0 ? "text-green-600" : totalDebit > 0 ? "text-red-500" : "text-gray-400"}`}>
                  {fmt(diff)}
                  {isBalanced && totalDebit > 0 && " ✓"}
                </div>
              </div>
            </div>
            {!isBalanced && totalDebit > 0 && (
              <p className="text-xs text-red-500 mt-2 text-end">
                {lang === "ar"
                  ? "القيد غير متوازن — مجموع المدين يجب أن يساوي مجموع الدائن"
                  : "Entry is unbalanced — total debit must equal total credit"}
              </p>
            )}
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-3 text-sm">
            {error}
          </div>
        )}

        <div className="flex gap-3 flex-wrap">
          {session?.user?.role === "OWNER" ? (
            <button
              type="submit"
              disabled={!canSubmit || loading}
              className="btn-primary"
            >
              {loading
                ? (lang === "ar" ? "جاري الحفظ..." : "Saving...")
                : (lang === "ar" ? "حفظ وترحيل" : "Save & Post")}
            </button>
          ) : (
            <button
              type="button"
              disabled={!canSubmit || loading}
              onClick={() => submitEntry("PENDING_REVIEW")}
              className="btn-primary"
            >
              {loading
                ? (lang === "ar" ? "جاري..." : "Submitting...")
                : (lang === "ar" ? "تقديم للمراجعة" : "Submit for Review")}
            </button>
          )}
          <button
            type="button"
            disabled={!canSubmit || loading}
            onClick={() => submitEntry("DRAFT")}
            className="btn-secondary"
          >
            {lang === "ar" ? "حفظ كمسودة" : "Save as Draft"}
          </button>
          <button
            type="button"
            onClick={() => router.push("/journal")}
            className="btn-secondary"
          >
            {t("common.cancel")}
          </button>
        </div>
      </form>
    </div>
  );
}
