"use client";

import { RefreshCw } from "lucide-react";

export function RefreshControl({
  loading,
  autoRefresh,
  onRefreshAction,
  onToggleAutoRefreshAction,
}: {
  loading: boolean;
  autoRefresh: boolean;
  onRefreshAction: () => void;
  onToggleAutoRefreshAction: (value: boolean) => void;
}) {
  return (
    <div className="flex items-center gap-2">
      <button type="button" onClick={onRefreshAction} className="inline-flex items-center gap-2 rounded-lg border border-white/15 px-3 py-2 text-sm hover:bg-white/10">
        <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} /> Refresh
      </button>
      <label className="flex items-center gap-2 text-xs text-slate-300">
        <input type="checkbox" checked={autoRefresh} onChange={(event) => onToggleAutoRefreshAction(event.target.checked)} />
        Auto-refresh
      </label>
    </div>
  );
}
