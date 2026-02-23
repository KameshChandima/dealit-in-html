"use client";

import Link from "next/link";
import { ArrowDown, ArrowUp, Eye, MessageSquare, OctagonAlert, Trash2 } from "lucide-react";
import type { Bid, BidQueryParams } from "./types";
import { BidStatusBadge } from "./StatusBadge";
import { formatCurrencyLkr, formatDateTime } from "./utils";

type Props = {
  bids: Bid[];
  selectedIds: string[];
  onSelectAll: (checked: boolean) => void;
  onSelectOne: (id: string) => void;
  sortBy: BidQueryParams["sortBy"];
  sortDirection: BidQueryParams["sortDirection"];
  onSort: (value: BidQueryParams["sortBy"]) => void;
  onCancel: (bid: Bid) => void;
  onDispute: (bid: Bid) => void;
  onContact: (bid: Bid) => void;
};

function SortButton({ id, label, sortBy, sortDirection, onSort }: { id: BidQueryParams["sortBy"]; label: string; sortBy: BidQueryParams["sortBy"]; sortDirection: BidQueryParams["sortDirection"]; onSort: (v: BidQueryParams["sortBy"]) => void }) {
  const active = id === sortBy;
  return (
    <button type="button" onClick={() => onSort(id)} className="inline-flex items-center gap-1 text-xs uppercase tracking-wide text-slate-300 hover:text-white">
      {label}
      {active ? (sortDirection === "asc" ? <ArrowUp className="h-3.5 w-3.5" /> : <ArrowDown className="h-3.5 w-3.5" />) : null}
    </button>
  );
}

export function BidTable({ bids, selectedIds, onSelectAll, onSelectOne, sortBy, sortDirection, onSort, onCancel, onDispute, onContact }: Props) {
  const allSelected = bids.length > 0 && bids.every((b) => selectedIds.includes(b.id));

  return (
    <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#0c1426]">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1200px] text-left">
          <thead className="bg-white/[0.03]">
            <tr>
              <th className="px-3 py-3"><input type="checkbox" className="h-4 w-4" checked={allSelected} onChange={(e) => onSelectAll(e.target.checked)} /></th>
              <th className="px-3 py-3 text-xs uppercase tracking-wide text-slate-400">Bid ID</th>
              <th className="px-3 py-3"><SortButton id="auctionTitle" label="Auction" sortBy={sortBy} sortDirection={sortDirection} onSort={onSort} /></th>
              <th className="px-3 py-3"><SortButton id="bidderName" label="Bidder" sortBy={sortBy} sortDirection={sortDirection} onSort={onSort} /></th>
              <th className="px-3 py-3"><SortButton id="bidAmount" label="Amount" sortBy={sortBy} sortDirection={sortDirection} onSort={onSort} /></th>
              <th className="px-3 py-3"><SortButton id="bidTime" label="Bid Time" sortBy={sortBy} sortDirection={sortDirection} onSort={onSort} /></th>
              <th className="px-3 py-3 text-xs uppercase tracking-wide text-slate-400">Status</th>
              <th className="px-3 py-3 text-xs uppercase tracking-wide text-slate-400">Auction Status</th>
              <th className="px-3 py-3 text-xs uppercase tracking-wide text-slate-400">Actions</th>
            </tr>
          </thead>
          <tbody>
            {bids.map((bid) => (
              <tr key={bid.id} className="group border-t border-white/5 hover:bg-white/[0.03]">
                <td className="px-3 py-3"><input type="checkbox" className="h-4 w-4" checked={selectedIds.includes(bid.id)} onChange={() => onSelectOne(bid.id)} /></td>
                <td className="px-3 py-3 text-xs text-slate-300">{bid.id}</td>
                <td className="px-3 py-3 text-sm text-white">
                  <div className="max-w-[280px] truncate" title={`${bid.auctionTitle} | ${bid.auctionId}`}>
                    {bid.auctionTitle}
                  </div>
                </td>
                <td className="px-3 py-3 text-sm text-slate-200">
                  <span title={`${bid.bidder.email} • ${bid.bidder.phone || "-"}`}>{bid.bidder.name}</span>
                </td>
                <td className="px-3 py-3 text-sm text-slate-200">{formatCurrencyLkr(bid.bidAmount)}</td>
                <td className="px-3 py-3 text-sm text-slate-300">{formatDateTime(bid.bidTime)}</td>
                <td className="px-3 py-3"><BidStatusBadge status={bid.status} /></td>
                <td className="px-3 py-3 text-xs uppercase tracking-wide text-slate-400">{bid.auctionStatus}</td>
                <td className="px-3 py-3">
                  <div className="flex items-center gap-1">
                    <Link href={`/admin/bids/${bid.id}`} className="rounded p-1.5 text-slate-200 hover:bg-white/10" title="View"><Eye className="h-4 w-4" /></Link>
                    <button type="button" onClick={() => onCancel(bid)} className="rounded p-1.5 text-rose-200 hover:bg-rose-500/10" title="Cancel Bid"><Trash2 className="h-4 w-4" /></button>
                    <button type="button" onClick={() => onContact(bid)} className="rounded p-1.5 text-cyan-200 hover:bg-cyan-500/10" title="Contact Bidder"><MessageSquare className="h-4 w-4" /></button>
                    <button type="button" onClick={() => onDispute(bid)} className="rounded p-1.5 text-amber-200 hover:bg-amber-500/10" title="Mark as Disputed"><OctagonAlert className="h-4 w-4" /></button>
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
