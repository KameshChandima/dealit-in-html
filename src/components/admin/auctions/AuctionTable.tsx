"use client";

import Link from "next/link";
import {
  ArrowDown,
  ArrowUp,
  Check,
  Eye,
  Pencil,
  Star,
  Trash2,
  X,
  Ban,
  CalendarClock,
} from "lucide-react";
import { StatusBadge } from "./StatusBadge";
import type { Auction, AuctionPaginationParams } from "./types";
import { CountdownTimer } from "./CountdownTimer";
import { formatCurrencyLkr, formatDate } from "./utils";

type AuctionTableProps = {
  auctions: Auction[];
  selectedIds: string[];
  onSelectAllAction: (checked: boolean) => void;
  onSelectOneAction: (id: string) => void;
  sortBy: AuctionPaginationParams["sortBy"];
  sortDirection: AuctionPaginationParams["sortDirection"];
  onSortAction: (column: AuctionPaginationParams["sortBy"]) => void;
  onExtendAction: (auction: Auction) => void;
  onCancelAction: (auction: Auction) => void;
  onApproveAction: (auction: Auction) => void;
  onRejectAction: (auction: Auction) => void;
  onFeatureAction: (auction: Auction) => void;
  onDeleteAction: (auction: Auction) => void;
};

function SortButton({
  id,
  label,
  sortBy,
  sortDirection,
  onSort,
}: {
  id: AuctionPaginationParams["sortBy"];
  label: string;
  sortBy: AuctionPaginationParams["sortBy"];
  sortDirection: AuctionPaginationParams["sortDirection"];
  onSort: (column: AuctionPaginationParams["sortBy"]) => void;
}) {
  const active = id === sortBy;
  return (
    <button
      type="button"
      onClick={() => onSort(id)}
      className="inline-flex items-center gap-1 text-xs uppercase tracking-wide text-slate-300 hover:text-white"
    >
      {label}
      {active ? sortDirection === "asc" ? <ArrowUp className="h-3.5 w-3.5" /> : <ArrowDown className="h-3.5 w-3.5" /> : null}
    </button>
  );
}

export function AuctionTable({
  auctions,
  selectedIds,
  onSelectAllAction,
  onSelectOneAction,
  sortBy,
  sortDirection,
  onSortAction,
  onExtendAction,
  onCancelAction,
  onApproveAction,
  onRejectAction,
  onFeatureAction,
  onDeleteAction,
}: AuctionTableProps) {
  const allSelected = auctions.length > 0 && auctions.every((auction) => selectedIds.includes(auction.id));

  return (
    <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#0c1426]">
      <div className="overflow-x-auto">
        <table className="min-w-[1350px] w-full text-left">
          <thead className="bg-white/[0.03]">
            <tr>
              <th className="px-3 py-3">
                <input
                  type="checkbox"
                  checked={allSelected}
                  onChange={(event) => onSelectAllAction(event.target.checked)}
                  className="h-4 w-4 rounded border-white/20 bg-transparent"
                />
              </th>
              <th className="px-3 py-3 text-xs uppercase tracking-wide text-slate-400">ID</th>
              <th className="px-3 py-3">
                <SortButton id="title" label="Title" sortBy={sortBy} sortDirection={sortDirection} onSort={onSortAction} />
              </th>
              <th className="px-3 py-3 text-xs uppercase tracking-wide text-slate-400">Seller</th>
              <th className="px-3 py-3 text-xs uppercase tracking-wide text-slate-400">Category</th>
              <th className="px-3 py-3">
                <SortButton id="status" label="Status" sortBy={sortBy} sortDirection={sortDirection} onSort={onSortAction} />
              </th>
              <th className="px-3 py-3">
                <SortButton id="currentBid" label="Current Bid" sortBy={sortBy} sortDirection={sortDirection} onSort={onSortAction} />
              </th>
              <th className="px-3 py-3 text-xs uppercase tracking-wide text-slate-400">Reserve</th>
              <th className="px-3 py-3">
                <SortButton id="startDate" label="Start Date" sortBy={sortBy} sortDirection={sortDirection} onSort={onSortAction} />
              </th>
              <th className="px-3 py-3">
                <SortButton id="endDate" label="End Date" sortBy={sortBy} sortDirection={sortDirection} onSort={onSortAction} />
              </th>
              <th className="px-3 py-3 text-xs uppercase tracking-wide text-slate-400">Total Bids</th>
              <th className="px-3 py-3 text-xs uppercase tracking-wide text-slate-400">Actions</th>
            </tr>
          </thead>
          <tbody>
            {auctions.map((auction) => (
              <tr key={auction.id} className="border-t border-white/5 transition hover:bg-white/[0.03]">
                <td className="px-3 py-3">
                  <input
                    type="checkbox"
                    checked={selectedIds.includes(auction.id)}
                    onChange={() => onSelectOneAction(auction.id)}
                    className="h-4 w-4 rounded border-white/20 bg-transparent"
                  />
                </td>
                <td className="px-3 py-3 text-xs text-slate-400">{auction.id}</td>
                <td className="px-3 py-3">
                  <div>
                    <p className="text-sm font-semibold text-white">{auction.title}</p>
                    {auction.status === "active" ? (
                      <CountdownTimer endDate={auction.endDate} className="text-xs text-emerald-300" />
                    ) : null}
                  </div>
                </td>
                <td className="px-3 py-3 text-sm text-slate-300">{auction.seller.name}</td>
                <td className="px-3 py-3 text-sm text-slate-300">{auction.category}</td>
                <td className="px-3 py-3"><StatusBadge status={auction.status} /></td>
                <td className="px-3 py-3 text-sm text-slate-300">{formatCurrencyLkr(auction.currentBid)}</td>
                <td className="px-3 py-3 text-sm text-slate-300">{auction.reservePrice ? formatCurrencyLkr(auction.reservePrice) : "-"}</td>
                <td className="px-3 py-3 text-sm text-slate-300">{formatDate(auction.startDate)}</td>
                <td className="px-3 py-3 text-sm text-slate-300">{formatDate(auction.endDate)}</td>
                <td className="px-3 py-3 text-sm text-slate-300">{auction.stats.totalBids}</td>
                <td className="px-3 py-3">
                  <div className="flex flex-wrap items-center gap-1">
                    <Link href={`/admin/auctions/${auction.id}`} className="rounded p-1.5 text-slate-200 hover:bg-white/10" title="View">
                      <Eye className="h-4 w-4" />
                    </Link>
                    <Link href={`/admin/auctions/${auction.id}/edit`} className="rounded p-1.5 text-slate-200 hover:bg-white/10" title="Edit">
                      <Pencil className="h-4 w-4" />
                    </Link>
                    <button type="button" onClick={() => onExtendAction(auction)} className="rounded p-1.5 text-cyan-200 hover:bg-cyan-500/10" title="Extend">
                      <CalendarClock className="h-4 w-4" />
                    </button>
                    <button type="button" onClick={() => onCancelAction(auction)} className="rounded p-1.5 text-rose-200 hover:bg-rose-500/10" title="Cancel">
                      <Ban className="h-4 w-4" />
                    </button>
                    <button type="button" onClick={() => onApproveAction(auction)} className="rounded p-1.5 text-emerald-200 hover:bg-emerald-500/10" title="Approve">
                      <Check className="h-4 w-4" />
                    </button>
                    <button type="button" onClick={() => onRejectAction(auction)} className="rounded p-1.5 text-amber-200 hover:bg-amber-500/10" title="Reject">
                      <X className="h-4 w-4" />
                    </button>
                    <button type="button" onClick={() => onFeatureAction(auction)} className="rounded p-1.5 text-amber-200 hover:bg-amber-500/10" title="Feature">
                      <Star className="h-4 w-4" />
                    </button>
                    <button type="button" onClick={() => onDeleteAction(auction)} className="rounded p-1.5 text-rose-200 hover:bg-rose-500/10" title="Delete">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
