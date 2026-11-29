"use client";
import React, { useState, useEffect, useCallback, useRef } from "react";
import { useLang } from "@/components/LanguageProvider";

interface CostCenter {
  id: string;
  code: string;
  name: string;
  nameAr: string | null;
  isActive: boolean;
}

interface FormState {
  code: string;
  name: string;
  nameAr: string;
  isActive: boolean;
}

const emptyForm = (): FormState => ({ code: "", name: "", nameAr: "", isActive: true });

export default function CostCentersPage() {
  const { lang } = useLang();
  const isAr = lang === "ar";

  const [centers, setCenters] = useState<CostCenter[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm());
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const triggerButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!showForm) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") closeForm(); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [showForm]); // eslint-disable-line react-hooks/exhaustive-deps

  function closeForm() {
    setShowForm(false);
    triggerButtonRef.current?.focus();
  }

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/cost-centers");
      if (!res.ok) {
        const j = await res.json().catch(() => ({})) as { error?: string };
        throw new Error(j.error ?? (isAr ? "فشل تحميل البيانات" : "Failed to load data"));
      }
      const data = await res.json() as CostCenter[];
      setCenters(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : (isAr ? "فشل تحميل البيانات" : "Failed to load data"));
    } finally {
      setLoading(false);
    }
  }, [isAr]);

  useEffect(() => { void load(); }, [load]);

  function openCreate() {
    setEditingId(null);
    setForm(emptyForm());
    setFormError(null);
    setShowForm(true);
  }

  function openEdit(c: CostCenter, e?: React.MouseEvent) {
    if (e) triggerButtonRef.current = e.currentTarget as HTMLButtonElement;
    setEditingId(c.id);
    setForm({ code: c.code, name: c.name, nameAr: c.nameAr ?? "", isActive: c.isActive });
    setFormError(null);
    setShowForm(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFormError(null);
    try {
      const url = editingId ? `/api/cost-centers/${editingId}` : "/api/cost-centers";
      const method = editingId ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) {
        const j = await res.json() as { error?: string };
        throw new Error(j.error ?? (isAr ? "حدث خطأ" : "An error occurred"));
      }
      setShowForm(false);
      await load();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : (isAr ? "حدث خطأ" : "An error occurred"));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    setDeletingId(id);
    try {
      const res = await fetch(`/api/cost-centers/${id}`, { method: "DELETE" });
      if (!res.ok) {
        const j = await res.json() as { error?: string };
        throw new Error(j.error ?? (isAr ? "حدث خطأ" : "An error occurred"));
      }
      setConfirmDeleteId(null);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : (isAr ? "حدث خطأ" : "An error occurred"));
      setConfirmDeleteId(null);
    } finally {
      setDeletingId(null);
    }
  }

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
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {isAr ? "مراكز التكلفة" : "Cost Centers"}
          </h1>
          <p className="text-gray-500 text-sm mt-1">
            {isAr ? "إدارة مراكز التكلفة لتوزيع المصروفات والإيرادات"
              : "Manage cost centers to allocate expenses and revenue"}
          </p>
        </div>
        <button onClick={openCreate} className="btn-primary">
          + {isAr ? "مركز جديد" : "New Center"}
        </button>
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
            aria-labelledby="cost-center-modal-title"
            className="bg-white rounded-xl shadow-xl w-full max-w-md p-6 space-y-4"
          >
            <h2 id="cost-center-modal-title" className="font-bold text-lg text-gray-900">
              {editingId
                ? (isAr ? "تعديل مركز التكلفة" : "Edit Cost Center")
                : (isAr ? "مركز تكلفة جديد" : "New Cost Center")}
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
                    placeholder="CC01"
                  />
                </div>
                <div>
                  <label className="label">{isAr ? "الحالة" : "Status"}</label>
                  <select
                    value={form.isActive ? "1" : "0"}
                    onChange={(e) => setForm((f) => ({ ...f, isActive: e.target.value === "1" }))}
                    className="input"
                  >
                    <option value="1">{isAr ? "نشط" : "Active"}</option>
                    <option value="0">{isAr ? "غير نشط" : "Inactive"}</option>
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
                  placeholder="Marketing"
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
                  placeholder="التسويق"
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
        {centers.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <div className="text-4xl mb-3">🏗️</div>
            <p>{isAr ? "لا توجد مراكز تكلفة بعد" : "No cost centers yet"}</p>
            <button onClick={openCreate} className="mt-3 text-blue-600 text-sm hover:underline">
              {isAr ? "أضف مركزًا الآن" : "Add one now"}
            </button>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="pb-3 text-start font-semibold text-gray-700">{isAr ? "الرمز" : "Code"}</th>
                <th className="pb-3 text-start font-semibold text-gray-700">{isAr ? "الاسم" : "Name"}</th>
                <th className="pb-3 text-start font-semibold text-gray-700">{isAr ? "الاسم بالعربي" : "Arabic Name"}</th>
                <th className="pb-3 text-start font-semibold text-gray-700">{isAr ? "الحالة" : "Status"}</th>
                <th className="pb-3 w-24" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {centers.map((c) => (
                <tr key={c.id} className="hover:bg-gray-50">
                  <td className="py-3 font-mono text-xs text-gray-500">{c.code}</td>
                  <td className="py-3 font-medium text-gray-900">{c.name}</td>
                  <td className="py-3 text-gray-600" dir="rtl">{c.nameAr ?? "—"}</td>
                  <td className="py-3">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${c.isActive ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}>
                      {c.isActive ? (isAr ? "نشط" : "Active") : (isAr ? "غير نشط" : "Inactive")}
                    </span>
                  </td>
                  <td className="py-3">
                    {confirmDeleteId === c.id ? (
                      <div className="flex gap-2 justify-end items-center">
                        <span className="text-xs text-gray-600">{isAr ? "تأكيد الحذف؟" : "Confirm delete?"}</span>
                        <button
                          onClick={() => void handleDelete(c.id)}
                          disabled={deletingId === c.id}
                          className="text-red-600 hover:text-red-800 text-xs font-semibold disabled:opacity-40"
                        >
                          {deletingId === c.id ? "..." : (isAr ? "نعم" : "Yes")}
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
                        <button
                          onClick={(e) => openEdit(c, e)}
                          className="text-blue-500 hover:text-blue-700 text-xs font-medium"
                        >
                          {isAr ? "تعديل" : "Edit"}
                        </button>
                        <button
                          onClick={() => setConfirmDeleteId(c.id)}
                          disabled={deletingId === c.id}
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
