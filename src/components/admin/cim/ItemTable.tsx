"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowUp, Copy, Eye, FolderInput, Trash2 } from "lucide-react";
import type { Item, ItemQueryParams } from "./types";
import { ConditionBadge, ItemStatusBadge, ItemTypeBadge } from "./StatusBadges";
import { formatDate } from "./utils";

type Props = {
  items: Item[];
  selectedIds: string[];
  sortBy: ItemQueryParams["sortBy"];
  sortDirection: ItemQueryParams["sortDirection"];
  onSortAction: (column: ItemQueryParams["sortBy"]) => void;
  onSelectAllAction: (checked: boolean) => void;
  onSelectOneAction: (id: string) => void;
  onDuplicateAction: (item: Item) => void;
  onArchiveAction: (item: Item) => void;
  onDeleteAction: (item: Item) => void;
  onMoveCategoryAction: (item: Item) => void;
};

function SortButton({ id, label, sortBy, sortDirection, onSort }: { id: ItemQueryParams["sortBy"]; label: string; sortBy: ItemQueryParams["sortBy"]; sortDirection: ItemQueryParams["sortDirection"]; onSort: (v: ItemQueryParams["sortBy"]) => void }) {
  const active = id === sortBy;
  return (
    <button type="button" onClick={() => onSort(id)} className="inline-flex items-center gap-1 text-xs uppercase tracking-wide text-slate-300 hover:text-white">
      {label}
      {active ? (sortDirection === "asc" ? <ArrowUp className="h-3.5 w-3.5" /> : <ArrowDown className="h-3.5 w-3.5" />) : null}
    </button>
  );
}

export function ItemTable({ items, selectedIds, sortBy, sortDirection, onSortAction, onSelectAllAction, onSelectOneAction, onDuplicateAction, onArchiveAction, onDeleteAction, onMoveCategoryAction }: Props) {
  const allSelected = items.length > 0 && items.every((item) => selectedIds.includes(item.id));

  return (
    <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#0c1426]">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1300px] text-left">
          <thead className="bg-white/[0.03]">
            <tr>
              <th className="px-3 py-3"><input type="checkbox" checked={allSelected} onChange={(e) => onSelectAllAction(e.target.checked)} className="h-4 w-4" /></th>
              <th className="px-3 py-3 text-xs uppercase tracking-wide text-slate-400">Item ID</th>
              <th className="px-3 py-3"><SortButton id="title" label="Title" sortBy={sortBy} sortDirection={sortDirection} onSort={onSortAction} /></th>
              <th className="px-3 py-3 text-xs uppercase tracking-wide text-slate-400">Auction</th>
              <th className="px-3 py-3 text-xs uppercase tracking-wide text-slate-400">Seller</th>
              <th className="px-3 py-3"><SortButton id="category" label="Category" sortBy={sortBy} sortDirection={sortDirection} onSort={onSortAction} /></th>
              <th className="px-3 py-3 text-xs uppercase tracking-wide text-slate-400">Status</th>
              <th className="px-3 py-3 text-xs uppercase tracking-wide text-slate-400">Condition</th>
              <th className="px-3 py-3 text-xs uppercase tracking-wide text-slate-400">Type</th>
              <th className="px-3 py-3"><SortButton id="itemCount" label="Qty" sortBy={sortBy} sortDirection={sortDirection} onSort={onSortAction} /></th>
              <th className="px-3 py-3"><SortButton id="createdAt" label="Created" sortBy={sortBy} sortDirection={sortDirection} onSort={onSortAction} /></th>
              <th className="px-3 py-3 text-xs uppercase tracking-wide text-slate-400">Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id} className="border-t border-white/5 hover:bg-white/[0.03]">
                <td className="px-3 py-3"><input type="checkbox" checked={selectedIds.includes(item.id)} onChange={() => onSelectOneAction(item.id)} className="h-4 w-4" /></td>
                <td className="px-3 py-3 text-xs text-slate-300">{item.id}</td>
                <td className="px-3 py-3 text-sm text-white">
                  <div className="flex items-center gap-2">
                    <Image
                      src={item.images[0]?.url || "https://placehold.co/80x60"}
                      alt={item.title}
                      width={48}
                      height={40}
                      className="h-10 w-12 rounded object-cover"
                      priority={false}
                      loading="lazy"
                    />
                    <span className="max-w-[240px] truncate" title={item.title}>{item.title}</span>
                  </div>
                </td>
                <td className="px-3 py-3 text-sm text-slate-300">{item.auctionTitle}</td>
                <td className="px-3 py-3 text-sm text-slate-300">{item.sellerName}</td>
                <td className="px-3 py-3 text-sm text-slate-300">{item.categoryName}</td>
                <td className="px-3 py-3"><ItemStatusBadge status={item.status} /></td>
                <td className="px-3 py-3"><ConditionBadge condition={item.condition} /></td>
                <td className="px-3 py-3"><ItemTypeBadge itemType={item.itemType} /></td>
                <td className="px-3 py-3 text-sm text-slate-300">{item.inventory.quantityAvailable}</td>
                <td className="px-3 py-3 text-sm text-slate-300">{formatDate(item.createdAt)}</td>
                <td className="px-3 py-3">
                  <div className="flex items-center gap-1">
                    <Link href={`/admin/items/${item.id}`} className="rounded p-1.5 text-slate-200 hover:bg-white/10" title="View"><Eye className="h-4 w-4" /></Link>
                    <Link href={`/admin/items/${item.id}/edit`} className="rounded p-1.5 text-slate-200 hover:bg-white/10" title="Edit">Edit</Link>
                    <button onClick={() => onDuplicateAction(item)} className="rounded p-1.5 text-violet-200 hover:bg-violet-500/10" title="Duplicate"><Copy className="h-4 w-4" /></button>
                    <button onClick={() => onArchiveAction(item)} className="rounded p-1.5 text-amber-200 hover:bg-amber-500/10" title="Archive">Arc</button>
                    <button onClick={() => onMoveCategoryAction(item)} className="rounded p-1.5 text-cyan-200 hover:bg-cyan-500/10" title="Move"><FolderInput className="h-4 w-4" /></button>
                    <button onClick={() => onDeleteAction(item)} className="rounded p-1.5 text-rose-200 hover:bg-rose-500/10" title="Delete"><Trash2 className="h-4 w-4" /></button>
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
