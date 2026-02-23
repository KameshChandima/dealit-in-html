import { ContentTable } from "@/components/admin/content/ContentTable";
import { formatDateTime } from "./utils";
import { StatusBadge } from "./StatusBadge";
import type { ActivityLog } from "./types";

export function ActivityTable({ rows, onView }: { rows: ActivityLog[]; onView: (row: ActivityLog) => void }) {
  return (
    <ContentTable
      rows={rows}
      columns={[
        { key: "timestamp", title: "Timestamp", render: (row) => <span className="text-slate-300">{formatDateTime(row.timestamp)}</span> },
        { key: "user", title: "User/Admin", render: (row) => <span className="text-slate-200">{row.user}</span> },
        { key: "action", title: "Action", render: (row) => <StatusBadge status={row.action} /> },
        { key: "resource", title: "Resource", render: (row) => <span className="text-slate-300">{row.resource}</span> },
        { key: "resourceId", title: "Resource ID", render: (row) => <span className="text-slate-300">{row.resourceId}</span> },
        { key: "details", title: "Details", render: (row) => <span className="text-slate-300">{row.details}</span> },
        { key: "ip", title: "IP", render: (row) => <span className="text-slate-300">{row.ipAddress}</span> },
        { key: "actions", title: "Actions", render: (row) => <button className="rounded-md border border-white/20 px-2 py-1 text-xs hover:bg-white/10" onClick={() => onView(row)}>Details</button> },
      ]}
    />
  );
}
