"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Copy, Eye, Plus, RefreshCw, ToggleLeft, ToggleRight, Trash2 } from "lucide-react";
import { ActionModal } from "@/components/admin/btx/ActionModal";
import { CategoryStatsCards } from "@/components/admin/cim/CategoryStatsCards";
import { CategoryTree } from "@/components/admin/cim/CategoryTree";
import { DataTableSkeleton } from "@/components/admin/cim/DataTableSkeleton";
import { CategoryStatusBadge } from "@/components/admin/cim/StatusBadges";
import { useDebouncedValue } from "@/components/admin/cim/useDebouncedValue";
import { deleteCategories, duplicateCategory, fetchCategories, reorderCategories, setCategoryStatus } from "@/components/admin/cim/api";
import type { CategoryFilters, CategoryListResponse, CategoryQueryParams } from "@/components/admin/cim/types";
import { EmptyState } from "@/components/admin/users/EmptyState";
import { ToastStack } from "@/components/admin/users/Toast";
import { useToasts } from "@/components/admin/users/useToasts";

type Dialog = { type: "none" } | { type: "delete"; ids: string[] };

const emptySummary = { total: 0, active: 0, inactive: 0, withParent: 0, rootCategories: 0 };

function parseIntSafe(value: string | null, fallback: number) {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

export default function CategoriesPage() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { toasts, addToast, dismiss } = useToasts();

  const page = parseIntSafe(searchParams.get("page"), 1);
  const limitRaw = parseIntSafe(searchParams.get("limit"), 20);
  const limit = [20, 50, 100].includes(limitRaw) ? limitRaw : 20;
  const sortBy = (searchParams.get("sortBy") ?? "name") as CategoryQueryParams["sortBy"];
  const sortDirection = (searchParams.get("sortDirection") ?? "asc") as CategoryQueryParams["sortDirection"];

  const [search, setSearch] = useState(searchParams.get("search") ?? "");
  const [status, setStatus] = useState<CategoryFilters["status"]>((searchParams.get("status") as CategoryFilters["status"]) ?? "all");
  const [hasParent, setHasParent] = useState<CategoryFilters["hasParent"]>((searchParams.get("hasParent") as CategoryFilters["hasParent"]) ?? "all");
  const [bulkAction, setBulkAction] = useState<"none" | "enable" | "disable" | "delete">("none");

  const [response, setResponse] = useState<CategoryListResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [dialog, setDialog] = useState<Dialog>({ type: "none" });
  const [dialogLoading, setDialogLoading] = useState(false);
  const dragState = useRef<{ id: string; parentId: string | null } | null>(null);

  const debouncedSearch = useDebouncedValue(search);

  const query = useMemo(() => ({ page, limit, sortBy, sortDirection, search: debouncedSearch, status, hasParent }), [page, limit, sortBy, sortDirection, debouncedSearch, status, hasParent]);

  const updateParams = useCallback((next: Partial<Record<string, string | number>>) => {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(next).forEach(([k, v]) => {
      if (v === "" || v === "all" || v === undefined) params.delete(k);
      else params.set(k, String(v));
    });
    const nextQ = params.toString();
    if (nextQ === searchParams.toString()) return;
    router.replace(nextQ ? `${pathname}?${nextQ}` : pathname);
  }, [pathname, router, searchParams]);

  useEffect(() => {
    updateParams({ search: debouncedSearch, status, hasParent, page: 1 });
  }, [debouncedSearch, status, hasParent, updateParams]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    fetchCategories(query)
      .then((res) => {
        if (!active) return;
        setResponse(res);
        setSelectedIds((prev) => prev.filter((id) => res.categories.some((c) => c.id === id)));
      })
      .catch((err: unknown) => active && setError(err instanceof Error ? err.message : "Failed to load categories"))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [query]);

  async function refresh() {
    setLoading(true);
    try {
      setResponse(await fetchCategories(query));
    } finally {
      setLoading(false);
    }
  }

  async function runBulk() {
    try {
      if (bulkAction === "enable") {
        await setCategoryStatus(selectedIds, "active");
        addToast("success", `${selectedIds.length} categories enabled`);
      }
      if (bulkAction === "disable") {
        await setCategoryStatus(selectedIds, "inactive");
        addToast("success", `${selectedIds.length} categories disabled`);
      }
      if (bulkAction === "delete") {
        setDialog({ type: "delete", ids: selectedIds });
        return;
      }
      setSelectedIds([]);
      await refresh();
    } catch (err) {
      addToast("error", err instanceof Error ? err.message : "Bulk action failed");
    }
  }

  async function confirmDelete(ids: string[]) {
    setDialogLoading(true);
    try {
      await deleteCategories(ids);
      addToast("success", `${ids.length} categories deleted`);
      setSelectedIds((prev) => prev.filter((id) => !ids.includes(id)));
      setDialog({ type: "none" });
      await refresh();
    } finally {
      setDialogLoading(false);
    }
  }

  async function onDropOn(targetId: string, parentId: string | null) {
    const drag = dragState.current;
    if (!drag || !response) return;
    const siblings = response.categories.filter((c) => (c.parentId || null) === parentId);
    const ordered = siblings.map((s) => s.id);
    const from = ordered.indexOf(drag.id);
    const to = ordered.indexOf(targetId);
    if (from < 0 || to < 0 || from === to) return;
    const next = [...ordered];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    await reorderCategories(parentId, next);
    dragState.current = null;
    await refresh();
  }

  const categories = response?.categories ?? [];
  const empty = !loading && !error && categories.length === 0;

  return (
    <div className="mx-auto max-w-[1500px] space-y-5">
      <ToastStack toasts={toasts} onDismissAction={dismiss} />
      <ActionModal
        open={dialog.type === "delete"}
        title="Delete Categories"
        description="This will remove categories and detach children to root."
        confirmLabel="Delete"
        loading={dialogLoading}
        onCloseAction={() => setDialog({ type: "none" })}
        onConfirmAction={() => dialog.type === "delete" ? confirmDelete(dialog.ids) : Promise.resolve()}
      />

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-white">Category Management</h1>
          <p className="mt-1 text-sm text-slate-400">Manage category hierarchy, ordering, rules, and visibility.</p>
        </div>
        <Link href="/admin/categories/create" className="inline-flex items-center gap-2 rounded-lg bg-cyan-400 px-4 py-2 text-sm font-semibold text-slate-950"><Plus className="h-4 w-4" /> Add New Category</Link>
      </div>

      <CategoryStatsCards summary={response?.summary ?? emptySummary} />

      <section className="rounded-2xl border border-white/10 bg-[#0c1426] p-4">
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search category or description" className="xl:col-span-2 rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white" />
          <select value={status} onChange={(e) => setStatus(e.target.value as CategoryFilters["status"])} className="rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white">
            <option className="bg-[#0c1426]" value="all">All Status</option>
            <option className="bg-[#0c1426]" value="active">Active</option>
            <option className="bg-[#0c1426]" value="inactive">Inactive</option>
          </select>
          <select value={hasParent} onChange={(e) => setHasParent(e.target.value as CategoryFilters["hasParent"])} className="rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white">
            <option className="bg-[#0c1426]" value="all">All Parent Types</option>
            <option className="bg-[#0c1426]" value="yes">Has Parent</option>
            <option className="bg-[#0c1426]" value="no">Root Only</option>
          </select>
          <select value={String(limit)} onChange={(e) => updateParams({ limit: Number(e.target.value), page: 1 })} className="rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white">
            <option className="bg-[#0c1426]" value="20">20 / page</option>
            <option className="bg-[#0c1426]" value="50">50 / page</option>
            <option className="bg-[#0c1426]" value="100">100 / page</option>
          </select>
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3">
          <p className="text-sm text-slate-400">Showing <span className="text-white">{categories.length}</span> of <span className="text-white">{response?.total ?? 0}</span></p>
          <div className="flex items-center gap-2">
            <select value={bulkAction} onChange={(e) => setBulkAction(e.target.value as typeof bulkAction)} className="rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs text-white">
              <option className="bg-[#0c1426]" value="none">Bulk actions</option>
              <option className="bg-[#0c1426]" value="enable">Enable selected</option>
              <option className="bg-[#0c1426]" value="disable">Disable selected</option>
              <option className="bg-[#0c1426]" value="delete">Delete selected</option>
            </select>
            <button type="button" disabled={!selectedIds.length || bulkAction === "none"} onClick={runBulk} className="rounded-lg border border-white/15 px-3 py-1.5 text-xs text-slate-200 disabled:opacity-50">Apply</button>
            <button type="button" onClick={refresh} className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-3 py-1.5 text-xs text-slate-200"><RefreshCw className="h-3.5 w-3.5" /> Refresh</button>
          </div>
        </div>
      </section>

      {loading ? <DataTableSkeleton /> : null}
      {!loading && error ? <EmptyState title="Failed to load categories" description={error} actionLabel="Retry" onAction={refresh} /> : null}
      {empty ? <EmptyState title="No categories found" description="Try changing your filters." /> : null}

      {!loading && !error && !empty ? (
        <>
          <CategoryTree
            categories={categories}
            selectedIds={selectedIds}
            onSelectAction={(id) => setSelectedIds((prev) => prev.includes(id) ? prev.filter((v) => v !== id) : [...prev, id])}
            onSelectAllAction={(checked) => setSelectedIds(checked ? categories.map((c) => c.id) : [])}
            onDragStartAction={(id, parentId) => { dragState.current = { id, parentId }; }}
            onDropOnAction={onDropOn}
            renderActionsAction={(category) => (
              <div className="flex items-center gap-1">
                <Link href={`/admin/categories/${category.id}`} className="rounded p-1.5 text-slate-200 hover:bg-white/10" title="View"><Eye className="h-4 w-4" /></Link>
                <Link href={`/admin/categories/${category.id}/edit`} className="rounded p-1.5 text-slate-200 hover:bg-white/10" title="Edit">Edit</Link>
                <button onClick={() => void duplicateCategory(category.id).then(() => { addToast("success", "Category duplicated"); refresh(); })} className="rounded p-1.5 text-violet-200 hover:bg-violet-500/10" title="Duplicate"><Copy className="h-4 w-4" /></button>
                <button onClick={() => void setCategoryStatus([category.id], category.status === "active" ? "inactive" : "active").then(() => { addToast("success", "Status updated"); refresh(); })} className="rounded p-1.5 text-cyan-200 hover:bg-cyan-500/10" title="Toggle">{category.status === "active" ? <ToggleRight className="h-4 w-4" /> : <ToggleLeft className="h-4 w-4" />}</button>
                <button onClick={() => setDialog({ type: "delete", ids: [category.id] })} className="rounded p-1.5 text-rose-200 hover:bg-rose-500/10" title="Delete"><Trash2 className="h-4 w-4" /></button>
                <CategoryStatusBadge status={category.status} />
              </div>
            )}
          />

          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-400">Page <span className="text-white">{response?.page ?? 1}</span> of <span className="text-white">{response?.totalPages ?? 1}</span></p>
            <div className="flex gap-2">
              <button type="button" disabled={(response?.page ?? 1) <= 1} onClick={() => updateParams({ page: (response?.page ?? 1) - 1 })} className="rounded-lg border border-white/15 px-3 py-1.5 text-sm text-slate-200 disabled:opacity-50">Previous</button>
              <button type="button" disabled={(response?.page ?? 1) >= (response?.totalPages ?? 1)} onClick={() => updateParams({ page: (response?.page ?? 1) + 1 })} className="rounded-lg border border-white/15 px-3 py-1.5 text-sm text-slate-200 disabled:opacity-50">Next</button>
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}
