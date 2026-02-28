import type { SystemHealth } from "./types";
import { StatusBadge } from "./StatusBadge";
import { formatDateTime } from "./utils";

export function SystemHealthCard({ row, onRefreshAction }: { row: SystemHealth; onRefreshAction?: () => void }) {
  return (
    <article className="rounded-xl border border-white/10 bg-[#0f1729] p-3">
      <div className="mb-2 flex items-center justify-between gap-2">
        <p className="font-medium text-white">{row.component}</p>
        <StatusBadge status={row.status} />
      </div>
      <p className="text-xs text-slate-300">Response: {row.responseTime} ms</p>
      <p className="text-xs text-slate-400">Last check: {formatDateTime(row.lastCheck)}</p>
      <p className="mt-1 text-xs text-slate-300">{row.details}</p>
      {onRefreshAction && (
        <button type="button" onClick={onRefreshAction} className="mt-2 rounded-md border border-white/15 px-2 py-1 text-xs hover:bg-white/10">
          Refresh/Test
        </button>
      )}
    </article>
  );
}
