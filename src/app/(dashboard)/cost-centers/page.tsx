"use client";
import { useState, useEffect, useCallback, useRef } from "react";
import { useLang } from "@/components/LanguageProvider";

interface CostCenter {
  id: string;
  code: string;
  name: string;
  nameAr: string | null;
  isActive: boolean;
  createdAt: string;
}

export default function CostCentersPage() {
  const { lang } = useLang();
  const isAr = lang === "ar";

  const [centers, setCenters] = useState<CostCenter[]>([]);
  const [loading, setLoading] = useState(true);
  const [showInactive, setShowInactive] = useState(false);
  const [actionError, setActionError] = useState("");

  // Create modal
  const [showCreate, setShowCreate] = useState(false);
  const [createCode, setCreateCode] = useState("");
  const [createName, setCreateName] = useState("");
  const [createNameAr, setCreateNameAr] = useState("");
  const [saving, setSaving] = useState(false);
  const [createError, setCreateError] = useState("");
  const createTriggerRef = useRef<HTMLButtonElement | null>(null);

  // Edit modal
  const [editModal, setEditModal] = useState<CostCenter | null>(null);
  const [editName, setEditName] = useState("");
  const [editNameAr, setEditNameAr] = useState("");
  const [editActive, setEditActive] = useState(true);
  const [savingEdit, setSavingEdit] = useState(false);
  const editTriggerRef = useRef<HTMLButtonElement | null>(null);

  // Delete confirm
  const [deleteTarget, setDeleteTarget] = useState<CostCenter | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const deleteTriggerRef = useRef<HTMLButtonElement | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/cost-centers");
      const data = await res.json();
      setCenters(Array.isArray(data) ? data : []);
    } catch {
      setCenters([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const displayed = showInactive ? centers : centers.filter((c) => c.isActive);

  // ——— Create ———
  function openCreate(e: React.MouseEvent<HTMLButtonElement>) {
    createTriggerRef.current = e.currentTarget;
    setCreateCode("");
    setCreateName("");
    setCreateNameAr("");
    setCreateError("");
    setShowCreate(true);
  }

  function closeCreate() {
    setShowCreate(false);
    createTriggerRef.current?.focus();
    createTriggerRef.current = null;
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setCreateError("");
    try {
      const res = await fetch("/api/cost-centers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: createCode.trim(), name: createName.trim(), nameAr: createNameAr.trim() || undefined }),
      });
      if (!res.ok) {
        const d = await res.json() as { error?: string };
        setCreateError(d.error ?? (isAr ? "فشل الحفظ" : "Save failed"));
        return;
      }
      closeCreate();
      load();
    } catch {
      setCreateError(isAr ? "خطأ في الاتصال" : "Connection error");
    } finally {
      setSaving(false);
    }
  }

  // ——— Edit ———
  function openEdit(c: CostCenter, trigger: HTMLButtonElement) {
    editTriggerRef.current = trigger;
    setEditModal(c);
    setEditName(c.name);
    setEditNameAr(c.nameAr ?? "");
    setEditActive(c.isActive);
    setActionError("");
  }

  function closeEdit() {
    setEditModal(null);
    setActionError("");
    editTriggerRef.current?.focus();
    editTriggerRef.current = null;
  }

  async function handleEdit() {
    if (!editModal) return;
    setSavingEdit(true);
    setActionError("");
    try {
      const res = await fetch(`/api/cost-centers/${editModal.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: editName, nameAr: editNameAr || undefined, isActive: editActive }),
      });
      if (!res.ok) {
        const d = await res.json() as { error?: string };
        setActionError(d.error ?? (isAr ? "فشل الحفظ" : "Save failed"));
        return;
      }
      closeEdit();
      load();
    } catch {
      setActionError(isAr ? "خطأ في الاتصال" : "Connection error");
    } finally {
      setSavingEdit(false);
    }
  }

  // ——— Delete ———
  function openDelete(c: CostCenter, trigger: HTMLButtonElement) {
    deleteTriggerRef.current = trigger;
    setDeleteTarget(c);
    setDeleteError("");
  }

  function closeDelete() {
    setDeleteTarget(null);
    setDeleteError("");
    deleteTriggerRef.current?.focus();
    deleteTriggerRef.current = null;
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    setDeleteError("");
    try {
      const res = await fetch(`/api/cost-centers/${deleteTarget.id}`, { method: "DELETE" });
      if (!res.ok) {
        const d = await res.json() as { error?: string };
        if (res.status === 409) {
          setDeleteError(isAr ? "لا يمكن الحذف — مركز التكلفة مرتبط بقيود محاسبية" : "Cannot delete — cost center has linked journal entries");
        } else {
          setDeleteError(d.error ?? (isAr ? "فشل الحذف" : "Delete failed"));
        }
        return;
      }
      closeDelete();
      load();
    } catch {
      setDeleteError(isAr ? "خطأ في الاتصال" : "Connection error");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-6" dir={isAr ? "rtl" : "ltr"}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {isAr ? "مراكز التكلفة" : "Cost Centers"}
          </h1>
          <p className="text-gray-500 text-sm mt-1">
            {displayed.length} {isAr ? "مركز" : "centers"}
          </p>
        </div>
        <button ref={null} onClick={openCreate} className="btn-primary">
          {isAr ? "+ إضافة مركز" : "+ Add Center"}
        </button>
      </div>

      {actionError && (
        <div role="alert" aria-live="assertive" className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-3 text-sm flex justify-between">
          <span>{actionError}</span>
          <button onClick={() => setActionError("")} aria-label={isAr ? "إغلاق" : "Close"}>✕</button>
        </div>
      )}

      {/* Filter */}
      <div className="card py-3 px-4 flex items-center gap-3">
        <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={showInactive}
            onChange={(e) => setShowInactive(e.target.checked)}
            className="rounded border-gray-300"
          />
          {isAr ? "إظهار المراكز غير النشطة" : "Show inactive centers"}
        </label>
      </div>

      {/* Table */}
      {loading ? (
        <div className="card space-y-3 p-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-10 bg-gray-100 rounded-lg animate-pulse" />
          ))}
        </div>
      ) : displayed.length === 0 ? (
        <div className="card text-center py-16">
          <div className="text-5xl mb-4">🗂️</div>
          <p className="text-gray-500 font-medium">
            {centers.length === 0
              ? (isAr ? "لا توجد مراكز تكلفة بعد" : "No cost centers yet")
              : (isAr ? "لا توجد مراكز نشطة" : "No active centers")}
          </p>
          <p className="text-gray-400 text-sm mt-1">
            {isAr ? "أضف مركزًا لتوزيع التكاليف على الأقسام والمشاريع" : "Add a center to allocate costs across departments"}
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
                  <th className="px-4 py-3 text-start font-semibold text-gray-600 hidden sm:table-cell">{isAr ? "الحالة" : "Status"}</th>
                  <th className="px-4 py-3 text-end font-semibold text-gray-600">{isAr ? "إجراءات" : "Actions"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {displayed.map((c) => (
                  <tr key={c.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 font-mono text-gray-500">{c.code}</td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-gray-800">{isAr ? (c.nameAr ?? c.name) : c.name}</div>
                      {c.nameAr && c.nameAr !== c.name && (
                        <div className="text-xs text-gray-400">{isAr ? c.name : c.nameAr}</div>
                      )}
                    </td>
                    <td className="px-4 py-3 hidden sm:table-cell">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                        c.isActive
                          ? "bg-green-50 text-green-700 border border-green-200"
                          : "bg-gray-100 text-gray-500 border border-gray-200"
                      }`}>
                        {c.isActive ? (isAr ? "نشط" : "Active") : (isAr ? "غير نشط" : "Inactive")}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-end">
                      <div className="flex gap-1 justify-end">
                        <button
                          onClick={(e) => openEdit(c, e.currentTarget)}
                          className="text-xs text-blue-500 hover:text-blue-700 hover:bg-blue-50 px-2 py-0.5 rounded transition-colors"
                        >
                          {isAr ? "تعديل" : "Edit"}
                        </button>
                        <button
                          onClick={(e) => openDelete(c, e.currentTarget)}
                          className="text-xs text-red-400 hover:text-red-600 hover:bg-red-50 px-2 py-0.5 rounded transition-colors"
                        >
                          {isAr ? "حذف" : "Delete"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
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
            aria-labelledby="create-cc-title"
            className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6 space-y-4"
          >
            <h3 id="create-cc-title" className="font-semibold text-gray-800 text-lg">
              {isAr ? "إضافة مركز تكلفة" : "Add Cost Center"}
            </h3>
            <form onSubmit={handleCreate} className="space-y-3">
              <div>
                <label className="label">{isAr ? "الرمز *" : "Code *"}</label>
                <input
                  autoFocus
                  required
                  className="input"
                  value={createCode}
                  onChange={(e) => setCreateCode(e.target.value)}
                  placeholder={isAr ? "مثال: ADMIN" : "e.g. ADMIN"}
                  pattern="[A-Za-z0-9\-]+"
                  maxLength={20}
                />
                <p className="text-xs text-gray-400 mt-1">{isAr ? "أحرف وأرقام وشرطة فقط" : "Letters, numbers and dash only"}</p>
              </div>
              <div>
                <label className="label">{isAr ? "الاسم *" : "Name *"}</label>
                <input
                  required
                  className="input"
                  value={createName}
                  onChange={(e) => setCreateName(e.target.value)}
                  maxLength={100}
                  placeholder={isAr ? "مثال: الإدارة" : "e.g. Administration"}
                />
              </div>
              <div>
                <label className="label">{isAr ? "الاسم بالعربية (اختياري)" : "Arabic Name (optional)"}</label>
                <input
                  className="input"
                  value={createNameAr}
                  onChange={(e) => setCreateNameAr(e.target.value)}
                  maxLength={100}
                  placeholder="مثال: الإدارة"
                  dir="rtl"
                />
              </div>
              {createError && (
                <p role="alert" className="text-red-600 text-xs">{createError}</p>
              )}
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
            aria-labelledby="edit-cc-title"
            className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6 space-y-4"
          >
            <h3 id="edit-cc-title" className="font-semibold text-gray-800 text-lg">
              {isAr ? `تعديل مركز التكلفة — ${editModal.code}` : `Edit Cost Center — ${editModal.code}`}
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
                <label className="label">{isAr ? "الاسم بالعربية (اختياري)" : "Arabic Name (optional)"}</label>
                <input
                  className="input"
                  value={editNameAr}
                  onChange={(e) => setEditNameAr(e.target.value)}
                  maxLength={100}
                  dir="rtl"
                />
              </div>
              <div>
                <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={editActive}
                    onChange={(e) => setEditActive(e.target.checked)}
                    className="rounded border-gray-300"
                  />
                  {isAr ? "نشط" : "Active"}
                </label>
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
            aria-labelledby="delete-cc-title"
            className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6 space-y-4"
          >
            <h3 id="delete-cc-title" className="font-semibold text-gray-800 text-lg">
              {isAr ? "حذف مركز التكلفة" : "Delete Cost Center"}
            </h3>
            <p className="text-sm text-gray-600">
              {isAr
                ? `هل تريد حذف مركز التكلفة "${deleteTarget.code} — ${deleteTarget.nameAr ?? deleteTarget.name}"؟`
                : `Delete cost center "${deleteTarget.code} — ${deleteTarget.name}"?`}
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
