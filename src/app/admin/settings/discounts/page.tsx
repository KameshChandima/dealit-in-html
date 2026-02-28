"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  bulkDeleteDiscounts,
  bulkUpdateDiscountStatus,
  cloneDiscount,
  deleteDiscount,
  fetchDiscounts,
  updateDiscount,
} from "@/components/admin/settings/api";
import { ConfirmDialog } from "@/components/admin/settings/ConfirmDialog";
import { DiscountTable } from "@/components/admin/settings/DiscountTable";
import { SettingsForm, FieldGrid, FieldLabel, Input, Select } from "@/components/admin/settings/SettingsForm";
import { SettingsPageHeader } from "@/components/admin/settings/SettingsPageHeader";
import { SettingsSubnav } from "@/components/admin/settings/SettingsSubnav";
import { SettingsToast } from "@/components/admin/settings/SettingsToast";
import { useSettingsToasts } from "@/components/admin/settings/useSettingsToasts";
import type { DiscountCode, DiscountListQuery, DiscountListResponse } from "@/components/admin/settings/types";
import { exportAsJson } from "@/components/admin/settings/exportUtils";
import { formatCurrency } from "@/components/admin/settings/utils";

const baseQuery: DiscountListQuery = {
  page: 1,
  limit: 10,
  search: "",
  status: "all",
  type: "all",
  sortBy: "created",
  sortDirection: "desc",
};

export default function DiscountsPage() {
  const { toasts, addToast, dismiss } = useSettingsToasts();
  const [query, setQuery] = useState<DiscountListQuery>(baseQuery);
  const [response, setResponse] = useState<DiscountListResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  const load = useCallback(async (nextQuery = query) => {
    setLoading(true);
    try {
      const data = await fetchDiscounts(nextQuery);
      setResponse(data);
      setSelectedIds((prev) => prev.filter((id) => data.rows.some((row) => row.id === id)));
    } catch {
      addToast("error", "Failed to load discount codes");
    } finally {
      setLoading(false);
    }
  }, [query, addToast]);

  useEffect(() => {
    load();
  }, [load]);

  const stats = useMemo(() => {
    const rows = response?.rows ?? [];
    const active = rows.filter((row) => row.status === "active").length;
    const totalUses = rows.reduce((sum, row) => sum + row.usedCount, 0);
    const distributed = rows.reduce((sum, row) => sum + row.usedCount * row.value, 0);
    const mostUsed = rows.reduce<DiscountCode | null>((best, row) => (!best || row.usedCount > best.usedCount ? row : best), null);
    return { active, totalUses, distributed, mostUsedCode: mostUsed?.code ?? "-" };
  }, [response]);

  if (loading && !response) {
    return <div className="rounded-xl border border-white/10 bg-[#0f1729] p-5 text-slate-300">Loading discounts...</div>;
  }

  async function togglePause(row: DiscountCode) {
    await updateDiscount(row.id, { ...row, status: row.status === "active" ? "inactive" : "active" });
    addToast("success", `Discount ${row.status === "active" ? "paused" : "resumed"}`);
    await load();
  }

  return (
    <div>
      <SettingsPageHeader
        title="Discount Codes Management"
        subtitle="Search, filter, sort, and perform bulk operations on discount codes."
        actions={<Link href="/admin/settings/discounts/create" className="rounded-lg bg-cyan-400 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-cyan-300">Add New Discount Code</Link>}
      />
      <SettingsSubnav />

      <section className="mb-5 grid gap-3 md:grid-cols-4">
        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-4"><p className="text-xs text-slate-400">Total Active Discounts</p><p className="mt-1 text-lg font-semibold text-white">{stats.active}</p></article>
        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-4"><p className="text-xs text-slate-400">Usage This Period</p><p className="mt-1 text-lg font-semibold text-white">{stats.totalUses}</p></article>
        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-4"><p className="text-xs text-slate-400">Total Distributed</p><p className="mt-1 text-lg font-semibold text-cyan-200">{formatCurrency(stats.distributed)}</p></article>
        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-4"><p className="text-xs text-slate-400">Most Used Code</p><p className="mt-1 text-lg font-semibold text-white">{stats.mostUsedCode}</p></article>
      </section>

      <SettingsForm title="Discount Codes List" description="Includes filtering, sorting, pagination, and bulk actions.">
        <FieldGrid>
          <FieldLabel label="Search by code"><Input value={query.search} onChange={(event) => setQuery((prev) => ({ ...prev, search: event.target.value, page: 1 }))} /></FieldLabel>
          <FieldLabel label="Status"><Select value={query.status} onChange={(event) => setQuery((prev) => ({ ...prev, status: event.target.value as DiscountListQuery["status"], page: 1 }))}><option value="all">All</option><option value="active">Active</option><option value="inactive">Inactive</option><option value="expired">Expired</option></Select></FieldLabel>
          <FieldLabel label="Type"><Select value={query.type} onChange={(event) => setQuery((prev) => ({ ...prev, type: event.target.value as DiscountListQuery["type"], page: 1 }))}><option value="all">All</option><option value="percentage">Percentage</option><option value="fixed">Fixed Amount</option></Select></FieldLabel>
          <FieldLabel label="Sort By"><Select value={query.sortBy} onChange={(event) => setQuery((prev) => ({ ...prev, sortBy: event.target.value as DiscountListQuery["sortBy"] }))}><option value="code">Code</option><option value="usage">Usage</option><option value="created">Creation Date</option></Select></FieldLabel>
          <FieldLabel label="Sort Direction"><Select value={query.sortDirection} onChange={(event) => setQuery((prev) => ({ ...prev, sortDirection: event.target.value as DiscountListQuery["sortDirection"] }))}><option value="asc">Ascending</option><option value="desc">Descending</option></Select></FieldLabel>
          <FieldLabel label="Valid from"><Input type="date" value={query.from ?? ""} onChange={(event) => setQuery((prev) => ({ ...prev, from: event.target.value || undefined, page: 1 }))} /></FieldLabel>
          <FieldLabel label="Valid to"><Input type="date" value={query.to ?? ""} onChange={(event) => setQuery((prev) => ({ ...prev, to: event.target.value || undefined, page: 1 }))} /></FieldLabel>
        </FieldGrid>

        <div className="flex flex-wrap gap-2">
          <button className="rounded-lg border border-white/15 px-3 py-2 text-xs hover:bg-white/10" onClick={async () => { if (!selectedIds.length) return addToast("info", "Select discounts first"); await bulkUpdateDiscountStatus(selectedIds, "active"); addToast("success", "Bulk enabled selected discounts"); await load(); }}>Bulk Enable</button>
          <button className="rounded-lg border border-white/15 px-3 py-2 text-xs hover:bg-white/10" onClick={async () => { if (!selectedIds.length) return addToast("info", "Select discounts first"); await bulkUpdateDiscountStatus(selectedIds, "inactive"); addToast("success", "Bulk disabled selected discounts"); await load(); }}>Bulk Disable</button>
          <button className="rounded-lg border border-rose-500/40 px-3 py-2 text-xs text-rose-200 hover:bg-rose-500/15" onClick={async () => { if (!selectedIds.length) return addToast("info", "Select discounts first"); await bulkDeleteDiscounts(selectedIds); addToast("success", "Bulk delete completed"); await load(); }}>Bulk Delete</button>
          <button className="rounded-lg border border-cyan-500/40 px-3 py-2 text-xs text-cyan-200 hover:bg-cyan-500/15" onClick={() => exportAsJson("discount-codes.json", response?.rows ?? [])}>Bulk Export</button>
        </div>

        {loading ? (
          <div className="rounded-lg border border-white/10 bg-white/5 p-4 text-sm text-slate-300">Refreshing discounts...</div>
        ) : (
          <DiscountTable
            rows={response?.rows ?? []}
            selectedIds={selectedIds}
            onToggleSelectAction={(id) => setSelectedIds((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id])}
            onToggleAllAction={(checked) => setSelectedIds(checked ? (response?.rows ?? []).map((row) => row.id) : [])}
            onCloneAction={async (id) => { await cloneDiscount(id); addToast("success", "Discount cloned"); await load(); }}
            onPauseResumeAction={togglePause}
            onDeleteAction={(id) => setConfirmDelete(id)}
          />
        )}

        <div className="flex items-center justify-between text-sm text-slate-300">
          <p>Page {response?.page ?? 1} of {response?.totalPages ?? 1} ({response?.total ?? 0} total)</p>
          <div className="flex gap-2">
            <button className="rounded-md border border-white/15 px-3 py-1 hover:bg-white/10 disabled:opacity-40" disabled={(response?.page ?? 1) <= 1} onClick={() => setQuery((prev) => ({ ...prev, page: Math.max(1, prev.page - 1) }))}>Previous</button>
            <button className="rounded-md border border-white/15 px-3 py-1 hover:bg-white/10 disabled:opacity-40" disabled={(response?.page ?? 1) >= (response?.totalPages ?? 1)} onClick={() => setQuery((prev) => ({ ...prev, page: prev.page + 1 }))}>Next</button>
          </div>
        </div>
      </SettingsForm>

      <ConfirmDialog
        open={Boolean(confirmDelete)}
        title="Delete Discount"
        description="Delete this discount code? This cannot be undone."
        confirmLabel="Delete"
        onCloseAction={() => setConfirmDelete(null)}
        onConfirmAction={async () => {
          if (!confirmDelete) return;
          await deleteDiscount(confirmDelete);
          addToast("success", "Discount deleted");
          setConfirmDelete(null);
          await load();
        }}
      />

      <SettingsToast toasts={toasts} onDismissAction={dismiss} />
    </div>
  );
}
