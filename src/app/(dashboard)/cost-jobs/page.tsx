"use client";
import { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import { useLang } from "@/components/LanguageProvider";

type CostJobStatus = "OPEN" | "CLOSED" | "CANCELLED";

interface CostJob {
  id: string;
  code: string;
  name: string;
  nameAr: string | null;
  status: CostJobStatus;
  startDate: string;
  endDate: string | null;
  budgetAmount: number | null;
  description: string | null;
  _count?: { lines: number };
}

interface FormState {
  code: string;
  name: string;
  nameAr: string;
  status: CostJobStatus;
  startDate: string;
  endDate: string;
  budgetAmount: string;
  description: string;
}

function todayStr() {
  return new Date().toISOString().split("T")[0];
}
const emptyForm = (): FormState => ({
  code: "", name: "", nameAr: "", status: "OPEN",
  startDate: todayStr(), endDate: "", budgetAmount: "", description: "",
});

export default function CostJobsPage() {
  const { lang } = useLang();
  const isAr = lang === "ar";

  const [jobs, setJobs] = useState<CostJob[]>([]);
  const [statusFilter, setStatusFilter] = useState<CostJobStatus | "">("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm());
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  const closeForm = useCallback(() => {
    setShowForm(false);
    triggerRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!showForm) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") closeForm(); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [showForm, closeForm]);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const qs = statusFilter ? `?status=${statusFilter}` : "";
      const res = await fetch(`/api/cost-jobs${qs}`);
      if (!res.ok) {
        const j = await res.json().catch(() => ({})) as { error?: string };
        throw new Error(j.error ?? (isAr ? "فشل تحميل البيانات" : "Failed to load data"));
      }
      const data = await res.json() as { jobs?: CostJob[] } | CostJob[];
      setJobs(Array.isArray(data) ? data : ((data as { jobs?: CostJob[] }).jobs ?? []));
    } catch (err) {
      setError(err instanceof Error ? err.message : (isAr ? "فشل تحميل البيانات" : "Failed to load data"));
    } finally {
      setLoading(false);
    }
  }, [isAr, statusFilter]);

  useEffect(() => { void load(); }, [load]);

  function openCreate(e: React.MouseEvent<HTMLButtonElement>) {
    triggerRef.current = e.currentTarget;
    setEditingId(null);
    setForm(emptyForm());
    setFormError(null);
    setShowForm(true);
  }

  function openEdit(j: CostJob, e: React.MouseEvent<HTMLButtonElement>) {
    triggerRef.current = e.currentTarget;
    setEditingId(j.id);
    setForm({
      code: j.code,
      name: j.name,
      nameAr: j.nameAr ?? "",
      status: j.status,
      startDate: j.startDate.split("T")[0],
      endDate: j.endDate ? j.endDate.split("T")[0] : "",
      budgetAmount: j.budgetAmount != null ? String(j.budgetAmount) : "",
      description: j.description ?? "",
    });
    setFormError(null);
    setShowForm(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFormError(null);
    try {
      const url = editingId ? `/api/cost-jobs/${editingId}` : "/api/cost-jobs";
      const method = editingId ? "PATCH" : "POST";
      const body = {
        ...form,
        endDate: form.endDate || undefined,
        budgetAmount: form.budgetAmount ? parseFloat(form.budgetAmount) : undefined,
        description: form.description || undefined,
        nameAr: form.nameAr || undefined,
      };
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        const j = await res.json() as { error?: string };
        throw new Error(j.error ?? (isAr ? "حدث خطأ" : "An error occurred"));
      }
      closeForm();
      await load();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : (isAr ? "حدث خطأ" : "An error occurred"));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    setConfirmDeleteId(null);
    setDeletingId(id);
    try {
      const res = await fetch(`/api/cost-jobs/${id}`, { method: "DELETE" });
      if (!res.ok) {
        const j = await res.json() as { error?: string };
        throw new Error(j.error ?? (isAr ? "حدث خطأ" : "An error occurred"));
      }
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : (isAr ? "حدث خطأ" : "An error occurred"));
    } finally {
      setDeletingId(null);
    }
  }

  const statusLabel = (s: CostJobStatus) => {
    if (s === "OPEN") return isAr ? "مفتوح" : "Open";
    if (s === "CLOSED") return isAr ? "مغلق" : "Closed";
    return isAr ? "ملغي" : "Cancelled";
  };

  const statusColor = (s: CostJobStatus) => {
    if (s === "OPEN") return "bg-green-100 text-green-700";
    if (s === "CLOSED") return "bg-gray-100 text-gray-600";
    return "bg-red-100 text-red-600";
  };

  if (loading) {
    return (
      <div className="text-center py-20 text-gray-400">
        <div className="spinner-lg mb-3" />
        <p>{isAr ? "جاري التحميل..." : "Loading..."}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6" dir={isAr ? "rtl" : "ltr"}>
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {isAr ? "المشاريع والوظائف" : "Cost Jobs"}
          </h1>
          <p className="text-gray-500 text-sm mt-1">
            {isAr ? "تتبع تكاليف المشاريع والأعمال" : "Track costs by project or job"}
          </p>
        </div>
        <button onClick={openCreate} className="btn-primary">
          + {isAr ? "مشروع جديد" : "New Job"}
        </button>
      </div>

      {/* Status filter */}
      <div className="flex gap-2 flex-wrap">
        {(["", "OPEN", "CLOSED", "CANCELLED"] as const).map((s) => (
          <button
            key={s}
            onClick={() => setStatusFilter(s)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${statusFilter === s ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"}`}
          >
            {s === "" ? (isAr ? "الكل" : "All") : statusLabel(s as CostJobStatus)}
          </button>
        ))}
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-3 text-sm">
          {error}
        </div>
      )}

      {/* Modal form */}
      {showForm && (
        <div
          className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4"
          onClick={(e) => { if (e.target === e.currentTarget) closeForm(); }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="cost-job-modal-title"
            className="bg-white rounded-xl shadow-xl w-full max-w-lg p-6 space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <h2 id="cost-job-modal-title" className="font-bold text-lg text-gray-900">
              {editingId
                ? (isAr ? "تعديل المشروع" : "Edit Job")
                : (isAr ? "مشروع جديد" : "New Job")}
            </h2>
            <form onSubmit={(e) => void handleSave(e)} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">{isAr ? "الرمز" : "Code"}</label>
                  <input
                    autoFocus
                    type="text"
                    value={form.code}
                    onChange={(e) => setForm((f) => ({ ...f, code: e.target.value }))}
                    required
                    disabled={!!editingId}
                    className="input disabled:bg-gray-50"
                    placeholder="JOB-001"
                  />
                </div>
                <div>
                  <label className="label">{isAr ? "الحالة" : "Status"}</label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm((f) => ({ ...f, status: e.target.value as CostJobStatus }))}
                    className="input"
                  >
                    <option value="OPEN">{isAr ? "مفتوح" : "Open"}</option>
                    <option value="CLOSED">{isAr ? "مغلق" : "Closed"}</option>
                    <option value="CANCELLED">{isAr ? "ملغي" : "Cancelled"}</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="label">{isAr ? "الاسم (إنجليزي)" : "Name (English)"}</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  required
                  className="input"
                  placeholder="Website Redesign"
                />
              </div>
              <div>
                <label className="label">{isAr ? "الاسم (عربي)" : "Name (Arabic)"}</label>
                <input
                  type="text"
                  dir="rtl"
                  value={form.nameAr}
                  onChange={(e) => setForm((f) => ({ ...f, nameAr: e.target.value }))}
                  className="input"
                  placeholder="إعادة تصميم الموقع"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">{isAr ? "تاريخ البدء" : "Start Date"}</label>
                  <input
                    type="date"
                    value={form.startDate}
                    onChange={(e) => setForm((f) => ({ ...f, startDate: e.target.value }))}
                    required
                    className="input"
                  />
                </div>
                <div>
                  <label className="label">{isAr ? "تاريخ الانتهاء" : "End Date"}</label>
                  <input
                    type="date"
                    value={form.endDate}
                    min={form.startDate}
                    onChange={(e) => setForm((f) => ({ ...f, endDate: e.target.value }))}
                    className="input"
                  />
                </div>
              </div>
              <div>
                <label className="label">{isAr ? "الميزانية (اختياري)" : "Budget (optional)"}</label>
                <input
                  type="number"
                  inputMode="decimal"
                  min="0"
                  step="0.01"
                  value={form.budgetAmount}
                  onChange={(e) => setForm((f) => ({ ...f, budgetAmount: e.target.value }))}
                  className="input"
                  placeholder="0.00"
                />
              </div>
              <div>
                <label className="label">{isAr ? "الوصف (اختياري)" : "Description (optional)"}</label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                  className="input resize-none h-20"
                  placeholder={isAr ? "وصف المشروع..." : "Project description..."}
                />
              </div>
              {formError && (
                <p className="text-red-600 text-sm">{formError}</p>
              )}
              <div className="flex gap-3 justify-end">
                <button type="button" onClick={closeForm} className="btn-secondary">
                  {isAr ? "إلغاء" : "Cancel"}
                </button>
                <button type="submit" disabled={saving} className="btn-primary">
                  {saving ? (isAr ? "جاري الحفظ..." : "Saving...") : (isAr ? "حفظ" : "Save")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="card overflow-x-auto">
        {jobs.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <div className="text-4xl mb-3">📁</div>
            <p>{isAr ? "لا توجد مشاريع بعد" : "No jobs yet"}</p>
            <button onClick={openCreate} className="mt-3 text-blue-600 text-sm hover:underline">
              {isAr ? "أضف مشروعًا الآن" : "Add one now"}
            </button>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="pb-3 text-start font-semibold text-gray-700">{isAr ? "الرمز" : "Code"}</th>
                <th className="pb-3 text-start font-semibold text-gray-700">{isAr ? "الاسم" : "Name"}</th>
                <th className="pb-3 text-start font-semibold text-gray-700">{isAr ? "الحالة" : "Status"}</th>
                <th className="pb-3 text-start font-semibold text-gray-700">{isAr ? "البدء" : "Start"}</th>
                <th className="pb-3 text-start font-semibold text-gray-700">{isAr ? "الانتهاء" : "End"}</th>
                <th className="pb-3 text-end font-semibold text-gray-700">{isAr ? "الميزانية" : "Budget"}</th>
                <th className="pb-3 text-end font-semibold text-gray-700">{isAr ? "القيود" : "Lines"}</th>
                <th className="pb-3 w-28" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {jobs.map((j) => (
                <tr key={j.id} className="hover:bg-gray-50">
                  <td className="py-3 font-mono text-xs text-gray-500">{j.code}</td>
                  <td className="py-3 font-medium text-gray-900">
                    <div>{j.name}</div>
                    {j.nameAr && <div className="text-xs text-gray-400" dir="rtl">{j.nameAr}</div>}
                  </td>
                  <td className="py-3">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${statusColor(j.status)}`}>
                      {statusLabel(j.status)}
                    </span>
                  </td>
                  <td className="py-3 text-gray-600 text-xs">{j.startDate.split("T")[0]}</td>
                  <td className="py-3 text-gray-600 text-xs">{j.endDate ? j.endDate.split("T")[0] : "—"}</td>
                  <td className="py-3 text-end font-mono text-xs text-gray-700">
                    {j.budgetAmount != null
                      ? j.budgetAmount.toLocaleString(isAr ? "ar" : "en", { minimumFractionDigits: 2 })
                      : "—"}
                  </td>
                  <td className="py-3 text-end text-gray-500 text-xs">
                    {j._count?.lines ?? 0}
                  </td>
                  <td className="py-3">
                    {confirmDeleteId === j.id ? (
                      <div className="flex gap-2 justify-end items-center">
                        <span className="text-xs text-gray-600">{isAr ? "تأكيد الحذف؟" : "Confirm delete?"}</span>
                        <button
                          onClick={() => void handleDelete(j.id)}
                          disabled={deletingId === j.id}
                          className="text-red-600 hover:text-red-800 text-xs font-semibold disabled:opacity-40"
                        >
                          {deletingId === j.id ? "..." : (isAr ? "نعم" : "Yes")}
                        </button>
                        <button
                          onClick={() => setConfirmDeleteId(null)}
                          className="text-gray-500 hover:text-gray-700 text-xs font-medium"
                        >
                          {isAr ? "لا" : "No"}
                        </button>
                      </div>
                    ) : (
                    <div className="flex gap-2 justify-end">
                      <Link
                        href={`/cost-jobs/${j.id}`}
                        className="text-indigo-500 hover:text-indigo-700 text-xs font-medium"
                      >
                        {isAr ? "تقرير" : "Report"}
                      </Link>
                      <button
                        onClick={(e) => openEdit(j, e)}
                        className="text-blue-500 hover:text-blue-700 text-xs font-medium"
                      >
                        {isAr ? "تعديل" : "Edit"}
                      </button>
                      <button
                        onClick={() => setConfirmDeleteId(j.id)}
                        disabled={deletingId === j.id}
                        className="text-red-400 hover:text-red-600 text-xs font-medium disabled:opacity-40"
                      >
                        {isAr ? "حذف" : "Delete"}
                      </button>
                    </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
