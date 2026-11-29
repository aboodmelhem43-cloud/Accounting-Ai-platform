"use client";
import { useEffect, useState, useCallback, useRef } from "react";
import { useLang } from "@/components/LanguageProvider";
import { PageAnimations } from "@/components/PageAnimations";
import Link from "next/link";

interface CostJob {
  id: string;
  code: string;
  name: string;
  nameAr: string | null;
  status: "OPEN" | "CLOSED" | "CANCELLED";
  startDate: string;
  endDate: string | null;
  budgetAmount: number | null;
  description: string | null;
  _count: { lines: number };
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

type FilterTab = "ALL" | "OPEN" | "CLOSED" | "CANCELLED";

const EMPTY_FORM = {
  code: "", name: "", nameAr: "", startDate: "", endDate: "",
  budgetAmount: "", description: "",
};

export default function CostJobsPage() {
  const { lang } = useLang();
  const isAr = lang === "ar";
  const locale = isAr ? "ar" : "en";

  const [jobs, setJobs] = useState<CostJob[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<FilterTab>("ALL");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [showCreate, setShowCreate] = useState(false);
  const [createForm, setCreateForm] = useState(EMPTY_FORM);
  const [createError, setCreateError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const createTriggerRef = useRef<HTMLButtonElement>(null);

  const [editJob, setEditJob] = useState<CostJob | null>(null);
  const [editForm, setEditForm] = useState(EMPTY_FORM);
  const [editError, setEditError] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const editTriggerRef = useRef<HTMLButtonElement | null>(null);

  const [confirmDelete, setConfirmDelete] = useState<CostJob | null>(null);
  const [deleting, setDeleting] = useState(false);
  const deleteTriggerRef = useRef<HTMLButtonElement | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/cost-jobs");
      const data = await res.json();
      setJobs(Array.isArray(data) ? data : []);
    } catch {
      setError(isAr ? "فشل تحميل البيانات" : "Failed to load data");
    } finally {
      setLoading(false);
    }
  }, [isAr]);

  useEffect(() => { load(); }, [load]);

  const fmt = (n: number) => n.toLocaleString(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const fmtDate = (s: string) => new Date(s).toLocaleDateString(locale);

  const filtered = tab === "ALL" ? jobs : jobs.filter((j) => j.status === tab);

  const openJobs = jobs.filter((j) => j.status === "OPEN").length;

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setCreateError(null);
    setCreating(true);
    try {
      const body: Record<string, unknown> = {
        code: createForm.code,
        name: createForm.name,
        startDate: createForm.startDate,
      };
      if (createForm.nameAr) body.nameAr = createForm.nameAr;
      if (createForm.endDate) body.endDate = createForm.endDate;
      if (createForm.budgetAmount) body.budgetAmount = parseFloat(createForm.budgetAmount);
      if (createForm.description) body.description = createForm.description;

      const res = await fetch("/api/cost-jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (res.status === 409) { setCreateError(isAr ? "رمز المشروع مستخدم مسبقاً" : "Job code already in use"); return; }
      if (!res.ok) { const d = await res.json(); setCreateError(d.error ?? (isAr ? "حدث خطأ" : "Error")); return; }
      setShowCreate(false);
      setCreateForm(EMPTY_FORM);
      setSuccess(isAr ? "تم إنشاء المشروع بنجاح" : "Job created successfully");
      setTimeout(() => setSuccess(null), 3000);
      await load();
      createTriggerRef.current?.focus();
    } finally {
      setCreating(false);
    }
  }

  function openEdit(job: CostJob, btn: HTMLButtonElement) {
    editTriggerRef.current = btn;
    setEditJob(job);
    setEditForm({
      code: job.code,
      name: job.name,
      nameAr: job.nameAr ?? "",
      startDate: job.startDate.split("T")[0],
      endDate: job.endDate ? job.endDate.split("T")[0] : "",
      budgetAmount: job.budgetAmount !== null ? String(job.budgetAmount) : "",
      description: job.description ?? "",
    });
    setEditError(null);
  }

  async function handleEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editJob) return;
    setEditError(null);
    setEditing(true);
    try {
      const body: Record<string, unknown> = {
        name: editForm.name,
        nameAr: editForm.nameAr || null,
        endDate: editForm.endDate || null,
        budgetAmount: editForm.budgetAmount ? parseFloat(editForm.budgetAmount) : null,
        description: editForm.description || null,
      };
      const res = await fetch(`/api/cost-jobs/${editJob.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok) { const d = await res.json(); setEditError(d.error ?? (isAr ? "حدث خطأ" : "Error")); return; }
      setEditJob(null);
      setSuccess(isAr ? "تم تحديث المشروع" : "Job updated");
      setTimeout(() => setSuccess(null), 3000);
      await load();
      editTriggerRef.current?.focus();
    } finally {
      setEditing(false);
    }
  }

  function openDelete(job: CostJob, btn: HTMLButtonElement) {
    deleteTriggerRef.current = btn;
    setConfirmDelete(job);
  }

  async function handleDelete() {
    if (!confirmDelete) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/cost-jobs/${confirmDelete.id}`, { method: "DELETE" });
      if (res.status === 409) {
        setConfirmDelete(null);
        setError(isAr ? "لا يمكن حذف المشروع — يحتوي على قيود محاسبية" : "Cannot delete — job has transactions");
        setTimeout(() => setError(null), 4000);
        deleteTriggerRef.current?.focus();
        return;
      }
      if (!res.ok) { setError(isAr ? "حدث خطأ أثناء الحذف" : "Delete failed"); }
      setConfirmDelete(null);
      setSuccess(isAr ? "تم حذف المشروع" : "Job deleted");
      setTimeout(() => setSuccess(null), 3000);
      await load();
      deleteTriggerRef.current?.focus();
    } finally {
      setDeleting(false);
    }
  }

  const TABS: { key: FilterTab; ar: string; en: string }[] = [
    { key: "ALL", ar: "الكل", en: "All" },
    { key: "OPEN", ar: "مفتوح", en: "Open" },
    { key: "CLOSED", ar: "مغلق", en: "Closed" },
    { key: "CANCELLED", ar: "ملغى", en: "Cancelled" },
  ];

  return (
    <div className="p-4 md:p-8 space-y-6" dir={isAr ? "rtl" : "ltr"}>
      <PageAnimations />

      {success && (
        <div role="status" aria-live="polite" className="bg-green-50 border border-green-200 text-green-800 rounded-lg px-4 py-3 text-sm">
          {success}
        </div>
      )}
      {error && (
        <div role="alert" aria-live="assertive" className="bg-red-50 border border-red-200 text-red-800 rounded-lg px-4 py-3 text-sm">
          {error}
        </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {isAr ? "مشاريع التكلفة" : "Cost Jobs"}
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            {isAr ? "تتبع التكاليف والإيرادات لكل مشروع" : "Track costs and revenue per project"}
          </p>
        </div>
        <button
          ref={createTriggerRef}
          onClick={() => { setShowCreate(true); setCreateError(null); setCreateForm(EMPTY_FORM); }}
          className="btn-primary"
        >
          {isAr ? "+ مشروع جديد" : "+ New Job"}
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <p className="text-xs text-gray-500">{isAr ? "إجمالي المشاريع" : "Total Jobs"}</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{jobs.length}</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <p className="text-xs text-gray-500">{isAr ? "المشاريع المفتوحة" : "Open Jobs"}</p>
          <p className="text-2xl font-bold text-green-600 mt-1">{openJobs}</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <p className="text-xs text-gray-500">{isAr ? "الميزانية الإجمالية" : "Total Budget"}</p>
          <p className="text-2xl font-bold text-blue-600 mt-1 dir-ltr" dir="ltr">
            {fmt(jobs.reduce((s, j) => s + (j.budgetAmount ?? 0), 0))}
          </p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <p className="text-xs text-gray-500">{isAr ? "إجمالي البنود" : "Total Lines"}</p>
          <p className="text-2xl font-bold text-purple-600 mt-1">
            {jobs.reduce((s, j) => s + j._count.lines, 0).toLocaleString(locale)}
          </p>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 flex-wrap" role="group" aria-label={isAr ? "تصفية المشاريع" : "Filter jobs"}>
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            aria-pressed={tab === t.key}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
              tab === t.key
                ? "bg-blue-600 text-white"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            {isAr ? t.ar : t.en}
            <span className="ms-1.5 text-xs opacity-75">
              ({t.key === "ALL" ? jobs.length : jobs.filter((j) => j.status === t.key).length})
            </span>
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-x-auto">
        {loading ? (
          <div className="p-8 space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-10 bg-gray-100 rounded-lg animate-pulse" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center text-gray-400">
            <p className="text-4xl mb-3">📂</p>
            <p className="font-medium text-gray-500">
              {isAr ? "لا توجد مشاريع بعد" : "No jobs yet"}
            </p>
            <p className="text-sm mt-1">
              {isAr ? "أنشئ مشروعك الأول لتتبع التكاليف" : "Create your first job to track costs"}
            </p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-4 py-3 text-start font-semibold text-gray-600">{isAr ? "الرمز" : "Code"}</th>
                <th className="px-4 py-3 text-start font-semibold text-gray-600">{isAr ? "الاسم" : "Name"}</th>
                <th className="px-4 py-3 text-start font-semibold text-gray-600">{isAr ? "الحالة" : "Status"}</th>
                <th className="px-4 py-3 text-start font-semibold text-gray-600">{isAr ? "تاريخ البدء" : "Start Date"}</th>
                <th className="px-4 py-3 text-start font-semibold text-gray-600">{isAr ? "الميزانية" : "Budget"}</th>
                <th className="px-4 py-3 text-start font-semibold text-gray-600">{isAr ? "البنود" : "Lines"}</th>
                <th className="px-4 py-3 text-end font-semibold text-gray-600">{isAr ? "إجراءات" : "Actions"}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map((job) => (
                <tr key={job.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3 font-mono text-xs text-gray-700">{job.code}</td>
                  <td className="px-4 py-3 font-medium text-gray-900">
                    {isAr && job.nameAr ? job.nameAr : job.name}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_CLASS[job.status]}`}>
                      {isAr ? STATUS_LABEL[job.status].ar : STATUS_LABEL[job.status].en}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-600" dir="ltr">{fmtDate(job.startDate)}</td>
                  <td className="px-4 py-3 text-gray-600" dir="ltr">
                    {job.budgetAmount !== null ? fmt(job.budgetAmount) : "—"}
                  </td>
                  <td className="px-4 py-3 text-gray-600">{job._count.lines.toLocaleString(locale)}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-2">
                      <Link
                        href={`/cost-jobs/${job.id}`}
                        className="text-xs px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 transition-colors"
                      >
                        {isAr ? "تقرير" : "Report"}
                      </Link>
                      <button
                        onClick={(e) => openEdit(job, e.currentTarget)}
                        className="text-xs px-2.5 py-1 rounded-lg bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors"
                      >
                        {isAr ? "تعديل" : "Edit"}
                      </button>
                      <button
                        onClick={(e) => openDelete(job, e.currentTarget)}
                        className="text-xs px-2.5 py-1 rounded-lg bg-red-50 text-red-700 hover:bg-red-100 transition-colors"
                      >
                        {isAr ? "حذف" : "Delete"}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Create Modal */}
      {showCreate && (
        <div
          className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4"
          onClick={(e) => { if (e.target === e.currentTarget) { setShowCreate(false); createTriggerRef.current?.focus(); } }}
          onKeyDown={(e) => { if (e.key === "Escape") { setShowCreate(false); createTriggerRef.current?.focus(); } }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="create-job-title"
            className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-md"
            dir={isAr ? "rtl" : "ltr"}
          >
            <h2 id="create-job-title" className="text-lg font-bold mb-4">
              {isAr ? "مشروع جديد" : "New Cost Job"}
            </h2>
            {createError && (
              <div role="alert" className="bg-red-50 text-red-700 rounded-lg px-3 py-2 text-sm mb-4">{createError}</div>
            )}
            <form onSubmit={handleCreate} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    {isAr ? "الرمز *" : "Code *"}
                  </label>
                  <input
                    autoFocus
                    value={createForm.code}
                    onChange={(e) => setCreateForm((f) => ({ ...f, code: e.target.value }))}
                    className="input w-full"
                    placeholder="JOB-001"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    {isAr ? "الاسم *" : "Name *"}
                  </label>
                  <input
                    value={createForm.name}
                    onChange={(e) => setCreateForm((f) => ({ ...f, name: e.target.value }))}
                    className="input w-full"
                    required
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  {isAr ? "الاسم بالعربية" : "Arabic Name"}
                </label>
                <input
                  value={createForm.nameAr}
                  onChange={(e) => setCreateForm((f) => ({ ...f, nameAr: e.target.value }))}
                  className="input w-full"
                  dir="rtl"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    {isAr ? "تاريخ البدء *" : "Start Date *"}
                  </label>
                  <input
                    type="date"
                    value={createForm.startDate}
                    onChange={(e) => setCreateForm((f) => ({ ...f, startDate: e.target.value }))}
                    className="input w-full"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    {isAr ? "تاريخ الانتهاء" : "End Date"}
                  </label>
                  <input
                    type="date"
                    value={createForm.endDate}
                    min={createForm.startDate}
                    onChange={(e) => setCreateForm((f) => ({ ...f, endDate: e.target.value }))}
                    className="input w-full"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  {isAr ? "الميزانية" : "Budget Amount"}
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  inputMode="decimal"
                  value={createForm.budgetAmount}
                  onChange={(e) => setCreateForm((f) => ({ ...f, budgetAmount: e.target.value }))}
                  className="input w-full"
                  dir="ltr"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  {isAr ? "الوصف" : "Description"}
                </label>
                <textarea
                  value={createForm.description}
                  onChange={(e) => setCreateForm((f) => ({ ...f, description: e.target.value }))}
                  className="input w-full resize-none"
                  rows={2}
                />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="submit" disabled={creating} className="btn-primary flex-1">
                  {creating ? (isAr ? "جارٍ الحفظ..." : "Saving...") : (isAr ? "إنشاء" : "Create")}
                </button>
                <button
                  type="button"
                  onClick={() => { setShowCreate(false); createTriggerRef.current?.focus(); }}
                  className="btn-secondary flex-1"
                >
                  {isAr ? "إلغاء" : "Cancel"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editJob && (
        <div
          className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4"
          onClick={(e) => { if (e.target === e.currentTarget) { setEditJob(null); editTriggerRef.current?.focus(); } }}
          onKeyDown={(e) => { if (e.key === "Escape") { setEditJob(null); editTriggerRef.current?.focus(); } }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-job-title"
            className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-md"
            dir={isAr ? "rtl" : "ltr"}
          >
            <h2 id="edit-job-title" className="text-lg font-bold mb-4">
              {isAr ? "تعديل المشروع" : "Edit Job"}
            </h2>
            {editError && (
              <div role="alert" className="bg-red-50 text-red-700 rounded-lg px-3 py-2 text-sm mb-4">{editError}</div>
            )}
            <form onSubmit={handleEdit} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">
                  {isAr ? "الرمز (غير قابل للتعديل)" : "Code (read-only)"}
                </label>
                <input value={editForm.code} disabled className="input w-full opacity-60 cursor-not-allowed" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  {isAr ? "الاسم *" : "Name *"}
                </label>
                <input
                  autoFocus
                  value={editForm.name}
                  onChange={(e) => setEditForm((f) => ({ ...f, name: e.target.value }))}
                  className="input w-full"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  {isAr ? "الاسم بالعربية" : "Arabic Name"}
                </label>
                <input
                  value={editForm.nameAr}
                  onChange={(e) => setEditForm((f) => ({ ...f, nameAr: e.target.value }))}
                  className="input w-full"
                  dir="rtl"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  {isAr ? "الحالة" : "Status"}
                </label>
                <select
                  value={editJob.status}
                  onChange={(e) => setEditJob((j) => j ? { ...j, status: e.target.value as CostJob["status"] } : j)}
                  className="input w-full"
                >
                  <option value="OPEN">{isAr ? "مفتوح" : "Open"}</option>
                  <option value="CLOSED">{isAr ? "مغلق" : "Closed"}</option>
                  <option value="CANCELLED">{isAr ? "ملغى" : "Cancelled"}</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  {isAr ? "تاريخ الانتهاء" : "End Date"}
                </label>
                <input
                  type="date"
                  value={editForm.endDate}
                  min={editForm.startDate}
                  onChange={(e) => setEditForm((f) => ({ ...f, endDate: e.target.value }))}
                  className="input w-full"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  {isAr ? "الميزانية" : "Budget Amount"}
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  inputMode="decimal"
                  value={editForm.budgetAmount}
                  onChange={(e) => setEditForm((f) => ({ ...f, budgetAmount: e.target.value }))}
                  className="input w-full"
                  dir="ltr"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  {isAr ? "الوصف" : "Description"}
                </label>
                <textarea
                  value={editForm.description}
                  onChange={(e) => setEditForm((f) => ({ ...f, description: e.target.value }))}
                  className="input w-full resize-none"
                  rows={2}
                />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="submit" disabled={editing} className="btn-primary flex-1">
                  {editing ? (isAr ? "جارٍ الحفظ..." : "Saving...") : (isAr ? "حفظ" : "Save")}
                </button>
                <button
                  type="button"
                  onClick={() => { setEditJob(null); editTriggerRef.current?.focus(); }}
                  className="btn-secondary flex-1"
                >
                  {isAr ? "إلغاء" : "Cancel"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirm Modal */}
      {confirmDelete && (
        <div
          className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4"
          onClick={(e) => { if (e.target === e.currentTarget) { setConfirmDelete(null); deleteTriggerRef.current?.focus(); } }}
          onKeyDown={(e) => { if (e.key === "Escape") { setConfirmDelete(null); deleteTriggerRef.current?.focus(); } }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-job-title"
            className="bg-white rounded-2xl shadow-xl p-6 max-w-sm w-full"
            dir={isAr ? "rtl" : "ltr"}
          >
            <h3 id="delete-job-title" className="text-lg font-semibold text-gray-900 mb-2">
              {isAr ? "حذف المشروع" : "Delete Job"}
            </h3>
            <p className="text-sm text-gray-600 mb-4">
              {isAr
                ? `هل أنت متأكد من حذف "${confirmDelete.nameAr ?? confirmDelete.name}"؟`
                : `Are you sure you want to delete "${confirmDelete.name}"?`}
            </p>
            <div className="flex gap-3">
              <button
                autoFocus
                onClick={() => { setConfirmDelete(null); deleteTriggerRef.current?.focus(); }}
                className="btn-secondary flex-1"
              >
                {isAr ? "إلغاء" : "Cancel"}
              </button>
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="flex-1 px-4 py-2 rounded-xl bg-red-600 text-white font-medium hover:bg-red-700 disabled:opacity-50 transition-colors"
              >
                {deleting ? (isAr ? "جارٍ الحذف..." : "Deleting...") : (isAr ? "حذف" : "Delete")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
