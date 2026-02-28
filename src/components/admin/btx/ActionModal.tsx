"use client";

import { X } from "lucide-react";

type ActionModalProps = {
  open: boolean;
  title: string;
  description: string;
  children?: React.ReactNode;
  confirmLabel: string;
  confirmClassName?: string;
  loading?: boolean;
  onCloseAction: () => void;
  onConfirmAction: () => void;
};

export function ActionModal({
  open,
  title,
  description,
  children,
  confirmLabel,
  confirmClassName = "bg-rose-500 hover:bg-rose-400",
  loading,
  onCloseAction,
  onConfirmAction,
}: ActionModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/65 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#0f1729] p-5 text-slate-200">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="text-base font-semibold text-white">{title}</h3>
            <p className="mt-1 text-sm text-slate-400">{description}</p>
          </div>
          <button type="button" onClick={onCloseAction} className="rounded p-1 hover:bg-white/10">
            <X className="h-4 w-4" />
          </button>
        </div>

        {children ? <div className="mt-4">{children}</div> : null}

        <div className="mt-5 flex justify-end gap-2">
          <button type="button" onClick={onCloseAction} className="rounded-lg border border-white/15 px-3 py-2 text-sm hover:bg-white/10">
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
