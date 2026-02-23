import Link from "next/link";
import type { Report } from "./types";
import { PriorityBadge } from "./PriorityBadge";
import { StatusBadge } from "./StatusBadge";
import { formatDateTime } from "./utils";

export function ReportTable({ rows, selectedIds, onToggle, onToggleAll }: { rows: Report[]; selectedIds: string[]; onToggle: (id: string) => void; onToggleAll: (checked: boolean) => void }) {
  const allChecked = rows.length > 0 && rows.every((r) => selectedIds.includes(r.id));
  return (
    <div className="overflow-x-auto rounded-xl border border-white/10">
      <table className="min-w-full text-sm">
        <thead className="bg-white/10 text-xs uppercase tracking-wide text-slate-300">
          <tr>
            <th className="px-3 py-2 text-left"><input type="checkbox" checked={allChecked} onChange={(e) => onToggleAll(e.target.checked)} /></th>
            <th className="px-3 py-2 text-left">Report ID</th><th className="px-3 py-2 text-left">Type</th><th className="px-3 py-2 text-left">Summary</th><th className="px-3 py-2 text-left">Reason</th><th className="px-3 py-2 text-left">Reporter</th><th className="px-3 py-2 text-left">Date</th><th className="px-3 py-2 text-left">Status</th><th className="px-3 py-2 text-left">Priority</th><th className="px-3 py-2 text-left">Actions</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={row.id} className={i % 2 ? "bg-white/5" : ""}>
              <td className="px-3 py-2"><input type="checkbox" checked={selectedIds.includes(row.id)} onChange={() => onToggle(row.id)} /></td>
              <td className="px-3 py-2 text-slate-200">{row.id}</td>
              <td className="px-3 py-2 text-slate-300">{row.contentType}</td>
              <td className="px-3 py-2 text-slate-300">{row.contentSummary}</td>
              <td className="px-3 py-2 text-slate-300">{row.reason}</td>
              <td className="px-3 py-2 text-slate-300">{row.reporter}</td>
              <td className="px-3 py-2 text-slate-300">{formatDateTime(row.reportDate)}</td>
              <td className="px-3 py-2"><StatusBadge status={row.status} /></td>
              <td className="px-3 py-2"><PriorityBadge priority={row.priority} /></td>
              <td className="px-3 py-2"><Link className="rounded-md border border-white/20 px-2 py-1 text-xs hover:bg-white/10" href={`/admin/moderation/reported-content/${row.id}`}>View</Link></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
