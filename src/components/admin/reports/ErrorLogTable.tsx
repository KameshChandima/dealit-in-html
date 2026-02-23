import { ContentTable } from "@/components/admin/content/ContentTable";
import type { ErrorLog } from "./types";
import { SeverityBadge } from "./SeverityBadge";
import { StatusBadge } from "./StatusBadge";
import { formatDateTime } from "./utils";

export function ErrorLogTable({ rows, onView }: { rows: ErrorLog[]; onView: (row: ErrorLog) => void }) {
  return (
    <ContentTable
      rows={rows}
      columns={[
        { key: "timestamp", title: "Timestamp", render: (row) => <span className="text-slate-300">{formatDateTime(row.timestamp)}</span> },
        { key: "severity", title: "Severity", render: (row) => <SeverityBadge severity={row.severity} /> },
        { key: "type", title: "Type", render: (row) => <span className="text-slate-200">{row.type}</span> },
        { key: "message", title: "Message", render: (row) => <span className="text-slate-300">{row.message}</span> },
        { key: "component", title: "Component/Endpoint", render: (row) => <span className="text-slate-300">{row.component} • {row.endpoint}</span> },
        { key: "count", title: "Count", render: (row) => <span className="text-slate-300">{row.count}</span> },
        { key: "lastOccurrence", title: "Last Occurrence", render: (row) => <span className="text-slate-300">{formatDateTime(row.lastOccurrence)}</span> },
        { key: "status", title: "Resolution", render: (row) => <StatusBadge status={row.status} /> },
        { key: "actions", title: "Actions", render: (row) => <button className="rounded-md border border-white/20 px-2 py-1 text-xs hover:bg-white/10" onClick={() => onView(row)}>Details</button> },
      ]}
    />
  );
}
