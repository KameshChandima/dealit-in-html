"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { RefreshCw } from "lucide-react";
import { BidTable } from "@/components/admin/btx/BidTable";
import { BidStatsCards } from "@/components/admin/btx/BidStatsCards";
import { DataTableSkeleton } from "@/components/admin/btx/DataTableSkeleton";
import { ActionModal } from "@/components/admin/btx/ActionModal";
import { useDebouncedValue } from "@/components/admin/btx/useDebouncedValue";
import { bulkCancelBids, bulkDeleteBids, cancelBid, createDisputeFromBid, fetchBids } from "@/components/admin/btx/api";
import type { Bid, BidFilters, BidListResponse, BidQueryParams } from "@/components/admin/btx/types";
import { EmptyState } from "@/components/admin/users/EmptyState";
import { ToastStack } from "@/components/admin/users/Toast";
import { useToasts } from "@/components/admin/users/useToasts";

type Dialog =
  | { type: "none" }
  | { type: "cancel"; bid: Bid }
  | { type: "dispute"; bid: Bid }
  | { type: "contact"; bid: Bid }
  | { type: "bulkCancel" }
  | { type: "bulkDelete" };

function parseIntSafe(value: string | null, fallback: number) {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

const emptySummary = { totalBids: 0, totalValue: 0, winning: 0, outbid: 0, canceled: 0 };

export default function BidsListPage() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { toasts, addToast, dismiss } = useToasts();

  const page = parseIntSafe(searchParams.get("page"), 1);
  const limitRaw = parseIntSafe(searchParams.get("limit"), 10);
  const limit = [10, 20, 50].includes(limitRaw) ? limitRaw : 10;
  const sortBy = (searchParams.get("sortBy") ?? "bidTime") as BidQueryParams["sortBy"];
  const sortDirection = (searchParams.get("sortDirection") ?? "desc") as BidQueryParams["sortDirection"];

  const [search, setSearch] = useState(searchParams.get("search") ?? "");
  const [status, setStatus] = useState<BidFilters["status"]>((searchParams.get("status") as BidFilters["status"]) ?? "all");
  const [auctionStatus, setAuctionStatus] = useState<BidFilters["auctionStatus"]>((searchParams.get("auctionStatus") as BidFilters["auctionStatus"]) ?? "all");
  const [dateFrom, setDateFrom] = useState(searchParams.get("dateFrom") ?? "");
  const [dateTo, setDateTo] = useState(searchParams.get("dateTo") ?? "");
  const [minAmount, setMinAmount] = useState(searchParams.get("minAmount") ?? "");
  const [maxAmount, setMaxAmount] = useState(searchParams.get("maxAmount") ?? "");
  const [bulkAction, setBulkAction] = useState<"none" | "cancel" | "delete">("none");

  const [response, setResponse] = useState<BidListResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [dialog, setDialog] = useState<Dialog>({ type: "none" });
  const [dialogLoading, setDialogLoading] = useState(false);
  const [disputeReason, setDisputeReason] = useState("payment_issue");
  const [disputeDesc, setDisputeDesc] = useState("");

  const debouncedSearch = useDebouncedValue(search);

  const query = useMemo(
    () => ({
      page,
      limit,
      sortBy,
      sortDirection,
      search: debouncedSearch,
      status,
      auctionStatus,
      dateFrom,
      dateTo,
      minAmount: minAmount ? Number(minAmount) : undefined,
      maxAmount: maxAmount ? Number(maxAmount) : undefined,
    }),
    [page, limit, sortBy, sortDirection, debouncedSearch, status, auctionStatus, dateFrom, dateTo, minAmount, maxAmount],
  );

  const updateParams = useCallback((next: Partial<Record<string, string | number | undefined>>) => {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(next).forEach(([key, value]) => {
      if (value === undefined || value === "" || value === "all") params.delete(key);
      else params.set(key, String(value));
    });
    const nextQuery = params.toString();
    if (nextQuery === searchParams.toString()) return;
    router.replace(nextQuery ? `${pathname}?${nextQuery}` : pathname);
  }, [pathname, router, searchParams]);

  useEffect(() => {
    updateParams({ search: debouncedSearch, status, auctionStatus, dateFrom, dateTo, minAmount, maxAmount, page: 1 });
  }, [debouncedSearch, status, auctionStatus, dateFrom, dateTo, minAmount, maxAmount, updateParams]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    fetchBids(query)
      .then((res) => {
        if (!active) return;
        setResponse(res);
        setSelectedIds((prev) => prev.filter((id) => res.bids.some((b) => b.id === id)));
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Failed to load bids");
      })
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [query]);

  async function refresh() {
    setLoading(true);
    try {
      const res = await fetchBids(query);
      setResponse(res);
    } finally {
      setLoading(false);
    }
  }

  function onSort(column: BidQueryParams["sortBy"]) {
    const nextDirection = sortBy === column && sortDirection === "asc" ? "desc" : "asc";
    updateParams({ sortBy: column, sortDirection: nextDirection });
  }

  async function runDialogAction() {
    if (dialog.type === "none") return;
    setDialogLoading(true);
    try {
      if (dialog.type === "cancel") {
        await cancelBid(dialog.bid.id);
        addToast("success", `Bid ${dialog.bid.id} canceled`);
      }
      if (dialog.type === "dispute") {
        const dispute = await createDisputeFromBid(dialog.bid.id, disputeReason as never, disputeDesc || "Admin marked bid as disputed");
        addToast("success", `Dispute ${dispute.id} created`);
      }
      if (dialog.type === "contact") {
        addToast("info", `Message sent to ${dialog.bid.bidder.name}`);
      }
      if (dialog.type === "bulkCancel") {
        await bulkCancelBids(selectedIds);
        addToast("success", `${selectedIds.length} bids canceled`);
        setSelectedIds([]);
      }
      if (dialog.type === "bulkDelete") {
        await bulkDeleteBids(selectedIds);
        addToast("success", `${selectedIds.length} bids deleted`);
        setSelectedIds([]);
      }
      setDialog({ type: "none" });
      setDisputeDesc("");
      await refresh();
    } catch (err) {
      addToast("error", err instanceof Error ? err.message : "Action failed");
    } finally {
      setDialogLoading(false);
    }
  }

  function renderDialog() {
    if (dialog.type === "none") return null;
    if (dialog.type === "dispute") {
      return (
        <ActionModal
          open
          title="Mark Bid as Disputed"
          description="Create dispute ticket for this bid."
          confirmLabel="Create Dispute"
          confirmClassName="bg-amber-400 hover:bg-amber-300"
          loading={dialogLoading}
          onCloseAction={() => setDialog({ type: "none" })}
          onConfirmAction={runDialogAction}
        >
          <div className="space-y-2">
            <select value={disputeReason} onChange={(e) => setDisputeReason(e.target.value)} className="w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white">
              <option className="bg-[#0f1729]" value="payment_issue">Payment Issue</option>
              <option className="bg-[#0f1729]" value="item_not_received">Item Not Received</option>
              <option className="bg-[#0f1729]" value="item_not_as_described">Item Not As Described</option>
              <option className="bg-[#0f1729]" value="other">Other</option>
            </select>
            <textarea value={disputeDesc} onChange={(e) => setDisputeDesc(e.target.value)} rows={3} placeholder="Description" className="w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white" />
          </div>
        </ActionModal>
      );
    }

    return (
      <ActionModal
        open
        title={dialog.type === "contact" ? "Contact Bidder" : dialog.type === "bulkCancel" ? "Cancel Selected Bids" : dialog.type === "bulkDelete" ? "Delete Selected Bids" : "Cancel Bid"}
        description={dialog.type === "contact" ? "Send quick notification to bidder." : "Please confirm this action."}
        confirmLabel={dialog.type === "contact" ? "Send Message" : "Confirm"}
        confirmClassName={dialog.type === "contact" ? "bg-cyan-400 hover:bg-cyan-300" : "bg-rose-500 hover:bg-rose-400"}
        loading={dialogLoading}
        onCloseAction={() => setDialog({ type: "none" })}
        onConfirmAction={runDialogAction}
      />
    );
  }

  const bids = response?.bids ?? [];
  const empty = !loading && !error && bids.length === 0;

  return (
    <div className="mx-auto max-w-[1500px] space-y-5">
      <ToastStack toasts={toasts} onDismissAction={dismiss} />
      {renderDialog()}

      <div>
        <h1 className="text-2xl font-semibold text-white">Bidding Management</h1>
        <p className="mt-1 text-sm text-slate-400">Monitor bids, cancel invalid bids, and escalate disputes.</p>
      </div>

      <BidStatsCards summary={response?.summary ?? emptySummary} />

      <section className="rounded-2xl border border-white/10 bg-[#0c1426] p-4">
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-6">
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search bid ID, auction, bidder" className="xl:col-span-2 rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white" />
          <select value={status} onChange={(e) => setStatus(e.target.value as BidFilters["status"])} className="rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white">
            <option className="bg-[#0c1426]" value="all">All Status</option>
            <option className="bg-[#0c1426]" value="winning">Winning</option>
            <option className="bg-[#0c1426]" value="outbid">Outbid</option>
            <option className="bg-[#0c1426]" value="canceled">Canceled</option>
          </select>
          <select value={auctionStatus} onChange={(e) => setAuctionStatus(e.target.value as BidFilters["auctionStatus"])} className="rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white">
            <option className="bg-[#0c1426]" value="all">All Auction Status</option>
            <option className="bg-[#0c1426]" value="active">Active</option>
            <option className="bg-[#0c1426]" value="pending">Pending</option>
            <option className="bg-[#0c1426]" value="completed">Completed</option>
            <option className="bg-[#0c1426]" value="canceled">Canceled</option>
            <option className="bg-[#0c1426]" value="draft">Draft</option>
          </select>
          <input type="number" value={minAmount} onChange={(e) => setMinAmount(e.target.value)} placeholder="Min amount" className="rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white" />
          <input type="number" value={maxAmount} onChange={(e) => setMaxAmount(e.target.value)} placeholder="Max amount" className="rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white" />
          <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className="rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white" />
          <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} className="rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white" />
          <select value={String(limit)} onChange={(e) => updateParams({ limit: Number(e.target.value), page: 1 })} className="rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white">
            <option className="bg-[#0c1426]" value="10">10 / page</option>
            <option className="bg-[#0c1426]" value="20">20 / page</option>
            <option className="bg-[#0c1426]" value="50">50 / page</option>
          </select>
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3">
          <p className="text-sm text-slate-400">Showing <span className="text-white">{bids.length}</span> of <span className="text-white">{response?.total ?? 0}</span> bids</p>
          <div className="flex items-center gap-2">
            <select value={bulkAction} onChange={(e) => setBulkAction(e.target.value as typeof bulkAction)} className="rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs text-white">
              <option className="bg-[#0c1426]" value="none">Bulk actions</option>
              <option className="bg-[#0c1426]" value="cancel">Cancel selected</option>
              <option className="bg-[#0c1426]" value="delete">Delete selected</option>
            </select>
            <button type="button" disabled={!selectedIds.length || bulkAction === "none"} onClick={() => setDialog({ type: bulkAction === "cancel" ? "bulkCancel" : "bulkDelete" })} className="rounded-lg border border-white/15 px-3 py-1.5 text-xs text-slate-200 hover:bg-white/10 disabled:opacity-50">Apply</button>
            <button type="button" onClick={refresh} className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-3 py-1.5 text-xs text-slate-200 hover:bg-white/10"><RefreshCw className="h-3.5 w-3.5" /> Refresh</button>
          </div>
        </div>
      </section>

      {loading ? <DataTableSkeleton /> : null}
      {!loading && error ? <EmptyState title="Failed to load bids" description={error} actionLabel="Retry" onAction={refresh} /> : null}
      {empty ? <EmptyState title="No bids found" description="Adjust filters or search keywords." /> : null}

      {!loading && !error && !empty ? (
        <>
          <BidTable
            bids={bids}
            selectedIds={selectedIds}
            onSelectAllAction={(checked) => setSelectedIds(checked ? bids.map((b) => b.id) : [])}
            onSelectOneAction={(id) => setSelectedIds((prev) => prev.includes(id) ? prev.filter((v) => v !== id) : [...prev, id])}
            sortBy={sortBy}
            sortDirection={sortDirection}
            onSortAction={onSort}
            onCancelAction={(bid) => setDialog({ type: "cancel", bid })}
            onDisputeAction={(bid) => setDialog({ type: "dispute", bid })}
            onContactAction={(bid) => setDialog({ type: "contact", bid })}
          />
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-400">Page <span className="text-white">{response?.page ?? 1}</span> of <span className="text-white">{response?.totalPages ?? 1}</span></p>
            <div className="flex items-center gap-2">
              <button type="button" disabled={(response?.page ?? 1) <= 1} onClick={() => updateParams({ page: (response?.page ?? 1) - 1 })} className="rounded-lg border border-white/15 px-3 py-1.5 text-sm text-slate-200 disabled:opacity-50">Previous</button>
              <button type="button" disabled={(response?.page ?? 1) >= (response?.totalPages ?? 1)} onClick={() => updateParams({ page: (response?.page ?? 1) + 1 })} className="rounded-lg border border-white/15 px-3 py-1.5 text-sm text-slate-200 disabled:opacity-50">Next</button>
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}
