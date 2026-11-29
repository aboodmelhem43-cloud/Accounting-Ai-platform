"use client";
import { useState, useEffect, useCallback, useRef } from "react";
import { useLang } from "@/components/LanguageProvider";

type JobStatus = "OPEN" | "CLOSED" | "CANCELLED";

interface CostJob {
  id: string;
  code: string;
  name: string;
  nameAr: string | null;
  status: JobStatus;
  startDate: string;
  endDate: string | null;
  budgetAmount: string | null;
  description: string | null;
  createdAt: string;
  _count?: { lines: number };
}

const STATUS_LABELS: Record<JobStatus, { ar: string; en: string; color: string }> = {
  OPEN:      { ar: "مفتوح",    en: "Open",      color: "bg-green-50 text-green-700 border-green-200" },
  CLOSED:    { ar: "مغلق",     en: "Closed",    color: "bg-blue-50 text-blue-700 border-blue-200" },
  CANCELLED: { ar: "ملغى",     en: "Cancelled", color: "bg-red-50 text-red-600 border-red-200" },
};

export default function CostJobsPage() {
  const { lang } = useLang();
  const isAr = lang === "ar";

  const [jobs, setJobs] = useState<CostJob[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<JobStatus | "ALL">("ALL");
  const [actionError, setActionError] = useState("");

  // Create modal
  const [showCreate, setShowCreate] = useState(false);
  const [createCode, setCreateCode] = useState("");
  const [createName, setCreateName] = useState("");
  const [createNameAr, setCreateNameAr] = useState("");
  const [createStart, setCreateStart] = useState("");
  const [createEnd, setCreateEnd] = useState("");
  const [createBudget, setCreateBudget] = useState("");
  const [createDesc, setCreateDesc] = useState("");
  const [saving, setSaving] = useState(false);
  const [createError, setCreateError] = useState("");
  const createTriggerRef = useRef<HTMLButtonElement | null>(null);

  // Edit modal
  const [editModal, setEditModal] = useState<CostJob | null>(null);
  const [editName, setEditName] = useState("");
  const [editNameAr, setEditNameAr] = useState("");
  const [editStatus, setEditStatus] = useState<JobStatus>("OPEN");
  const [editEnd, setEditEnd] = useState("");
  const [editBudget, setEditBudget] = useState("");
  const [editDesc, setEditDesc] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);
  const editTriggerRef = useRef<HTMLButtonElement | null>(null);

  // Delete confirm
  const [deleteTarget, setDeleteTarget] = useState<CostJob | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const deleteTriggerRef = useRef<HTMLButtonElement | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const qs = statusFilter !== "ALL" ? `?status=${statusFilter}` : "";
      const res = await fetch(`/api/cost-jobs${qs}`);
      const data = await res.json();
      setJobs(Array.isArray(data) ? data : []);
    } catch {
      setJobs([]);
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => { load(); }, [load]);

  // ——— Create ———
  function openCreate(e: React.MouseEvent<HTMLButtonElement>) {
    createTriggerRef.current = e.currentTarget;
    setCreateCode(""); setCreateName(""); setCreateNameAr("");
    setCreateStart(new Date().toISOString().slice(0, 10));
    setCreateEnd(""); setCreateBudget(""); setCreateDesc("");
    setCreateError(""); setShowCreate(true);
  }

  function closeCreate() {
    setShowCreate(false);
    createTriggerRef.current?.focus();
    createTriggerRef.current = null;
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true); setCreateError("");
    try {
      const body: Record<string, unknown> = {
        code: createCode.trim(), name: createName.trim(), startDate: createStart,
      };
      if (createNameAr.trim()) body.nameAr = createNameAr.trim();
      if (createEnd) body.endDate = createEnd;
      if (createBudget) body.budgetAmount = createBudget;
      if (createDesc.trim()) body.description = createDesc.trim();

      const res = await fetch("/api/cost-jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        const d = await res.json() as { error?: string };
        setCreateError(d.error ?? (isAr ? "فشل الحفظ" : "Save failed"));
        return;
      }
      closeCreate(); load();
    } catch {
      setCreateError(isAr ? "خطأ في الاتصال" : "Connection error");
    } finally {
      setSaving(false);
    }
  }

  // ——— Edit ———
  function openEdit(j: CostJob, trigger: HTMLButtonElement) {
    editTriggerRef.current = trigger;
    setEditModal(j);
    setEditName(j.name); setEditNameAr(j.nameAr ?? ""); setEditStatus(j.status);
    setEditEnd(j.endDate ? j.endDate.slice(0, 10) : "");
    setEditBudget(j.budgetAmount ?? "");
    setEditDesc(j.description ?? "");
    setActionError("");
  }

  function closeEdit() {
    setEditModal(null); setActionError("");
    editTriggerRef.current?.focus();
    editTriggerRef.current = null;
  }

  async function handleEdit() {
    if (!editModal) return;
    setSavingEdit(true); setActionError("");
    try {
      const body: Record<string, unknown> = {
        name: editName, status: editStatus,
      };
      if (editNameAr) body.nameAr = editNameAr;
      if (editEnd) body.endDate = editEnd; else body.endDate = null;
      body.budgetAmount = editBudget ? editBudget : null;
      body.description = editDesc || null;

      const res = await fetch(`/api/cost-jobs/${editModal.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        const d = await res.json() as { error?: string };
        setActionError(d.error ?? (isAr ? "فشل الحفظ" : "Save failed"));
        return;
      }
      closeEdit(); load();
    } catch {
      setActionError(isAr ? "خطأ في الاتصال" : "Connection error");
    } finally {
      setSavingEdit(false);
    }
  }

  // ——— Delete ———
  function openDelete(j: CostJob, trigger: HTMLButtonElement) {
    deleteTriggerRef.current = trigger;
    setDeleteTarget(j); setDeleteError("");
  }

  function closeDelete() {
    setDeleteTarget(null); setDeleteError("");
    deleteTriggerRef.current?.focus();
    deleteTriggerRef.current = null;
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true); setDeleteError("");
    try {
      const res = await fetch(`/api/cost-jobs/${deleteTarget.id}`, { method: "DELETE" });
      if (!res.ok) {
        const d = await res.json() as { error?: string };
        setDeleteError(res.status === 409
          ? (isAr ? "لا يمكن الحذف — الوظيفة مرتبطة بقيود محاسبية" : "Cannot delete — job has linked journal entries")
          : (d.error ?? (isAr ? "فشل الحذف" : "Delete failed")));
        return;
      }
      closeDelete(); load();
    } catch {
      setDeleteError(isAr ? "خطأ في الاتصال" : "Connection error");
    } finally {
      setDeleting(false);
    }
  }

  function formatDate(iso: string) {
    return new Date(iso).toLocaleDateString(isAr ? "ar-EG" : "en-US", { year: "numeric", month: "short", day: "numeric" });
  }

  function formatCurrency(val: string | null) {
    if (!val) return "—";
    return Number(val).toLocaleString(isAr ? "ar-EG" : "en-US", { minimumFractionDigits: 2 });
  }

  return (
    <div className="space-y-6" dir={isAr ? "rtl" : "ltr"}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {isAr ? "وظائف التكلفة" : "Cost Jobs"}
          </h1>
          <p className="text-gray-500 text-sm mt-1">
            {jobs.length} {isAr ? "وظيفة" : "jobs"}
          </p>
        </div>
        <button onClick={openCreate} className="btn-primary">
          {isAr ? "+ إضافة وظيفة" : "+ Add Job"}
        </button>
      </div>

      {actionError && (
        <div role="alert" aria-live="assertive" className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-3 text-sm flex justify-between">
          <span>{actionError}</span>
          <button onClick={() => setActionError("")} aria-label={isAr ? "إغلاق" : "Close"}>✕</button>
        </div>
      )}

      {/* Filter */}
      <div className="card py-3 px-4 flex flex-wrap items-center gap-3">
        <span className="text-sm text-gray-500 font-medium">{isAr ? "الحالة:" : "Status:"}</span>
        {(["ALL", "OPEN", "CLOSED", "CANCELLED"] as const).map((s) => (
          <button
            key={s}
            onClick={() => setStatusFilter(s)}
            className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
              statusFilter === s
                ? "bg-blue-600 text-white border-blue-600"
                : "bg-white text-gray-600 border-gray-200 hover:border-blue-300"
            }`}
          >
            {s === "ALL" ? (isAr ? "الكل" : "All") : (isAr ? STATUS_LABELS[s].ar : STATUS_LABELS[s].en)}
          </button>
        ))}
      </div>

      {/* Table */}
      {loading ? (
        <div className="card space-y-3 p-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-10 bg-gray-100 rounded-lg animate-pulse" />
          ))}
        </div>
      ) : jobs.length === 0 ? (
        <div className="card text-center py-16">
          <div className="text-5xl mb-4">🎯</div>
          <p className="text-gray-500 font-medium">
            {isAr ? "لا توجد وظائف تكلفة بعد" : "No cost jobs yet"}
          </p>
          <p className="text-gray-400 text-sm mt-1">
            {isAr ? "أضف وظيفة لتتبع تكاليف المشاريع والعقود" : "Add a job to track project and contract costs"}
          </p>
        </div>
      ) : (
        <div className="card p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  <th className="px-4 py-3 text-start font-semibold text-gray-600">{isAr ? "الرمز" : "Code"}</th>
                  <th className="px-4 py-3 text-start font-semibold text-gray-600">{isAr ? "الاسم" : "Name"}</th>
                  <th className="px-4 py-3 text-start font-semibold text-gray-600 hidden md:table-cell">{isAr ? "تاريخ البدء" : "Start"}</th>
                  <th className="px-4 py-3 text-start font-semibold text-gray-600 hidden lg:table-cell">{isAr ? "الميزانية" : "Budget"}</th>
                  <th className="px-4 py-3 text-start font-semibold text-gray-600">{isAr ? "الحالة" : "Status"}</th>
                  <th className="px-4 py-3 text-end font-semibold text-gray-600">{isAr ? "إجراءات" : "Actions"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {jobs.map((j) => {
                  const sl = STATUS_LABELS[j.status];
                  return (
                    <tr key={j.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3 font-mono text-gray-500">{j.code}</td>
                      <td className="px-4 py-3">
                        <div className="font-medium text-gray-800">{isAr ? (j.nameAr ?? j.name) : j.name}</div>
                        {j.nameAr && j.nameAr !== j.name && (
                          <div className="text-xs text-gray-400">{isAr ? j.name : j.nameAr}</div>
                        )}
                        {j.description && (
                          <div className="text-xs text-gray-400 truncate max-w-xs">{j.description}</div>
                        )}
                      </td>
                      <td className="px-4 py-3 text-gray-500 hidden md:table-cell">{formatDate(j.startDate)}</td>
                      <td className="px-4 py-3 text-gray-500 hidden lg:table-cell tabular-nums">{formatCurrency(j.budgetAmount)}</td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${sl.color}`}>
                          {isAr ? sl.ar : sl.en}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-end">
                        <div className="flex gap-1 justify-end">
                          <button
                            onClick={(e) => openEdit(j, e.currentTarget)}
                            className="text-xs text-blue-500 hover:text-blue-700 hover:bg-blue-50 px-2 py-0.5 rounded transition-colors"
                          >
                            {isAr ? "تعديل" : "Edit"}
                          </button>
                          <button
                            onClick={(e) => openDelete(j, e.currentTarget)}
                            disabled={(j._count?.lines ?? 0) > 0}
                            className="text-xs text-red-400 hover:text-red-600 hover:bg-red-50 px-2 py-0.5 rounded transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                          >
                            {isAr ? "حذف" : "Delete"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Create Modal */}
      {showCreate && (
        <div
          className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4"
          onClick={(e) => { if (e.target === e.currentTarget) closeCreate(); }}
          onKeyDown={(e) => { if (e.key === "Escape") closeCreate(); }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="create-job-title"
            className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6 space-y-4 overflow-y-auto max-h-[90vh]"
          >
            <h3 id="create-job-title" className="font-semibold text-gray-800 text-lg">
              {isAr ? "إضافة وظيفة تكلفة" : "Add Cost Job"}
            </h3>
            <form onSubmit={handleCreate} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">{isAr ? "الرمز *" : "Code *"}</label>
                  <input
                    autoFocus
                    required
                    className="input"
                    value={createCode}
                    onChange={(e) => setCreateCode(e.target.value)}
                    placeholder="JOB-001"
                    pattern="[A-Za-z0-9\-]+"
                    maxLength={20}
                  />
                </div>
                <div>
                  <label className="label">{isAr ? "تاريخ البدء *" : "Start Date *"}</label>
                  <input
                    required
                    type="date"
                    className="input"
                    value={createStart}
                    onChange={(e) => setCreateStart(e.target.value)}
                  />
                </div>
              </div>
              <div>
                <label className="label">{isAr ? "الاسم *" : "Name *"}</label>
                <input
                  required
                  className="input"
                  value={createName}
                  onChange={(e) => setCreateName(e.target.value)}
                  maxLength={100}
                  placeholder={isAr ? "مثال: مشروع البناء أ" : "e.g. Construction Project A"}
                />
              </div>
              <div>
                <label className="label">{isAr ? "الاسم بالعربية (اختياري)" : "Arabic Name (optional)"}</label>
                <input
                  className="input"
                  value={createNameAr}
                  onChange={(e) => setCreateNameAr(e.target.value)}
                  maxLength={100}
                  dir="rtl"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">{isAr ? "تاريخ الانتهاء" : "End Date"}</label>
                  <input
                    type="date"
                    className="input"
                    value={createEnd}
                    onChange={(e) => setCreateEnd(e.target.value)}
                  />
                </div>
                <div>
                  <label className="label">{isAr ? "الميزانية" : "Budget"}</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    className="input"
                    value={createBudget}
                    onChange={(e) => setCreateBudget(e.target.value)}
                    placeholder="0.00"
                  />
                </div>
              </div>
              <div>
                <label className="label">{isAr ? "الوصف (اختياري)" : "Description (optional)"}</label>
                <textarea
                  className="input resize-none"
                  rows={2}
                  value={createDesc}
                  onChange={(e) => setCreateDesc(e.target.value)}
                  maxLength={500}
                />
              </div>
              {createError && <p role="alert" className="text-red-600 text-xs">{createError}</p>}
              <div className="flex gap-3 justify-end pt-1">
                <button type="button" onClick={closeCreate} className="btn-secondary text-sm px-4">
                  {isAr ? "إلغاء" : "Cancel"}
                </button>
                <button type="submit" disabled={saving} className="btn-primary text-sm px-4">
                  {saving ? "..." : (isAr ? "إضافة" : "Add")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editModal && (
        <div
          className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4"
          onClick={(e) => { if (e.target === e.currentTarget) closeEdit(); }}
          onKeyDown={(e) => { if (e.key === "Escape") closeEdit(); }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-job-title"
            className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6 space-y-4 overflow-y-auto max-h-[90vh]"
          >
            <h3 id="edit-job-title" className="font-semibold text-gray-800 text-lg">
              {isAr ? `تعديل الوظيفة — ${editModal.code}` : `Edit Job — ${editModal.code}`}
            </h3>
            <div className="space-y-3">
              <div>
                <label className="label">{isAr ? "الرمز (غير قابل للتعديل)" : "Code (read-only)"}</label>
                <input className="input bg-gray-50 cursor-not-allowed" value={editModal.code} readOnly />
              </div>
              <div>
                <label className="label">{isAr ? "الاسم *" : "Name *"}</label>
                <input
                  autoFocus
                  required
                  className="input"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  maxLength={100}
                />
              </div>
              <div>
                <label className="label">{isAr ? "الاسم بالعربية" : "Arabic Name"}</label>
                <input
                  className="input"
                  value={editNameAr}
                  onChange={(e) => setEditNameAr(e.target.value)}
                  maxLength={100}
                  dir="rtl"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">{isAr ? "تاريخ الانتهاء" : "End Date"}</label>
                  <input
                    type="date"
                    className="input"
                    value={editEnd}
                    onChange={(e) => setEditEnd(e.target.value)}
                  />
                </div>
                <div>
                  <label className="label">{isAr ? "الميزانية" : "Budget"}</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    className="input"
                    value={editBudget}
                    onChange={(e) => setEditBudget(e.target.value)}
                  />
                </div>
              </div>
              <div>
                <label className="label">{isAr ? "الحالة" : "Status"}</label>
                <select
                  className="input"
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value as JobStatus)}
                >
                  <option value="OPEN">{isAr ? "مفتوح" : "Open"}</option>
                  <option value="CLOSED">{isAr ? "مغلق" : "Closed"}</option>
                  <option value="CANCELLED">{isAr ? "ملغى" : "Cancelled"}</option>
                </select>
              </div>
              <div>
                <label className="label">{isAr ? "الوصف" : "Description"}</label>
                <textarea
                  className="input resize-none"
                  rows={2}
                  value={editDesc}
                  onChange={(e) => setEditDesc(e.target.value)}
                  maxLength={500}
                />
              </div>
              {actionError && <p role="alert" className="text-red-600 text-xs">{actionError}</p>}
              <div className="flex gap-3 justify-end pt-1">
                <button autoFocus onClick={closeEdit} className="btn-secondary text-sm px-4">
                  {isAr ? "إلغاء" : "Cancel"}
                </button>
                <button onClick={handleEdit} disabled={savingEdit} className="btn-primary text-sm px-4">
                  {savingEdit ? "..." : (isAr ? "حفظ" : "Save")}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirm Modal */}
      {deleteTarget && (
        <div
          className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4"
          onClick={(e) => { if (e.target === e.currentTarget) closeDelete(); }}
          onKeyDown={(e) => { if (e.key === "Escape") closeDelete(); }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-job-title"
            className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6 space-y-4"
          >
            <h3 id="delete-job-title" className="font-semibold text-gray-800 text-lg">
              {isAr ? "حذف الوظيفة" : "Delete Job"}
            </h3>
            <p className="text-sm text-gray-600">
              {isAr
                ? `هل تريد حذف الوظيفة "${deleteTarget.code} — ${deleteTarget.nameAr ?? deleteTarget.name}"؟`
                : `Delete job "${deleteTarget.code} — ${deleteTarget.name}"?`}
            </p>
            {deleteError && <p role="alert" className="text-red-600 text-xs">{deleteError}</p>}
            <div className="flex gap-3 justify-end">
              <button autoFocus onClick={closeDelete} className="btn-secondary text-sm px-4">
                {isAr ? "إلغاء" : "Cancel"}
              </button>
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
              >
                {deleting ? "..." : (isAr ? "حذف" : "Delete")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
