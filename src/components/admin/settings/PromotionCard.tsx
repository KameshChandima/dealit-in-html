"use client";

import type { PromotionPackage } from "./types";
import { StatusBadge } from "./StatusBadge";
import { formatCurrency } from "./utils";

type Props = {
  item: PromotionPackage;
  onEditAction: (item: PromotionPackage) => void;
  onDeleteAction: (id: string) => void;
  onPreviewAction: (item: PromotionPackage) => void;
};

export function PromotionCard({ item, onEditAction, onDeleteAction, onPreviewAction }: Props) {
  return (
    <article className="rounded-xl border border-white/10 bg-[#0f1729] p-4">
      <div className="mb-2 flex items-center justify-between gap-2">
        <h3 className="text-base font-semibold text-white">{item.name}</h3>
        <StatusBadge status={item.status} />
      </div>
      <p className="text-sm text-cyan-200">{formatCurrency(item.price)} / {item.duration}</p>
      <p className="mt-1 text-xs text-slate-400">Active Listings: {item.activeListingsUsing}</p>
      <ul className="mt-3 space-y-1 text-xs text-slate-300">
        {item.features.map((feature) => (
          <li key={feature}>• {feature}</li>
        ))}
      </ul>
      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" onClick={() => onEditAction(item)} className="rounded-md border border-white/20 px-2 py-1 text-xs hover:bg-white/10">Edit</button>
        <button type="button" onClick={() => onPreviewAction(item)} className="rounded-md border border-cyan-500/40 px-2 py-1 text-xs text-cyan-200 hover:bg-cyan-500/15">Preview</button>
        <button type="button" onClick={() => onDeleteAction(item.id)} className="rounded-md border border-rose-500/40 px-2 py-1 text-xs text-rose-200 hover:bg-rose-500/15">Delete</button>
      </div>
    </article>
  );
}
