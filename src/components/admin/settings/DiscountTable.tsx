"use client";

import Link from "next/link";
import type { DiscountCode } from "./types";
import { StatusBadge } from "./StatusBadge";
import { formatDate, formatPercent } from "./utils";

type Props = {
  rows: DiscountCode[];
  selectedIds: string[];
  onToggleSelectAction: (id: string) => void;
  onToggleAllAction: (checked: boolean) => void;
  onCloneAction: (id: string) => void;
  onPauseResumeAction: (discount: DiscountCode) => void;
  onDeleteAction: (id: string) => void;
};

export function DiscountTable({ rows, selectedIds, onToggleSelectAction, onToggleAllAction, onCloneAction, onPauseResumeAction, onDeleteAction }: Props) {
  const allChecked = rows.length > 0 && rows.every((row) => selectedIds.includes(row.id));

  return (
    <div className="overflow-x-auto rounded-xl border border-white/10">
      <table className="min-w-full text-sm">
        <thead className="bg-white/10 text-xs uppercase tracking-wide text-slate-300">
          <tr>
            <th className="px-3 py-2 text-left">
              <input type="checkbox" checked={allChecked} onChange={(event) => onToggleAllAction(event.target.checked)} />
            </th>
            <th className="px-3 py-2 text-left">Code</th>
            <th className="px-3 py-2 text-left">Type</th>
            <th className="px-3 py-2 text-left">Value</th>
            <th className="px-3 py-2 text-left">Usage</th>
            <th className="px-3 py-2 text-left">Valid From</th>
            <th className="px-3 py-2 text-left">Valid To</th>
            <th className="px-3 py-2 text-left">Status</th>
            <th className="px-3 py-2 text-left">Actions</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={row.id} className={index % 2 ? "bg-white/5" : ""}>
              <td className="px-3 py-2">
                <input type="checkbox" checked={selectedIds.includes(row.id)} onChange={() => onToggleSelectAction(row.id)} />
              </td>
              <td className="px-3 py-2 font-medium text-white">{row.code}</td>
              <td className="px-3 py-2 capitalize text-slate-200">{row.type.replace("_", " ")}</td>
              <td className="px-3 py-2 text-slate-200">{row.type === "percentage" ? formatPercent(row.value) : `$${row.value.toFixed(2)}`}</td>
              <td className="px-3 py-2 text-slate-200">{row.usedCount} / {row.usageLimit ?? "∞"}</td>
              <td className="px-3 py-2 text-slate-300">{formatDate(row.validFrom)}</td>
              <td className="px-3 py-2 text-slate-300">{row.validTo ? formatDate(row.validTo) : "No expiry"}</td>
              <td className="px-3 py-2"><StatusBadge status={row.status} /></td>
              <td className="px-3 py-2">
                <div className="flex flex-wrap gap-2">
                  <Link href={`/admin/settings/discounts/${row.id}`} className="rounded-md border border-white/20 px-2 py-1 text-xs hover:bg-white/10">View</Link>
                  <Link href={`/admin/settings/discounts/${row.id}/edit`} className="rounded-md border border-white/20 px-2 py-1 text-xs hover:bg-white/10">Edit</Link>
                  <button type="button" onClick={() => onCloneAction(row.id)} className="rounded-md border border-cyan-500/40 px-2 py-1 text-xs text-cyan-200 hover:bg-cyan-500/15">Clone</button>
                  <button type="button" onClick={() => onPauseResumeAction(row)} className="rounded-md border border-amber-500/40 px-2 py-1 text-xs text-amber-200 hover:bg-amber-500/15">{row.status === "active" ? "Pause" : "Resume"}</button>
                  <button type="button" onClick={() => onDeleteAction(row.id)} className="rounded-md border border-rose-500/40 px-2 py-1 text-xs text-rose-200 hover:bg-rose-500/15">Delete</button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
