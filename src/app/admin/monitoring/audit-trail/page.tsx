"use client";

import { useState } from "react";
import useSWR from "swr";
import { fetchAuditLogs, fetchAuditSupportData } from "@/components/admin/reports/api";
import { MonitoringSubnav } from "@/components/admin/reports/MonitoringSubnav";
import { ReportPageHeader } from "@/components/admin/reports/ReportPageHeader";
import { DateRangeSelector } from "@/components/admin/reports/DateRangeSelector";
import { ExportDropdown } from "@/components/admin/reports/ExportDropdown";
import { Modal } from "@/components/admin/settings/Modal";
import { Input, Select } from "@/components/admin/settings/SettingsForm";
import { StatusBadge } from "@/components/admin/reports/StatusBadge";
import { buildRangePreset, formatDateTime } from "@/components/admin/reports/utils";
import { exportAsCsv, exportAsPdf } from "@/components/admin/reports/exportUtils";
import type { AuditLog } from "@/components/admin/reports/types";

function getDefaultRange() {
  return { preset: "Last 30 Days", ...buildRangePreset("Last 30 Days") };
}

export default function AuditTrailPage() {
  const [filters, setFilters] = useState({ search: "", status: "All", userType: "All", category: "All", page: 1 });
  const [range, setRange] = useState(getDefaultRange);
  const [selected, setSelected] = useState<AuditLog | null>(null);

  const query = { ...filters, from: range.from, to: range.to };

  const { data } = useSWR(["audit-logs", query], () =>
    fetchAuditLogs(query, {
      page: query.page,
      limit: 30,
      sortBy: "timestamp",
      sortDirection: "desc",
    }),
  );

  const { data: support } = useSWR("audit-support", fetchAuditSupportData);

  if (!data || !support) {
    return <div className="rounded-xl border border-white/10 bg-[#0f1729] p-5 text-slate-300">Loading audit trail...</div>;
  }

  return (
    <div>
      <ReportPageHeader
        title="Audit Trail"
        subtitle="Compliance-grade tracking of sensitive actions, value changes, and admin access history."
        actions={<ExportDropdown options={[{ label: "CSV", onClick: () => exportAsCsv("audit-trail.csv", data.rows as unknown as Array<Record<string, unknown>>) }, { label: "PDF", onClick: () => exportAsPdf("Audit Trail", data.rows.map((row) => `${row.admin} ${row.action} ${row.resource}`)) }]} />}
      />
      <MonitoringSubnav />

      <section className="mb-4 rounded-xl border border-white/10 bg-[#0f1729] p-4">
        <div className="grid gap-3 md:grid-cols-4">
          <label className="text-xs text-slate-300">Search
            <Input value={filters.search} onChange={(event) => setFilters((prev) => ({ ...prev, search: event.target.value, page: 1 }))} placeholder="admin, action, resource" />
          </label>
          <label className="text-xs text-slate-300">Status
            <Select value={filters.status} onChange={(event) => setFilters((prev) => ({ ...prev, status: event.target.value, page: 1 }))}><option>All</option><option>Approved</option><option>Pending</option><option>Denied</option></Select>
          </label>
          <label className="text-xs text-slate-300">Admin User
            <Input value={filters.userType === "All" ? "" : filters.userType} onChange={(event) => setFilters((prev) => ({ ...prev, userType: event.target.value || "All", page: 1 }))} placeholder="admin@dealit.io" />
          </label>
          <label className="text-xs text-slate-300">Action Include/Exclude
            <Input value={filters.category === "All" ? "" : filters.category} onChange={(event) => setFilters((prev) => ({ ...prev, category: event.target.value || "All", page: 1 }))} placeholder="Permission Update" />
          </label>
        </div>
        <div className="mt-3"><DateRangeSelector value={range} onChangeAction={(next) => { setRange(next); setFilters((prev) => ({ ...prev, page: 1 })); }} /></div>
      </section>

      <section className="mb-4 rounded-xl border border-white/10 bg-[#0f1729] p-4">
        <p className="mb-2 text-sm font-semibold text-white">Compliance Audit Log</p>
        <div className="overflow-x-auto rounded-xl border border-white/10">
          <table className="min-w-full text-sm">
            <thead className="bg-white/10 text-xs uppercase tracking-wide text-slate-300"><tr><th className="px-3 py-2 text-left">Timestamp</th><th className="px-3 py-2 text-left">Admin User</th><th className="px-3 py-2 text-left">Action</th><th className="px-3 py-2 text-left">Resource</th><th className="px-3 py-2 text-left">Before Value</th><th className="px-3 py-2 text-left">After Value</th><th className="px-3 py-2 text-left">Reason</th><th className="px-3 py-2 text-left">Status</th><th className="px-3 py-2 text-left">IP Address</th><th className="px-3 py-2 text-left">Browser Info</th></tr></thead>
            <tbody>
              {data.rows.map((row, index) => (
                <tr key={row.id} className={index % 2 ? "bg-white/5" : ""} onClick={() => setSelected(row)}>
                  <td className="px-3 py-2 text-slate-300">{formatDateTime(row.timestamp)}</td>
                  <td className="px-3 py-2 text-slate-200">{row.admin}</td>
                  <td className="px-3 py-2 text-slate-300">{row.action}</td>
                  <td className="px-3 py-2 text-slate-300">{row.resource}</td>
                  <td className="max-w-40 truncate px-3 py-2 text-slate-300">{row.beforeValue}</td>
                  <td className="max-w-40 truncate px-3 py-2 text-slate-300">{row.afterValue}</td>
                  <td className="px-3 py-2 text-slate-300">{row.reason ?? "-"}</td>
                  <td className="px-3 py-2"><StatusBadge status={row.status} /></td>
                  <td className="px-3 py-2 text-slate-300">{row.ipAddress}</td>
                  <td className="px-3 py-2 text-slate-300">{row.browserInfo}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-3 flex items-center justify-between text-xs text-slate-300"><span>Page {data.page}/{data.totalPages}</span><div className="flex gap-2"><button className="rounded-md border border-white/15 px-3 py-1 hover:bg-white/10 disabled:opacity-40" disabled={data.page <= 1} onClick={() => setFilters((prev) => ({ ...prev, page: prev.page - 1 }))}>Previous</button><button className="rounded-md border border-white/15 px-3 py-1 hover:bg-white/10 disabled:opacity-40" disabled={data.page >= data.totalPages} onClick={() => setFilters((prev) => ({ ...prev, page: prev.page + 1 }))}>Next</button></div></div>
      </section>

      <section className="mb-4 grid gap-4 lg:grid-cols-2">
        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-4">
          <p className="mb-2 text-sm font-semibold text-white">User Access History</p>
          <div className="overflow-x-auto rounded-lg border border-white/10">
            <table className="min-w-full text-xs">
              <thead className="bg-white/10 text-slate-300"><tr><th className="px-2 py-2 text-left">Admin</th><th className="px-2 py-2 text-left">Login</th><th className="px-2 py-2 text-left">Logout</th><th className="px-2 py-2 text-left">Success</th><th className="px-2 py-2 text-left">IP</th><th className="px-2 py-2 text-left">Duration</th></tr></thead>
              <tbody>{support.userAccessHistory.slice(0, 20).map((row, index) => <tr key={`${row.admin}-${row.loginAt}-${index}`} className={index % 2 ? "bg-white/5" : ""}><td className="px-2 py-2 text-slate-200">{row.admin}</td><td className="px-2 py-2 text-slate-300">{formatDateTime(row.loginAt)}</td><td className="px-2 py-2 text-slate-300">{formatDateTime(row.logoutAt)}</td><td className="px-2 py-2 text-slate-300">{row.success ? "Yes" : "No"}</td><td className="px-2 py-2 text-slate-300">{row.ip}</td><td className="px-2 py-2 text-slate-300">{row.sessionDuration}</td></tr>)}</tbody>
            </table>
          </div>
        </article>

        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-4">
          <p className="mb-2 text-sm font-semibold text-white">Data Export Requests</p>
          <div className="overflow-x-auto rounded-lg border border-white/10">
            <table className="min-w-full text-xs">
              <thead className="bg-white/10 text-slate-300"><tr><th className="px-2 py-2 text-left">Requester</th><th className="px-2 py-2 text-left">Data Type</th><th className="px-2 py-2 text-left">Date Requested</th><th className="px-2 py-2 text-left">Date Exported</th><th className="px-2 py-2 text-left">Recipient</th><th className="px-2 py-2 text-left">Status</th></tr></thead>
              <tbody>{support.exportRequests.map((row, index) => <tr key={`${row.requester}-${row.dateRequested}-${index}`} className={index % 2 ? "bg-white/5" : ""}><td className="px-2 py-2 text-slate-200">{row.requester}</td><td className="px-2 py-2 text-slate-300">{row.dataType}</td><td className="px-2 py-2 text-slate-300">{formatDateTime(row.dateRequested)}</td><td className="px-2 py-2 text-slate-300">{row.dateExported === "-" ? "-" : formatDateTime(row.dateExported)}</td><td className="px-2 py-2 text-slate-300">{row.recipient}</td><td className="px-2 py-2"><StatusBadge status={row.status} /></td></tr>)}</tbody>
            </table>
          </div>
        </article>
      </section>

      <section className="rounded-xl border border-white/10 bg-[#0f1729] p-4">
        <p className="mb-2 text-sm font-semibold text-white">Compliance Alerts</p>
        <div className="overflow-x-auto rounded-lg border border-white/10">
          <table className="min-w-full text-xs">
            <thead className="bg-white/10 text-slate-300"><tr><th className="px-2 py-2 text-left">Alert Date</th><th className="px-2 py-2 text-left">Alert Type</th><th className="px-2 py-2 text-left">Admin</th><th className="px-2 py-2 text-left">Details</th><th className="px-2 py-2 text-left">Action Taken</th></tr></thead>
            <tbody>{support.complianceAlerts.map((row, index) => <tr key={`${row.alertType}-${row.alertDate}-${index}`} className={index % 2 ? "bg-white/5" : ""}><td className="px-2 py-2 text-slate-300">{formatDateTime(row.alertDate)}</td><td className="px-2 py-2 text-slate-200">{row.alertType}</td><td className="px-2 py-2 text-slate-300">{row.admin}</td><td className="px-2 py-2 text-slate-300">{row.details}</td><td className="px-2 py-2 text-slate-300">{row.actionTaken}</td></tr>)}</tbody>
          </table>
        </div>
      </section>

      <Modal open={Boolean(selected)} title="Change Tracking" onCloseAction={() => setSelected(null)}>
        {selected ? (
          <div className="space-y-2 text-sm text-slate-300">
            <p><span className="text-slate-400">Admin:</span> {selected.admin}</p>
            <p><span className="text-slate-400">Action:</span> {selected.action}</p>
            <p><span className="text-slate-400">Resource:</span> {selected.resource}</p>
            <p><span className="text-slate-400">Timestamp:</span> {formatDateTime(selected.timestamp)}</p>
            <p><span className="text-slate-400">Reason:</span> {selected.reason ?? "N/A"}</p>
            <div className="grid gap-2 md:grid-cols-2">
              <div className="rounded-lg border border-white/10 bg-white/5 p-2"><p className="mb-1 text-xs text-slate-400">Before</p><pre className="overflow-x-auto text-xs text-rose-200">{selected.beforeValue}</pre></div>
              <div className="rounded-lg border border-white/10 bg-white/5 p-2"><p className="mb-1 text-xs text-slate-400">After</p><pre className="overflow-x-auto text-xs text-emerald-200">{selected.afterValue}</pre></div>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
