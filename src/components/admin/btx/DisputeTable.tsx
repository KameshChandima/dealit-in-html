"use client";

import Link from "next/link";
import { ArrowDown, ArrowUp, CircleCheckBig, Eye, FilePenLine, MessagesSquare, UserRoundPlus } from "lucide-react";
import type { Dispute, DisputeQueryParams } from "./types";
import { DisputeStatusBadge, PriorityBadge } from "./StatusBadge";
import { disputeReasonLabel, formatDateTime } from "./utils";

type Props = {
  disputes: Dispute[];
  selectedIds: string[];
  onSelectAll: (checked: boolean) => void;
  onSelectOne: (id: string) => void;
  sortBy: DisputeQueryParams["sortBy"];
  sortDirection: DisputeQueryParams["sortDirection"];
  onSort: (value: DisputeQueryParams["sortBy"]) => void;
  onAddNote: (d: Dispute) => void;
  onChangeStatus: (d: Dispute) => void;
  onAssign: (d: Dispute) => void;
  onResolve: (d: Dispute) => void;
  onCloseDispute: (d: Dispute) => void;
};

function SortButton({ id, label, sortBy, sortDirection, onSort }: { id: DisputeQueryParams["sortBy"]; label: string; sortBy: DisputeQueryParams["sortBy"]; sortDirection: DisputeQueryParams["sortDirection"]; onSort: (v: DisputeQueryParams["sortBy"]) => void }) {
  const active = sortBy === id;
  return (
    <button type="button" onClick={() => onSort(id)} className="inline-flex items-center gap-1 text-xs uppercase tracking-wide text-slate-300 hover:text-white">
      {label}
      {active ? (sortDirection === "asc" ? <ArrowUp className="h-3.5 w-3.5" /> : <ArrowDown className="h-3.5 w-3.5" />) : null}
    </button>
  );
}

export function DisputeTable({ disputes, selectedIds, onSelectAll, onSelectOne, sortBy, sortDirection, onSort, onAddNote, onChangeStatus, onAssign, onResolve, onCloseDispute }: Props) {
  const allSelected = disputes.length > 0 && disputes.every((d) => selectedIds.includes(d.id));

  return (
    <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#0c1426]">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1250px] text-left">
          <thead className="bg-white/[0.03]">
            <tr>
              <th className="px-3 py-3"><input type="checkbox" checked={allSelected} onChange={(e) => onSelectAll(e.target.checked)} className="h-4 w-4" /></th>
              <th className="px-3 py-3 text-xs uppercase tracking-wide text-slate-400">Dispute ID</th>
              <th className="px-3 py-3 text-xs uppercase tracking-wide text-slate-400">Transaction ID</th>
              <th className="px-3 py-3 text-xs uppercase tracking-wide text-slate-400">Buyer/Seller</th>
              <th className="px-3 py-3 text-xs uppercase tracking-wide text-slate-400">Reason</th>
              <th className="px-3 py-3"><SortButton id="status" label="Status" sortBy={sortBy} sortDirection={sortDirection} onSort={onSort} /></th>
              <th className="px-3 py-3"><SortButton id="createdDate" label="Created" sortBy={sortBy} sortDirection={sortDirection} onSort={onSort} /></th>
              <th className="px-3 py-3 text-xs uppercase tracking-wide text-slate-400">Resolved</th>
              <th className="px-3 py-3"><SortButton id="priority" label="Priority" sortBy={sortBy} sortDirection={sortDirection} onSort={onSort} /></th>
              <th className="px-3 py-3 text-xs uppercase tracking-wide text-slate-400">Actions</th>
            </tr>
          </thead>
          <tbody>
            {disputes.map((d) => (
              <tr key={d.id} className="border-t border-white/5 hover:bg-white/[0.03]">
                <td className="px-3 py-3"><input type="checkbox" checked={selectedIds.includes(d.id)} onChange={() => onSelectOne(d.id)} className="h-4 w-4" /></td>
                <td className="px-3 py-3 text-xs text-slate-300">{d.id}</td>
                <td className="px-3 py-3 text-xs text-cyan-200">{d.transactionId}</td>
                <td className="px-3 py-3 text-sm text-slate-200">{d.buyer.name} / {d.seller.name}</td>
                <td className="px-3 py-3 text-sm text-slate-300">{disputeReasonLabel[d.reason]}</td>
                <td className="px-3 py-3"><DisputeStatusBadge status={d.status} /></td>
                <td className="px-3 py-3 text-sm text-slate-300">{formatDateTime(d.createdDate)}</td>
                <td className="px-3 py-3 text-sm text-slate-300">{d.resolvedDate ? formatDateTime(d.resolvedDate) : "-"}</td>
                <td className="px-3 py-3"><PriorityBadge priority={d.priority} /></td>
                <td className="px-3 py-3">
                  <div className="flex items-center gap-1">
                    <Link href={`/admin/disputes/${d.id}`} className="rounded p-1.5 text-slate-200 hover:bg-white/10" title="View"><Eye className="h-4 w-4" /></Link>
                    <button type="button" onClick={() => onAddNote(d)} className="rounded p-1.5 text-cyan-200 hover:bg-cyan-500/10" title="Add note"><FilePenLine className="h-4 w-4" /></button>
                    <button type="button" onClick={() => onChangeStatus(d)} className="rounded p-1.5 text-amber-200 hover:bg-amber-500/10" title="Change status"><MessagesSquare className="h-4 w-4" /></button>
                    <button type="button" onClick={() => onAssign(d)} className="rounded p-1.5 text-violet-200 hover:bg-violet-500/10" title="Assign"><UserRoundPlus className="h-4 w-4" /></button>
                    <button type="button" onClick={() => onResolve(d)} className="rounded p-1.5 text-emerald-200 hover:bg-emerald-500/10" title="Resolve"><CircleCheckBig className="h-4 w-4" /></button>
                    <button type="button" onClick={() => onCloseDispute(d)} className="rounded p-1.5 text-rose-200 hover:bg-rose-500/10" title="Close">Close</button>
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
