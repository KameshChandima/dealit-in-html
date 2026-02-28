"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Plus, RefreshCw } from "lucide-react";
import { ActionModal } from "@/components/admin/btx/ActionModal";
import { DataTableSkeleton } from "@/components/admin/cim/DataTableSkeleton";
import { FeaturedItemsTable } from "@/components/admin/cim/FeaturedItemsTable";
import { FeaturedStatsCards } from "@/components/admin/cim/FeaturedStatsCards";
import { useDebouncedValue } from "@/components/admin/cim/useDebouncedValue";
import { bulkDemote, bulkPromote, demoteItem, fetchFeaturedItems, getAllCategories, getAllItems, promoteItem, reorderFeatured } from "@/components/admin/cim/api";
import type { FeaturedFilters, FeaturedItem, FeaturedListResponse, FeaturedQueryParams, PromotionTier } from "@/components/admin/cim/types";
import { EmptyState } from "@/components/admin/users/EmptyState";
import { ToastStack } from "@/components/admin/users/Toast";
import { useToasts } from "@/components/admin/users/useToasts";

const emptySummary = { total: 0, bronze: 0, silver: 0, gold: 0 };

type Dialog = { type: "none" } | { type: "promote" } | { type: "demote"; item: FeaturedItem };

function parseIntSafe(value: string | null, fallback: number) {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

export default function FeaturedItemsPage() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { toasts, addToast, dismiss } = useToasts();

  const page = parseIntSafe(searchParams.get("page"), 1);
  const limitRaw = parseIntSafe(searchParams.get("limit"), 20);
  const limit = [20, 50, 100].includes(limitRaw) ? limitRaw : 20;
  const sortBy = (searchParams.get("sortBy") ?? "priority") as FeaturedQueryParams["sortBy"];
  const sortDirection = (searchParams.get("sortDirection") ?? "asc") as FeaturedQueryParams["sortDirection"];

  const [search, setSearch] = useState(searchParams.get("search") ?? "");
  const [categoryId, setCategoryId] = useState(searchParams.get("categoryId") ?? "all");
  const [promotionType, setPromotionType] = useState<FeaturedFilters["promotionType"]>((searchParams.get("promotionType") as FeaturedFilters["promotionType"]) ?? "all");
  const [status, setStatus] = useState<FeaturedFilters["status"]>((searchParams.get("status") as FeaturedFilters["status"]) ?? "all");
  const [tier, setTier] = useState<FeaturedFilters["tier"]>((searchParams.get("tier") as FeaturedFilters["tier"]) ?? "all");

  const [response, setResponse] = useState<FeaturedListResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [bulkAction, setBulkAction] = useState<"none" | "promote_bronze" | "promote_silver" | "promote_gold" | "demote">("none");

  const [dialog, setDialog] = useState<Dialog>({ type: "none" });
  const [dialogLoading, setDialogLoading] = useState(false);
  const [candidateItem, setCandidateItem] = useState("");
  const [candidateTier, setCandidateTier] = useState<PromotionTier>("bronze");
  const [candidateType, setCandidateType] = useState<"featured" | "best_seller" | "new_arrival">("featured");
  const [candidateDays, setCandidateDays] = useState(14);
  const dragId = useRef<string | null>(null);

  const categories = getAllCategories();
  const debouncedSearch = useDebouncedValue(search);
  const unfeaturedItems = getAllItems().filter((item) => !item.isFeatured);

  const query = useMemo(() => ({ page, limit, sortBy, sortDirection, search: debouncedSearch, categoryId, promotionType, status, tier }), [page, limit, sortBy, sortDirection, debouncedSearch, categoryId, promotionType, status, tier]);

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
    updateParams({ search: debouncedSearch, categoryId, promotionType, status, tier, page: 1 });
  }, [debouncedSearch, categoryId, promotionType, status, tier, updateParams]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    fetchFeaturedItems(query)
      .then((res) => {
        if (!active) return;
        setResponse(res);
        setSelectedIds((prev) => prev.filter((id) => res.featuredItems.some((f) => f.id === id)));
      })
      .catch((err: unknown) => active && setError(err instanceof Error ? err.message : "Failed to load featured items"))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [query]);

  async function refresh() {
    setLoading(true);
    try {
      setResponse(await fetchFeaturedItems(query));
    } finally {
      setLoading(false);
    }
  }

  async function runDialogAction() {
    if (dialog.type === "none") return;
    setDialogLoading(true);
    try {
      if (dialog.type === "promote") {
        if (!candidateItem) throw new Error("Select item");
        await promoteItem(candidateItem, candidateTier, candidateType, candidateDays);
        addToast("success", "Item promoted");
      }
      if (dialog.type === "demote") {
        await demoteItem(dialog.item.itemId);
        addToast("success", "Item removed from featured");
      }
      setDialog({ type: "none" });
      await refresh();
    } catch (err) {
      addToast("error", err instanceof Error ? err.message : "Action failed");
    } finally {
      setDialogLoading(false);
    }
  }

  async function applyBulk() {
    if (!selectedIds.length || !response) return;
    try {
      if (bulkAction === "demote") {
        const itemIds = response.featuredItems.filter((f) => selectedIds.includes(f.id)).map((f) => f.itemId);
        await bulkDemote(itemIds);
        addToast("success", `${itemIds.length} items demoted`);
      }
      if (bulkAction.startsWith("promote_")) {
        const itemIds = response.featuredItems.filter((f) => selectedIds.includes(f.id)).map((f) => f.itemId);
        const tier = bulkAction.replace("promote_", "") as PromotionTier;
        await bulkPromote(itemIds, tier);
        addToast("success", `${itemIds.length} items promoted to ${tier}`);
      }
      setSelectedIds([]);
      await refresh();
    } catch (err) {
      addToast("error", err instanceof Error ? err.message : "Bulk action failed");
    }
  }

  async function onDropOn(targetId: string) {
    if (!dragId.current || !response) return;
    const ids = response.featuredItems.map((f) => f.id);
    const from = ids.indexOf(dragId.current);
    const to = ids.indexOf(targetId);
    if (from < 0 || to < 0 || from === to) return;
    const next = [...ids];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    await reorderFeatured(next);
    dragId.current = null;
    await refresh();
  }

  const featuredItems = response?.featuredItems ?? [];
  const empty = !loading && !error && featuredItems.length === 0;

  return (
    <div className="mx-auto max-w-[1500px] space-y-5">
      <ToastStack toasts={toasts} onDismissAction={dismiss} />
      <ActionModal
        open={dialog.type !== "none"}
        title={dialog.type === "promote" ? "Add to Featured" : "Remove Featured"}
        description={dialog.type === "promote" ? "Select item and promotion tier" : "Remove this item from featured list"}
        confirmLabel={dialog.type === "promote" ? "Promote" : "Remove"}
        confirmClassName={dialog.type === "promote" ? "bg-cyan-400 hover:bg-cyan-300" : "bg-rose-500 hover:bg-rose-400"}
        loading={dialogLoading}
        onCloseAction={() => setDialog({ type: "none" })}
        onConfirmAction={runDialogAction}
      >
        {dialog.type === "promote" ? (
          <div className="space-y-2">
            <select value={candidateItem} onChange={(e) => setCandidateItem(e.target.value)} className="w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white"><option className="bg-[#0f1729]" value="">Select item</option>{unfeaturedItems.map((item) => <option className="bg-[#0f1729]" key={item.id} value={item.id}>{item.title}</option>)}</select>
            <select value={candidateTier} onChange={(e) => setCandidateTier(e.target.value as PromotionTier)} className="w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white"><option className="bg-[#0f1729]" value="bronze">Bronze</option><option className="bg-[#0f1729]" value="silver">Silver</option><option className="bg-[#0f1729]" value="gold">Gold</option></select>
            <select value={candidateType} onChange={(e) => setCandidateType(e.target.value as typeof candidateType)} className="w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white"><option className="bg-[#0f1729]" value="featured">Featured</option><option className="bg-[#0f1729]" value="best_seller">Best Seller</option><option className="bg-[#0f1729]" value="new_arrival">New Arrival</option></select>
            <input type="number" value={candidateDays} onChange={(e) => setCandidateDays(Number(e.target.value))} className="w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white" placeholder="Duration days" />
          </div>
        ) : null}
      </ActionModal>

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-white">Featured / Promoted Items</h1>
          <p className="mt-1 text-sm text-slate-400">Prioritize visibility tiers and promotion rules for top listings.</p>
        </div>
        <button onClick={() => setDialog({ type: "promote" })} className="inline-flex items-center gap-2 rounded-lg bg-cyan-400 px-4 py-2 text-sm font-semibold text-slate-950"><Plus className="h-4 w-4" /> Add to Featured</button>
      </div>

      <FeaturedStatsCards summary={response?.summary ?? emptySummary} />

      <section className="rounded-2xl border border-white/10 bg-[#0c1426] p-4">
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-6">
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search item/category" className="xl:col-span-2 rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white" />
          <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className="rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white"><option className="bg-[#0c1426]" value="all">All Categories</option>{categories.map((c) => <option className="bg-[#0c1426]" key={c.id} value={c.id}>{c.name}</option>)}</select>
          <select value={promotionType} onChange={(e) => setPromotionType(e.target.value as FeaturedFilters["promotionType"])} className="rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white"><option className="bg-[#0c1426]" value="all">All Promotion Types</option><option className="bg-[#0c1426]" value="featured">Featured</option><option className="bg-[#0c1426]" value="best_seller">Best Seller</option><option className="bg-[#0c1426]" value="new_arrival">New Arrival</option></select>
          <select value={status} onChange={(e) => setStatus(e.target.value as FeaturedFilters["status"])} className="rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white"><option className="bg-[#0c1426]" value="all">All Status</option><option className="bg-[#0c1426]" value="active">Active</option><option className="bg-[#0c1426]" value="scheduled">Scheduled</option><option className="bg-[#0c1426]" value="expired">Expired</option></select>
          <select value={tier} onChange={(e) => setTier(e.target.value as FeaturedFilters["tier"])} className="rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white"><option className="bg-[#0c1426]" value="all">All Tiers</option><option className="bg-[#0c1426]" value="bronze">Bronze</option><option className="bg-[#0c1426]" value="silver">Silver</option><option className="bg-[#0c1426]" value="gold">Gold</option></select>
          <select value={String(limit)} onChange={(e) => updateParams({ limit: Number(e.target.value), page: 1 })} className="rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white"><option className="bg-[#0c1426]" value="20">20 / page</option><option className="bg-[#0c1426]" value="50">50 / page</option><option className="bg-[#0c1426]" value="100">100 / page</option></select>
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3">
          <p className="text-sm text-slate-400">Showing <span className="text-white">{featuredItems.length}</span> of <span className="text-white">{response?.total ?? 0}</span> featured items</p>
          <div className="flex items-center gap-2">
            <select value={bulkAction} onChange={(e) => setBulkAction(e.target.value as typeof bulkAction)} className="rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs text-white"><option className="bg-[#0c1426]" value="none">Bulk actions</option><option className="bg-[#0c1426]" value="promote_bronze">Promote Bronze</option><option className="bg-[#0c1426]" value="promote_silver">Promote Silver</option><option className="bg-[#0c1426]" value="promote_gold">Promote Gold</option><option className="bg-[#0c1426]" value="demote">Demote</option></select>
            <button type="button" disabled={!selectedIds.length || bulkAction === "none"} onClick={applyBulk} className="rounded-lg border border-white/15 px-3 py-1.5 text-xs text-slate-200 disabled:opacity-50">Apply</button>
            <button type="button" onClick={refresh} className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-3 py-1.5 text-xs text-slate-200"><RefreshCw className="h-3.5 w-3.5" /> Refresh</button>
          </div>
        </div>
      </section>

      {loading ? <DataTableSkeleton /> : null}
      {!loading && error ? <EmptyState title="Failed to load featured items" description={error} actionLabel="Retry" onAction={refresh} /> : null}
      {empty ? <EmptyState title="No featured items" description="Promote items to start featured placement." /> : null}

      {!loading && !error && !empty ? (
        <>
          <div className="rounded-xl border border-white/10 bg-[#0c1426] p-2 text-xs text-slate-400">Drag and drop rows to reorder featured priority.</div>
          <FeaturedItemsTable
            items={featuredItems}
            onDragStartAction={(id) => { dragId.current = id; }}
            onDropOnAction={onDropOn}
            onDemoteAction={(item) => setDialog({ type: "demote", item })}
          />
          <div className="rounded-xl border border-white/10 bg-[#0c1426] p-3 text-sm text-slate-300">
            <p>Select featured rows for bulk actions:</p>
            <div className="mt-2 flex flex-wrap gap-2">{featuredItems.map((f) => <label key={f.id} className="inline-flex items-center gap-1 rounded border border-white/15 px-2 py-1"><input type="checkbox" checked={selectedIds.includes(f.id)} onChange={(e) => setSelectedIds((prev) => e.target.checked ? [...prev, f.id] : prev.filter((id) => id !== f.id))} /> {f.title}</label>)}</div>
          </div>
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
