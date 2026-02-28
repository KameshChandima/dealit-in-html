"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ActionModal } from "@/components/admin/btx/ActionModal";
import { DataTableSkeleton } from "@/components/admin/cim/DataTableSkeleton";
import { ItemStatsCards } from "@/components/admin/cim/ItemStatsCards";
import { ItemTable } from "@/components/admin/cim/ItemTable";
import { useDebouncedValue } from "@/components/admin/cim/useDebouncedValue";
import { deleteItems, duplicateItem, fetchItems, getAllCategories, moveItemsToCategory, setItemStatus } from "@/components/admin/cim/api";
import type { Item, ItemFilters, ItemListResponse, ItemQueryParams, ItemStatus } from "@/components/admin/cim/types";
import { EmptyState } from "@/components/admin/users/EmptyState";
import { ToastStack } from "@/components/admin/users/Toast";
import { useToasts } from "@/components/admin/users/useToasts";

const emptySummary = { total: 0, active: 0, inactive: 0, archived: 0 };

type Dialog =
  | { type: "none" }
  | { type: "delete"; item: Item }
  | { type: "archive"; item: Item }
  | { type: "move"; item: Item }
  | { type: "bulkDelete" }
  | { type: "bulkStatus" }
  | { type: "bulkMove" };

function parseIntSafe(value: string | null, fallback: number) {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

export default function ItemsPage() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { toasts, addToast, dismiss } = useToasts();

  const page = parseIntSafe(searchParams.get("page"), 1);
  const limitRaw = parseIntSafe(searchParams.get("limit"), 20);
  const limit = [20, 50, 100].includes(limitRaw) ? limitRaw : 20;
  const sortBy = (searchParams.get("sortBy") ?? "createdAt") as ItemQueryParams["sortBy"];
  const sortDirection = (searchParams.get("sortDirection") ?? "desc") as ItemQueryParams["sortDirection"];

  const [search, setSearch] = useState(searchParams.get("search") ?? "");
  const [categoryId, setCategoryId] = useState(searchParams.get("categoryId") ?? "all");
  const [status, setStatus] = useState<ItemFilters["status"]>((searchParams.get("status") as ItemFilters["status"]) ?? "all");
  const [condition, setCondition] = useState<ItemFilters["condition"]>((searchParams.get("condition") as ItemFilters["condition"]) ?? "all");
  const [itemType, setItemType] = useState<ItemFilters["itemType"]>((searchParams.get("itemType") as ItemFilters["itemType"]) ?? "all");
  const [dateFrom, setDateFrom] = useState(searchParams.get("dateFrom") ?? "");
  const [dateTo, setDateTo] = useState(searchParams.get("dateTo") ?? "");
  const [seller, setSeller] = useState(searchParams.get("seller") ?? "");
  const [bulkAction, setBulkAction] = useState<"none" | "active" | "inactive" | "archived" | "delete" | "move">("none");
  const [bulkMoveCategory, setBulkMoveCategory] = useState("");

  const [response, setResponse] = useState<ItemListResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [dialog, setDialog] = useState<Dialog>({ type: "none" });
  const [dialogLoading, setDialogLoading] = useState(false);
  const [moveCategory, setMoveCategory] = useState("");

  const categories = getAllCategories();
  const debouncedSearch = useDebouncedValue(search);

  const query = useMemo(() => ({ page, limit, sortBy, sortDirection, search: debouncedSearch, categoryId, status, condition, itemType, dateFrom, dateTo, seller }), [page, limit, sortBy, sortDirection, debouncedSearch, categoryId, status, condition, itemType, dateFrom, dateTo, seller]);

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
    updateParams({ search: debouncedSearch, categoryId, status, condition, itemType, dateFrom, dateTo, seller, page: 1 });
  }, [debouncedSearch, categoryId, status, condition, itemType, dateFrom, dateTo, seller, updateParams]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    fetchItems(query)
      .then((res) => {
        if (!active) return;
        setResponse(res);
        setSelectedIds((prev) => prev.filter((id) => res.items.some((i) => i.id === id)));
      })
      .catch((err: unknown) => active && setError(err instanceof Error ? err.message : "Failed to load items"))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [query]);

  async function refresh() {
    setLoading(true);
    try {
      setResponse(await fetchItems(query));
    } finally {
      setLoading(false);
    }
  }

  function onSort(column: ItemQueryParams["sortBy"]) {
    const nextDirection = sortBy === column && sortDirection === "asc" ? "desc" : "asc";
    updateParams({ sortBy: column, sortDirection: nextDirection });
  }

  async function runDialogAction() {
    if (dialog.type === "none") return;
    setDialogLoading(true);
    try {
      if (dialog.type === "delete") {
        await deleteItems([dialog.item.id]);
        addToast("success", "Item deleted");
      }
      if (dialog.type === "archive") {
        await setItemStatus([dialog.item.id], "archived");
        addToast("success", "Item archived");
      }
      if (dialog.type === "move") {
        if (!moveCategory) throw new Error("Select category");
        await moveItemsToCategory([dialog.item.id], moveCategory);
        addToast("success", "Item moved");
      }
      if (dialog.type === "bulkDelete") {
        await deleteItems(selectedIds);
        addToast("success", `${selectedIds.length} items deleted`);
        setSelectedIds([]);
      }
      if (dialog.type === "bulkStatus") {
        if (!["active", "inactive", "archived"].includes(bulkAction)) throw new Error("Invalid status action");
        await setItemStatus(selectedIds, bulkAction as ItemStatus);
        addToast("success", `${selectedIds.length} items updated`);
        setSelectedIds([]);
      }
      if (dialog.type === "bulkMove") {
        if (!bulkMoveCategory) throw new Error("Select category");
        await moveItemsToCategory(selectedIds, bulkMoveCategory);
        addToast("success", `${selectedIds.length} items moved`);
        setSelectedIds([]);
      }
      setDialog({ type: "none" });
      await refresh();
    } catch (err) {
      addToast("error", err instanceof Error ? err.message : "Action failed");
    } finally {
      setDialogLoading(false);
    }
  }

  const items = response?.items ?? [];
  const empty = !loading && !error && items.length === 0;

  return (
    <div className="mx-auto max-w-[1500px] space-y-5">
      <ToastStack toasts={toasts} onDismissAction={dismiss} />
      <ActionModal
        open={dialog.type !== "none"}
        title="Confirm Action"
        description="Proceed with selected operation"
        confirmLabel="Confirm"
        loading={dialogLoading}
        onCloseAction={() => setDialog({ type: "none" })}
        onConfirmAction={runDialogAction}
      >
        {(dialog.type === "move" || dialog.type === "bulkMove") ? (
          <select value={dialog.type === "move" ? moveCategory : bulkMoveCategory} onChange={(e) => dialog.type === "move" ? setMoveCategory(e.target.value) : setBulkMoveCategory(e.target.value)} className="w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white">
            <option className="bg-[#0f1729]" value="">Select category</option>
            {categories.map((c) => <option className="bg-[#0f1729]" key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        ) : null}
      </ActionModal>

      <div>
        <h1 className="text-2xl font-semibold text-white">Item Management</h1>
        <p className="mt-1 text-sm text-slate-400">Manage all items across auctions with status, category, and inventory controls.</p>
      </div>

      <ItemStatsCards summary={response?.summary ?? emptySummary} />

      <section className="rounded-2xl border border-white/10 bg-[#0c1426] p-4">
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-6">
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search ID, title, seller, SKU" className="xl:col-span-2 rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white" />
          <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className="rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white"><option className="bg-[#0c1426]" value="all">All Categories</option>{categories.map((c) => <option className="bg-[#0c1426]" key={c.id} value={c.id}>{c.name}</option>)}</select>
          <select value={status} onChange={(e) => setStatus(e.target.value as ItemFilters["status"])} className="rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white"><option className="bg-[#0c1426]" value="all">All Status</option><option className="bg-[#0c1426]" value="active">Active</option><option className="bg-[#0c1426]" value="inactive">Inactive</option><option className="bg-[#0c1426]" value="archived">Archived</option></select>
          <select value={condition} onChange={(e) => setCondition(e.target.value as ItemFilters["condition"])} className="rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white"><option className="bg-[#0c1426]" value="all">All Conditions</option><option className="bg-[#0c1426]" value="new">New</option><option className="bg-[#0c1426]" value="like_new">Like New</option><option className="bg-[#0c1426]" value="used">Used</option><option className="bg-[#0c1426]" value="refurbished">Refurbished</option></select>
          <select value={itemType} onChange={(e) => setItemType(e.target.value as ItemFilters["itemType"])} className="rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white"><option className="bg-[#0c1426]" value="all">All Types</option><option className="bg-[#0c1426]" value="physical">Physical</option><option className="bg-[#0c1426]" value="digital">Digital</option><option className="bg-[#0c1426]" value="service">Service</option></select>
          <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className="rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white" />
          <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} className="rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white" />
          <input value={seller} onChange={(e) => setSeller(e.target.value)} placeholder="Seller" className="rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white" />
          <select value={String(limit)} onChange={(e) => updateParams({ limit: Number(e.target.value), page: 1 })} className="rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white"><option className="bg-[#0c1426]" value="20">20 / page</option><option className="bg-[#0c1426]" value="50">50 / page</option><option className="bg-[#0c1426]" value="100">100 / page</option></select>
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3">
          <p className="text-sm text-slate-400">Showing <span className="text-white">{items.length}</span> of <span className="text-white">{response?.total ?? 0}</span> items</p>
          <div className="flex items-center gap-2">
            <select value={bulkAction} onChange={(e) => setBulkAction(e.target.value as typeof bulkAction)} className="rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs text-white">
              <option className="bg-[#0c1426]" value="none">Bulk actions</option>
              <option className="bg-[#0c1426]" value="active">Set Active</option>
              <option className="bg-[#0c1426]" value="inactive">Set Inactive</option>
              <option className="bg-[#0c1426]" value="archived">Archive</option>
              <option className="bg-[#0c1426]" value="move">Move Category</option>
              <option className="bg-[#0c1426]" value="delete">Delete</option>
            </select>
            {bulkAction === "move" ? <select value={bulkMoveCategory} onChange={(e) => setBulkMoveCategory(e.target.value)} className="rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs text-white"><option className="bg-[#0c1426]" value="">Target category</option>{categories.map((c) => <option className="bg-[#0c1426]" key={c.id} value={c.id}>{c.name}</option>)}</select> : null}
            <button
              type="button"
              disabled={!selectedIds.length || bulkAction === "none"}
              onClick={() => {
                if (bulkAction === "delete") setDialog({ type: "bulkDelete" });
                else if (bulkAction === "move") setDialog({ type: "bulkMove" });
                else setDialog({ type: "bulkStatus" });
              }}
              className="rounded-lg border border-white/15 px-3 py-1.5 text-xs text-slate-200 disabled:opacity-50"
            >
              Apply
            </button>
          </div>
        </div>
      </section>

      {loading ? <DataTableSkeleton /> : null}
      {!loading && error ? <EmptyState title="Failed to load items" description={error} actionLabel="Retry" onAction={refresh} /> : null}
      {empty ? <EmptyState title="No items found" description="Adjust filters and try again." /> : null}

      {!loading && !error && !empty ? (
        <>
          <ItemTable
            items={items}
            selectedIds={selectedIds}
            sortBy={sortBy}
            sortDirection={sortDirection}
            onSortAction={onSort}
            onSelectAllAction={(checked) => setSelectedIds(checked ? items.map((i) => i.id) : [])}
            onSelectOneAction={(id) => setSelectedIds((prev) => prev.includes(id) ? prev.filter((v) => v !== id) : [...prev, id])}
            onDuplicateAction={(item) => void duplicateItem(item.id).then((dup) => { addToast("success", "Item duplicated"); router.push(`/admin/items/${dup.id}`); })}
            onArchiveAction={(item) => setDialog({ type: "archive", item })}
            onDeleteAction={(item) => setDialog({ type: "delete", item })}
            onMoveCategoryAction={(item) => { setMoveCategory(item.categoryId); setDialog({ type: "move", item }); }}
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
