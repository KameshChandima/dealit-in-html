"use client";

import { X } from "lucide-react";

type AuctionActionDialogProps = {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  confirmClassName?: string;
  loading?: boolean;
  extendDate?: string;
  onExtendDateChangeAction?: (value: string) => void;
  featureDays?: number;
  onFeatureDaysChangeAction?: (value: number) => void;
  onCloseAction: () => void;
  onConfirmAction: () => void;
};

export function AuctionActionDialog({
  open,
  title,
  description,
  confirmLabel,
  confirmClassName = "bg-rose-500 hover:bg-rose-400",
  loading,
  extendDate,
  onExtendDateChangeAction,
  featureDays,
  onFeatureDaysChangeAction,
  onCloseAction,
  onConfirmAction,
}: AuctionActionDialogProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/65 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#0f1729] p-5 text-slate-200 shadow-2xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold text-white">{title}</h3>
            <p className="mt-1 text-sm text-slate-400">{description}</p>
          </div>
          <button type="button" onClick={onCloseAction} className="rounded-md p-1 text-slate-400 hover:bg-white/10">
            <X className="h-4 w-4" />
          </button>
        </div>

        {onExtendDateChangeAction ? (
          <label className="mt-4 block text-sm text-slate-300">
            New End Date
            <input
              type="datetime-local"
              value={extendDate ?? ""}
              onChange={(event) => onExtendDateChangeAction(event.target.value)}
              className="mt-1 w-full rounded-lg border border-white/20 bg-white/5 px-3 py-2 text-sm text-white outline-none"
            />
          </label>
        ) : null}

        {onFeatureDaysChangeAction ? (
          <label className="mt-4 block text-sm text-slate-300">
            Promote for (days)
            <input
              type="number"
              value={featureDays ?? 7}
              min={1}
              max={90}
              onChange={(event) => onFeatureDaysChangeAction(Number(event.target.value))}
              className="mt-1 w-full rounded-lg border border-white/20 bg-white/5 px-3 py-2 text-sm text-white outline-none"
            />
          </label>
        ) : null}

        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={onCloseAction}
            className="rounded-lg border border-white/15 px-3 py-2 text-sm text-slate-200 hover:bg-white/10"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirmAction}
            disabled={loading}
            className={`rounded-lg px-3 py-2 text-sm font-semibold text-slate-950 disabled:opacity-60 ${confirmClassName}`}
          >
            {loading ? "Please wait..." : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
