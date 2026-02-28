"use client";

import Image from "next/image";
import { GripVertical, StarOff } from "lucide-react";
import type { FeaturedItem } from "./types";
import { TierBadge } from "./StatusBadges";
import { formatCurrencyLkr, formatDate } from "./utils";

type Props = {
  items: FeaturedItem[];
  onDragStartAction: (id: string) => void;
  onDropOnAction: (id: string) => void;
  onDemoteAction: (item: FeaturedItem) => void;
};

export function FeaturedItemsTable({ items, onDragStartAction, onDropOnAction, onDemoteAction }: Props) {
  return (
    <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#0c1426]">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1000px] text-left">
          <thead className="bg-white/[0.03]">
            <tr>
              <th className="px-3 py-3 text-xs uppercase tracking-wide text-slate-400">Priority</th>
              <th className="px-3 py-3 text-xs uppercase tracking-wide text-slate-400">Item</th>
              <th className="px-3 py-3 text-xs uppercase tracking-wide text-slate-400">Category</th>
              <th className="px-3 py-3 text-xs uppercase tracking-wide text-slate-400">Featured Since</th>
              <th className="px-3 py-3 text-xs uppercase tracking-wide text-slate-400">Promotion</th>
              <th className="px-3 py-3 text-xs uppercase tracking-wide text-slate-400">Tier</th>
              <th className="px-3 py-3 text-xs uppercase tracking-wide text-slate-400">Status</th>
              <th className="px-3 py-3 text-xs uppercase tracking-wide text-slate-400">Cost</th>
              <th className="px-3 py-3 text-xs uppercase tracking-wide text-slate-400">Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id} draggable onDragStart={() => onDragStartAction(item.id)} onDragOver={(e) => e.preventDefault()} onDrop={() => onDropOnAction(item.id)} className="border-t border-white/5 hover:bg-white/[0.03]">
                <td className="px-3 py-3 text-sm text-slate-300"><div className="flex items-center gap-2"><GripVertical className="h-4 w-4 text-slate-500" />{item.priority}</div></td>
                <td className="px-3 py-3 text-sm text-white"><div className="flex items-center gap-2"><Image src={item.image} alt={item.title} width={48} height={40} className="h-10 w-12 rounded object-cover" priority={false} loading="lazy" /><div><p>{item.title}</p><p className="text-xs text-slate-400">{item.itemId}</p></div></div></td>
                <td className="px-3 py-3 text-sm text-slate-300">{item.categoryName}</td>
                <td className="px-3 py-3 text-sm text-slate-300">{formatDate(item.featuredSince)}</td>
                <td className="px-3 py-3 text-sm text-slate-300">{item.promotionType.replace("_", " ")}</td>
                <td className="px-3 py-3"><TierBadge tier={item.tier} /></td>
                <td className="px-3 py-3 text-sm text-slate-300">{item.status}</td>
                <td className="px-3 py-3 text-sm text-slate-300">{formatCurrencyLkr(item.promotionCost)}</td>
                <td className="px-3 py-3"><button onClick={() => onDemoteAction(item)} className="inline-flex items-center gap-1 rounded border border-rose-500/30 bg-rose-500/10 px-2 py-1 text-xs text-rose-200"><StarOff className="h-3.5 w-3.5" /> Remove</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
