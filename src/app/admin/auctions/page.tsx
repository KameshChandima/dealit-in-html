"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Plus, RefreshCw } from "lucide-react";
import { AuctionTable } from "@/components/admin/auctions/AuctionTable";
import { AuctionActionDialog } from "@/components/admin/auctions/AuctionActionDialog";
import { AuctionStatsCards } from "@/components/admin/auctions/AuctionStatsCards";
import { AuctionTableSkeleton } from "@/components/admin/auctions/AuctionTableSkeleton";
import { fetchAuctions, bulkDeleteAuctions, bulkSetAuctionStatus, deleteAuction, extendAuction, setAuctionStatus, toggleAuctionFeatured } from "@/components/admin/auctions/api";
import type { Auction, AuctionFilters, AuctionPaginationParams, AuctionsListResponse } from "@/components/admin/auctions/types";
import { useDebouncedValue } from "@/components/admin/auctions/useDebouncedValue";
import { EmptyState } from "@/components/admin/users/EmptyState";
import { ToastStack } from "@/components/admin/users/Toast";
import { useToasts } from "@/components/admin/users/useToasts";

type DialogState =
  | { type: "none" }
  | { type: "extend"; auction: Auction }
  | { type: "cancel"; auction: Auction }
  | { type: "delete"; auction: Auction }
  | { type: "feature"; auction: Auction }
  | { type: "approve"; auction: Auction }
  | { type: "reject"; auction: Auction }
  | { type: "bulkDelete" }
  | { type: "bulkCancel" };

function parseIntSafe(value: string | null, fallback: number) {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

const emptySummary = { total: 0, active: 0, pending: 0, completed: 0, canceled: 0, draft: 0 };

export default function AuctionsListPage() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { toasts, addToast, dismiss } = useToasts();

  const page = parseIntSafe(searchParams.get("page"), 1);
  const limitRaw = parseIntSafe(searchParams.get("limit"), 10);
  const limit = [10, 20, 50].includes(limitRaw) ? limitRaw : 10;
  const sortBy = (searchParams.get("sortBy") ?? "startDate") as AuctionPaginationParams["sortBy"];
  const sortDirection = (searchParams.get("sortDirection") ?? "desc") as AuctionPaginationParams["sortDirection"];

  const [search, setSearch] = useState(searchParams.get("search") ?? "");
  const [status, setStatus] = useState<AuctionFilters["status"]>((searchParams.get("status") as AuctionFilters["status"]) ?? "all");
  const [category, setCategory] = useState(searchParams.get("category") ?? "all");
  const [dateFrom, setDateFrom] = useState(searchParams.get("dateFrom") ?? "");
  const [dateTo, setDateTo] = useState(searchParams.get("dateTo") ?? "");
  const [minPrice, setMinPrice] = useState(searchParams.get("minPrice") ?? "");
  const [maxPrice, setMaxPrice] = useState(searchParams.get("maxPrice") ?? "");
  const [bulkAction, setBulkAction] = useState<"none" | "cancel" | "delete">("none");

  const [response, setResponse] = useState<AuctionsListResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [dialog, setDialog] = useState<DialogState>({ type: "none" });
  const [dialogLoading, setDialogLoading] = useState(false);
  const [extendDate, setExtendDate] = useState("");
  const [featureDays, setFeatureDays] = useState(7);

  const debouncedSearch = useDebouncedValue(search, 350);

  const query = useMemo(
    () => ({
      page,
      limit,
      sortBy,
      sortDirection,
      search: debouncedSearch,
      status,
      category,
      dateFrom,
      dateTo,
      minPrice: minPrice ? Number(minPrice) : undefined,
      maxPrice: maxPrice ? Number(maxPrice) : undefined,
    }),
    [page, limit, sortBy, sortDirection, debouncedSearch, status, category, dateFrom, dateTo, minPrice, maxPrice],
  );

  const updateParams = useCallback(
    (next: Partial<Record<string, string | number | undefined>>) => {
      const params = new URLSearchParams(searchParams.toString());
      Object.entries(next).forEach(([key, value]) => {
        if (value === undefined || value === "" || value === "all") {
          params.delete(key);
          return;
        }
        params.set(key, String(value));
      });
      const nextQuery = params.toString();
      const currentQuery = searchParams.toString();
      if (nextQuery === currentQuery) return;
      router.replace(nextQuery ? `${pathname}?${nextQuery}` : pathname);
    },
    [pathname, router, searchParams],
  );

  useEffect(() => {
    updateParams({
      search: debouncedSearch,
      status,
      category,
      dateFrom,
      dateTo,
      minPrice,
      maxPrice,
      page: 1,
    });
  }, [debouncedSearch, status, category, dateFrom, dateTo, minPrice, maxPrice, updateParams]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);

    fetchAuctions(query)
      .then((res) => {
        if (!active) return;
        setResponse(res);
        setSelectedIds((prev) => prev.filter((id) => res.auctions.some((auc) => auc.id === id)));
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Failed to fetch auctions");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [query]);

  async function refresh() {
    setLoading(true);
    try {
      const next = await fetchAuctions(query);
      setResponse(next);
    } finally {
      setLoading(false);
    }
  }

  function onSort(column: AuctionPaginationParams["sortBy"]) {
    const nextDirection = sortBy === column && sortDirection === "asc" ? "desc" : "asc";
    updateParams({ sortBy: column, sortDirection: nextDirection });
  }

  function onSelectAll(checked: boolean) {
    if (!response) return;
    setSelectedIds(checked ? response.auctions.map((auction) => auction.id) : []);
  }

  function onSelectOne(id: string) {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  }

  async function onRunDialogAction() {
    if (dialog.type === "none") return;
    setDialogLoading(true);

    try {
      if (dialog.type === "extend") {
        if (!extendDate) throw new Error("Please provide new end date");
        await extendAuction(dialog.auction.id, new Date(extendDate).toISOString());
        addToast("success", `Auction ${dialog.auction.id} extended`);
      }
      if (dialog.type === "cancel") {
        await setAuctionStatus(dialog.auction.id, "canceled");
        addToast("success", `Auction ${dialog.auction.id} canceled`);
      }
      if (dialog.type === "delete") {
        await deleteAuction(dialog.auction.id);
        addToast("success", `Auction ${dialog.auction.id} deleted`);
      }
      if (dialog.type === "feature") {
        await toggleAuctionFeatured(dialog.auction.id, !dialog.auction.isFeatured);
        addToast("success", `Auction ${dialog.auction.id} ${dialog.auction.isFeatured ? "unfeatured" : `featured for ${featureDays} days`}`);
      }
      if (dialog.type === "approve") {
        await setAuctionStatus(dialog.auction.id, "active");
        addToast("success", `Auction ${dialog.auction.id} approved`);
      }
      if (dialog.type === "reject") {
        await setAuctionStatus(dialog.auction.id, "canceled");
        addToast("success", `Auction ${dialog.auction.id} rejected`);
      }
      if (dialog.type === "bulkDelete") {
        await bulkDeleteAuctions(selectedIds);
        addToast("success", `${selectedIds.length} auctions deleted`);
        setSelectedIds([]);
      }
      if (dialog.type === "bulkCancel") {
        await bulkSetAuctionStatus(selectedIds, "canceled");
        addToast("success", `${selectedIds.length} auctions canceled`);
        setSelectedIds([]);
      }

      setDialog({ type: "none" });
      setExtendDate("");
      await refresh();
    } catch (err) {
      addToast("error", err instanceof Error ? err.message : "Action failed");
    } finally {
      setDialogLoading(false);
    }
  }

  function renderDialog() {
    if (dialog.type === "none") return null;
    if (dialog.type === "extend") {
      return (
        <AuctionActionDialog
          open
          title="Extend Auction"
          description={`Set a new end date for ${dialog.auction.id}`}
          confirmLabel="Extend"
          confirmClassName="bg-cyan-400 hover:bg-cyan-300"
          extendDate={extendDate}
          onExtendDateChangeAction={setExtendDate}
          loading={dialogLoading}
          onCloseAction={() => setDialog({ type: "none" })}
          onConfirmAction={onRunDialogAction}
        />
      );
    }
    if (dialog.type === "feature") {
      return (
        <AuctionActionDialog
          open
          title={dialog.auction.isFeatured ? "Remove Promotion" : "Feature Auction"}
          description={dialog.auction.isFeatured ? "Remove this auction from featured list." : "Promote this auction as featured."}
          confirmLabel={dialog.auction.isFeatured ? "Remove" : "Feature"}
          confirmClassName="bg-amber-400 hover:bg-amber-300"
          featureDays={featureDays}
          onFeatureDaysChangeAction={setFeatureDays}
          loading={dialogLoading}
          onCloseAction={() => setDialog({ type: "none" })}
          onConfirmAction={onRunDialogAction}
        />
      );
    }

    return (
      <AuctionActionDialog
        open
        title={
          dialog.type === "cancel"
            ? "Cancel Auction"
            : dialog.type === "delete"
              ? "Delete Auction"
              : dialog.type === "approve"
                ? "Approve Auction"
                : dialog.type === "reject"
                  ? "Reject Auction"
                  : dialog.type === "bulkCancel"
                    ? "Cancel Selected Auctions"
                    : "Delete Selected Auctions"
        }
        description={
          dialog.type === "bulkCancel"
            ? `Cancel ${selectedIds.length} selected auctions?`
            : dialog.type === "bulkDelete"
              ? `Delete ${selectedIds.length} selected auctions?`
              : "This action will update auction state immediately."
        }
        confirmLabel={
          dialog.type === "cancel"
            ? "Cancel Auction"
            : dialog.type === "delete"
              ? "Delete Auction"
              : dialog.type === "approve"
                ? "Approve"
                : dialog.type === "reject"
                  ? "Reject"
                  : dialog.type === "bulkCancel"
                    ? "Cancel Selected"
                    : "Delete Selected"
        }
        confirmClassName={dialog.type === "approve" ? "bg-emerald-400 hover:bg-emerald-300" : "bg-rose-500 hover:bg-rose-400"}
        loading={dialogLoading}
        onCloseAction={() => setDialog({ type: "none" })}
        onConfirmAction={onRunDialogAction}
      />
    );
  }

  const auctions = response?.auctions ?? [];
  const empty = !loading && !error && auctions.length === 0;

  return (
    <div className="mx-auto max-w-[1500px] space-y-5">
      <ToastStack toasts={toasts} onDismissAction={dismiss} />
      {renderDialog()}

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-white">Auction Management</h1>
          <p className="mt-1 text-sm text-slate-400">Manage listings, approvals, bidding lifecycle, and promotions.</p>
        </div>
        <Link href="/admin/auctions/create" className="inline-flex items-center gap-2 rounded-lg bg-cyan-400 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-cyan-300">
          <Plus className="h-4 w-4" /> Add New Auction
        </Link>
      </div>

      <AuctionStatsCards summary={response?.summary ?? emptySummary} />

      <section className="rounded-2xl border border-white/10 bg-[#0c1426] p-4">
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-6">
          <label className="xl:col-span-2">
            <span className="mb-1 block text-xs uppercase tracking-wide text-slate-400">Search</span>
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="ID, title, seller"
              className="w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white"
            />
          </label>
          <label>
            <span className="mb-1 block text-xs uppercase tracking-wide text-slate-400">Status</span>
            <select value={status} onChange={(event) => setStatus(event.target.value as AuctionFilters["status"])} className="w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white">
              <option className="bg-[#0c1426]" value="all">All</option>
              <option className="bg-[#0c1426]" value="active">Active</option>
              <option className="bg-[#0c1426]" value="pending">Pending</option>
              <option className="bg-[#0c1426]" value="completed">Completed</option>
              <option className="bg-[#0c1426]" value="canceled">Canceled</option>
              <option className="bg-[#0c1426]" value="draft">Draft</option>
            </select>
          </label>
          <label>
            <span className="mb-1 block text-xs uppercase tracking-wide text-slate-400">Category</span>
            <select value={category} onChange={(event) => setCategory(event.target.value)} className="w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white">
              {(response?.categories ?? ["all"]).map((entry) => (
                <option className="bg-[#0c1426]" key={entry} value={entry}>{entry === "all" ? "All" : entry}</option>
              ))}
            </select>
          </label>
          <label>
            <span className="mb-1 block text-xs uppercase tracking-wide text-slate-400">Date From</span>
            <input type="date" value={dateFrom} onChange={(event) => setDateFrom(event.target.value)} className="w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white" />
          </label>
          <label>
            <span className="mb-1 block text-xs uppercase tracking-wide text-slate-400">Date To</span>
            <input type="date" value={dateTo} onChange={(event) => setDateTo(event.target.value)} className="w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white" />
          </label>
          <label>
            <span className="mb-1 block text-xs uppercase tracking-wide text-slate-400">Min Price</span>
            <input type="number" value={minPrice} onChange={(event) => setMinPrice(event.target.value)} className="w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white" />
          </label>
          <label>
            <span className="mb-1 block text-xs uppercase tracking-wide text-slate-400">Max Price</span>
            <input type="number" value={maxPrice} onChange={(event) => setMaxPrice(event.target.value)} className="w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white" />
          </label>
          <label>
            <span className="mb-1 block text-xs uppercase tracking-wide text-slate-400">Per Page</span>
            <select value={String(limit)} onChange={(event) => updateParams({ limit: Number(event.target.value), page: 1 })} className="w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white">
              <option className="bg-[#0c1426]" value="10">10</option>
              <option className="bg-[#0c1426]" value="20">20</option>
              <option className="bg-[#0c1426]" value="50">50</option>
            </select>
          </label>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3">
          <p className="text-sm text-slate-400">Showing <span className="text-white">{auctions.length}</span> of <span className="text-white">{response?.total ?? 0}</span> auctions</p>
          <div className="flex flex-wrap items-center gap-2">
            <select value={bulkAction} onChange={(event) => setBulkAction(event.target.value as typeof bulkAction)} className="rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs text-white">
              <option className="bg-[#0c1426]" value="none">Bulk actions</option>
              <option className="bg-[#0c1426]" value="cancel">Cancel selected</option>
              <option className="bg-[#0c1426]" value="delete">Delete selected</option>
            </select>
            <button
              type="button"
              disabled={!selectedIds.length || bulkAction === "none"}
              onClick={() => setDialog({ type: bulkAction === "cancel" ? "bulkCancel" : "bulkDelete" })}
              className="rounded-lg border border-white/15 px-3 py-1.5 text-xs text-slate-200 hover:bg-white/10 disabled:opacity-50"
            >
              Apply
            </button>
            <button type="button" onClick={refresh} className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-3 py-1.5 text-xs text-slate-200 hover:bg-white/10">
              <RefreshCw className="h-3.5 w-3.5" /> Refresh
            </button>
          </div>
        </div>
      </section>

      {loading ? <AuctionTableSkeleton /> : null}
      {!loading && error ? <EmptyState title="Failed to load auctions" description={error} actionLabel="Retry" onAction={refresh} /> : null}
      {empty ? <EmptyState title="No auctions found" description="Try changing filters or clearing search parameters." /> : null}

      {!loading && !error && !empty ? (
        <>
          <AuctionTable
            auctions={auctions}
            selectedIds={selectedIds}
            onSelectAllAction={onSelectAll}
            onSelectOneAction={onSelectOne}
            sortBy={sortBy}
            sortDirection={sortDirection}
            onSortAction={onSort}
            onExtendAction={(auction) => {
              setExtendDate("");
              setDialog({ type: "extend", auction });
            }}
            onCancelAction={(auction) => setDialog({ type: "cancel", auction })}
            onApproveAction={(auction) => setDialog({ type: "approve", auction })}
            onRejectAction={(auction) => setDialog({ type: "reject", auction })}
            onFeatureAction={(auction) => setDialog({ type: "feature", auction })}
            onDeleteAction={(auction) => setDialog({ type: "delete", auction })}
          />

          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-400">Page <span className="text-white">{response?.page ?? 1}</span> of <span className="text-white">{response?.totalPages ?? 1}</span></p>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={(response?.page ?? 1) <= 1}
                onClick={() => updateParams({ page: (response?.page ?? 1) - 1 })}
                className="rounded-lg border border-white/15 px-3 py-1.5 text-sm text-slate-200 hover:bg-white/10 disabled:opacity-50"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={(response?.page ?? 1) >= (response?.totalPages ?? 1)}
                onClick={() => updateParams({ page: (response?.page ?? 1) + 1 })}
                className="rounded-lg border border-white/15 px-3 py-1.5 text-sm text-slate-200 hover:bg-white/10 disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}
