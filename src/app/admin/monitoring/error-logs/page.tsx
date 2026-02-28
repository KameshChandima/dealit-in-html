"use client";

import { useMemo, useState } from "react";
import useSWR from "swr";
import { Bar, BarChart, CartesianGrid, Cell, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { fetchErrorAnalytics, fetchErrorLogs, updateErrorLog } from "@/components/admin/reports/api";
import { ErrorLogTable } from "@/components/admin/reports/ErrorLogTable";
import { MonitoringSubnav } from "@/components/admin/reports/MonitoringSubnav";
import { ReportPageHeader } from "@/components/admin/reports/ReportPageHeader";
import { ExportDropdown } from "@/components/admin/reports/ExportDropdown";
import { ReportToast } from "@/components/admin/reports/ReportToast";
import { useReportToasts } from "@/components/admin/reports/useReportToasts";
import { Modal } from "@/components/admin/settings/Modal";
import { Input, Select, TextArea } from "@/components/admin/settings/SettingsForm";
import { axisStyle, chartPalette, CustomTooltip } from "@/components/admin/reports/chartConfig";
import { exportAsCsv, exportAsExcel, exportAsPdf } from "@/components/admin/reports/exportUtils";
import { formatDateTime } from "@/components/admin/reports/utils";
import type { ErrorLog } from "@/components/admin/reports/types";

export default function ErrorLogsPage() {
  const { toasts, addToast, dismiss } = useReportToasts();
  const [filters, setFilters] = useState({ search: "", status: "All", severity: "All", category: "All", component: "All", userType: "", from: "", to: "", page: 1 });
  const [selected, setSelected] = useState<ErrorLog | null>(null);
  const [note, setNote] = useState("");

  const { data, mutate } = useSWR(["error-logs", filters], () =>
    fetchErrorLogs(filters, {
      page: filters.page,
      limit: 25,
      sortBy: "timestamp",
      sortDirection: "desc",
    }),
  );

  const { data: analytics } = useSWR("error-analytics", fetchErrorAnalytics);

  const grouped = useMemo(() => {
    const map = new Map<string, number>();
    (data?.rows ?? []).forEach((row) => map.set(`${row.type}:${row.component}`, (map.get(`${row.type}:${row.component}`) ?? 0) + row.count));
    return Array.from(map.entries()).map(([key, value]) => ({ key, value }));
  }, [data?.rows]);

  if (!data || !analytics) {
    return <div className="rounded-xl border border-white/10 bg-[#0f1729] p-5 text-slate-300">Loading error logs...</div>;
  }

  return (
    <div>
      <ReportPageHeader
        title="Error Logs"
        subtitle="Aggregate and triage errors with severity filtering, analytics, grouping, and resolution actions."
        actions={
          <ExportDropdown
            options={[
              { label: "CSV", onClick: () => exportAsCsv("error-logs.csv", data.rows as unknown as Array<Record<string, unknown>>) },
              { label: "Excel", onClick: () => exportAsExcel("error-logs.xls", data.rows as unknown as Array<Record<string, unknown>>) },
              { label: "PDF", onClick: () => exportAsPdf("Error Logs", data.rows.map((row) => `${row.type} ${row.severity} ${row.message}`)) },
            ]}
          />
        }
      />
      <MonitoringSubnav />

      <section className="mb-4 rounded-xl border border-white/10 bg-[#0f1729] p-4">
        <div className="grid gap-3 md:grid-cols-4 xl:grid-cols-8">
          <label className="text-xs text-slate-300 xl:col-span-2">Search
            <Input value={filters.search} onChange={(event) => setFilters((prev) => ({ ...prev, search: event.target.value, page: 1 }))} placeholder="message, endpoint, type" />
          </label>
          <label className="text-xs text-slate-300">Severity
            <Select value={filters.severity} onChange={(event) => setFilters((prev) => ({ ...prev, severity: event.target.value, page: 1 }))}><option>All</option><option>Critical</option><option>High</option><option>Medium</option><option>Low</option></Select>
          </label>
          <label className="text-xs text-slate-300">Error Type
            <Input value={filters.category === "All" ? "" : filters.category} onChange={(event) => setFilters((prev) => ({ ...prev, category: event.target.value || "All", page: 1 }))} placeholder="TimeoutError" />
          </label>
          <label className="text-xs text-slate-300">Component
            <Input value={filters.component === "All" ? "" : filters.component} onChange={(event) => setFilters((prev) => ({ ...prev, component: event.target.value || "All", page: 1 }))} placeholder="API / /api/payments" />
          </label>
          <label className="text-xs text-slate-300">User
            <Input value={filters.userType} onChange={(event) => setFilters((prev) => ({ ...prev, userType: event.target.value, page: 1 }))} placeholder="optional" />
          </label>
          <label className="text-xs text-slate-300">From
            <Input type="date" value={filters.from} onChange={(event) => setFilters((prev) => ({ ...prev, from: event.target.value, page: 1 }))} />
          </label>
          <label className="text-xs text-slate-300">To
            <Input type="date" value={filters.to} onChange={(event) => setFilters((prev) => ({ ...prev, to: event.target.value, page: 1 }))} />
          </label>
        </div>
      </section>

      <section className="mb-4 rounded-xl border border-white/10 bg-[#0f1729] p-4">
        <ErrorLogTable rows={data.rows} onView={(row) => { setSelected(row); setNote(row.note ?? ""); }} />
        <div className="mt-3 flex items-center justify-between text-xs text-slate-300">
          <span>Page {data.page}/{data.totalPages}</span>
          <div className="flex gap-2">
            <button type="button" className="rounded-md border border-white/15 px-3 py-1 hover:bg-white/10 disabled:opacity-40" disabled={data.page <= 1} onClick={() => setFilters((prev) => ({ ...prev, page: prev.page - 1 }))}>Previous</button>
            <button type="button" className="rounded-md border border-white/15 px-3 py-1 hover:bg-white/10 disabled:opacity-40" disabled={data.page >= data.totalPages} onClick={() => setFilters((prev) => ({ ...prev, page: prev.page + 1 }))}>Next</button>
          </div>
        </div>
      </section>

      <section className="mb-4 grid gap-4 lg:grid-cols-2">
        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-4">
          <p className="mb-2 text-sm font-semibold text-white">Most Common Errors</p>
          <div className="h-56"><ResponsiveContainer width="100%" height="100%"><BarChart data={analytics.commonErrors}><CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" /><XAxis dataKey="label" style={axisStyle} /><YAxis style={axisStyle} /><Tooltip content={<CustomTooltip />} /><Bar dataKey="value" fill={chartPalette[0]} /></BarChart></ResponsiveContainer></div>
        </article>
        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-4">
          <p className="mb-2 text-sm font-semibold text-white">Errors Over Time</p>
          <div className="h-56"><ResponsiveContainer width="100%" height="100%"><LineChart data={analytics.errorsOverTime}><CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" /><XAxis dataKey="label" style={axisStyle} /><YAxis style={axisStyle} /><Tooltip content={<CustomTooltip />} /><Line dataKey="value" stroke={chartPalette[1]} dot={false} /></LineChart></ResponsiveContainer></div>
        </article>
        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-4">
          <p className="mb-2 text-sm font-semibold text-white">Errors by Severity</p>
          <div className="h-56"><ResponsiveContainer width="100%" height="100%"><PieChart><Tooltip content={<CustomTooltip />} /><Pie data={analytics.bySeverity} dataKey="value" nameKey="label" innerRadius={40} outerRadius={90}>{analytics.bySeverity.map((_, i) => <Cell key={i} fill={chartPalette[i % chartPalette.length]} />)}</Pie></PieChart></ResponsiveContainer></div>
        </article>
        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-4">
          <p className="mb-2 text-sm font-semibold text-white">Error Resolution Status</p>
          <div className="h-56"><ResponsiveContainer width="100%" height="100%"><PieChart><Tooltip content={<CustomTooltip />} /><Pie data={analytics.resolution} dataKey="value" nameKey="label" innerRadius={40} outerRadius={90}>{analytics.resolution.map((_, i) => <Cell key={i} fill={chartPalette[(i + 2) % chartPalette.length]} />)}</Pie></PieChart></ResponsiveContainer></div>
        </article>
      </section>

      <section className="rounded-xl border border-white/10 bg-[#0f1729] p-4">
        <p className="mb-2 text-sm font-semibold text-white">Error Grouping (type + component)</p>
        <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
          {grouped.slice(0, 12).map((entry) => (
            <div key={entry.key} className="rounded-lg border border-white/10 bg-white/5 p-2 text-xs text-slate-300">
              <p className="text-slate-200">{entry.key}</p>
              <p>{entry.value} occurrences</p>
            </div>
          ))}
        </div>
      </section>

      <Modal open={Boolean(selected)} title="Error Details" onCloseAction={() => setSelected(null)}>
        {selected ? (
          <div className="space-y-3 text-sm text-slate-300">
            <p><span className="text-slate-400">Timestamp:</span> {formatDateTime(selected.timestamp)}</p>
            <p><span className="text-slate-400">Severity:</span> {selected.severity}</p>
            <p><span className="text-slate-400">Type:</span> {selected.type}</p>
            <p><span className="text-slate-400">Component:</span> {selected.component} • {selected.endpoint}</p>
            <p><span className="text-slate-400">User:</span> {selected.user ?? "N/A"}</p>
            <p><span className="text-slate-400">Message:</span> {selected.message}</p>
            <div className="rounded-lg border border-white/10 bg-white/5 p-2">
              <p className="mb-1 text-xs text-slate-400">Stack trace</p>
              <pre className="max-h-40 overflow-auto text-xs text-slate-200">{selected.stackTrace}</pre>
            </div>
            <label className="block text-sm text-slate-200">Note
              <TextArea rows={3} value={note} onChange={(event) => setNote(event.target.value)} />
            </label>
            <div className="flex flex-wrap gap-2">
              <button className="rounded-md border border-emerald-500/40 px-3 py-1.5 text-xs text-emerald-200 hover:bg-emerald-500/15" onClick={async () => { await updateErrorLog(selected.id, { status: "Resolved", note }); await mutate(); setSelected(null); addToast("success", "Marked as resolved"); }}>Mark Resolved</button>
              <button className="rounded-md border border-amber-500/40 px-3 py-1.5 text-xs text-amber-200 hover:bg-amber-500/15" onClick={async () => { await updateErrorLog(selected.id, { status: "Assigned", assignee: "dev-team@dealit.io", note }); await mutate(); addToast("success", "Assigned to developer"); }}>Assign</button>
              <button className="rounded-md border border-slate-500/40 px-3 py-1.5 text-xs text-slate-200 hover:bg-slate-500/15" onClick={async () => { await updateErrorLog(selected.id, { status: "Ignored", note }); await mutate(); addToast("success", "Error ignored"); }}>Ignore</button>
              <button className="rounded-md border border-cyan-500/40 px-3 py-1.5 text-xs text-cyan-200 hover:bg-cyan-500/15" onClick={() => addToast("info", "Issue tracker ticket created (mock)")}>Create Ticket</button>
            </div>
          </div>
        ) : null}
      </Modal>

      <ReportToast toasts={toasts} onDismiss={dismiss} />
    </div>
  );
}
