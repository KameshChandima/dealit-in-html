"use client";

import { useEffect, useMemo, useState } from "react";
import useSWR from "swr";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis, BarChart, Bar, CartesianGrid } from "recharts";
import { fetchActivityAnalytics, fetchActivityLogs } from "@/components/admin/reports/api";
import { ActivityTable } from "@/components/admin/reports/ActivityTable";
import { MonitoringSubnav } from "@/components/admin/reports/MonitoringSubnav";
import { ReportPageHeader } from "@/components/admin/reports/ReportPageHeader";
import { DateRangeSelector } from "@/components/admin/reports/DateRangeSelector";
import { ExportDropdown } from "@/components/admin/reports/ExportDropdown";
import { Modal } from "@/components/admin/settings/Modal";
import { Input, Select } from "@/components/admin/settings/SettingsForm";
import { axisStyle, chartPalette, CustomTooltip } from "@/components/admin/reports/chartConfig";
import { exportAsCsv, exportAsPdf } from "@/components/admin/reports/exportUtils";
import { buildRangePreset, formatDateTime } from "@/components/admin/reports/utils";
import type { ActivityLog } from "@/components/admin/reports/types";

function getDefaultRange() {
  return { preset: "Last 30 Days", ...buildRangePreset("Last 30 Days") };
}

export default function ActivityLogsPage() {
  const [query, setQuery] = useState("");
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState({ userType: "All", status: "All", category: "All", component: "", page: 1 });
  const [range, setRange] = useState(getDefaultRange);
  const [selected, setSelected] = useState<ActivityLog | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => setSearch(query), 300);
    return () => window.clearTimeout(timer);
  }, [query]);

  const requestFilters = useMemo(
    () => ({ ...filters, search, from: range.from, to: range.to }),
    [filters, search, range.from, range.to],
  );

  const { data } = useSWR(["activity-logs", requestFilters], () =>
    fetchActivityLogs(requestFilters, {
      page: requestFilters.page,
      limit: 50,
      sortBy: "timestamp",
      sortDirection: "desc",
    }),
  );

  const { data: analytics } = useSWR("activity-analytics", fetchActivityAnalytics);

  if (!data || !analytics) {
    return <div className="rounded-xl border border-white/10 bg-[#0f1729] p-5 text-slate-300">Loading activity logs...</div>;
  }

  return (
    <div>
      <ReportPageHeader
        title="Activity Logs"
        subtitle="Track admin and system actions with filtering, analytics, and export tools."
        actions={
          <ExportDropdown
            options={[
              { label: "CSV", onClick: () => exportAsCsv("activity-logs.csv", data.rows as unknown as Array<Record<string, unknown>>) },
              { label: "PDF", onClick: () => exportAsPdf("Activity Logs", data.rows.map((row) => `${row.timestamp} ${row.user} ${row.action}`)) },
              { label: "Email", onClick: () => window.alert("Email delivery queued (mock)") },
            ]}
          />
        }
      />
      <MonitoringSubnav />

      <section className="mb-4 rounded-xl border border-white/10 bg-[#0f1729] p-4">
        <div className="grid gap-3 md:grid-cols-5">
          <label className="text-xs text-slate-300">Search
            <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="User, action, resource" />
          </label>
          <label className="text-xs text-slate-300">User/Admin
            <Input value={filters.userType === "All" ? "" : filters.userType} onChange={(event) => setFilters((prev) => ({ ...prev, userType: event.target.value || "All", page: 1 }))} placeholder="Filter by exact user" />
          </label>
          <label className="text-xs text-slate-300">Action
            <Select value={filters.status} onChange={(event) => setFilters((prev) => ({ ...prev, status: event.target.value, page: 1 }))}><option>All</option><option>Create</option><option>Update</option><option>Delete</option><option>Publish</option><option>Login</option><option>Logout</option></Select>
          </label>
          <label className="text-xs text-slate-300">Resource
            <Input value={filters.category === "All" ? "" : filters.category} onChange={(event) => setFilters((prev) => ({ ...prev, category: event.target.value || "All", page: 1 }))} placeholder="Page / FAQ / User ..." />
          </label>
          <label className="text-xs text-slate-300">IP Address
            <Input value={filters.component} onChange={(event) => setFilters((prev) => ({ ...prev, component: event.target.value, page: 1 }))} placeholder="192.168" />
          </label>
        </div>
        <div className="mt-3"><DateRangeSelector value={range} onChangeAction={(next) => { setRange(next); setFilters((prev) => ({ ...prev, page: 1 })); }} /></div>
      </section>

      <section className="mb-4 rounded-xl border border-white/10 bg-[#0f1729] p-4">
        <ActivityTable rows={data.rows} onView={(row) => setSelected(row)} />
        <div className="mt-3 flex items-center justify-between text-xs text-slate-300">
          <span>Showing page {data.page}/{data.totalPages} ({data.total} total logs)</span>
          <div className="flex gap-2">
            <button type="button" className="rounded-md border border-white/15 px-3 py-1 hover:bg-white/10 disabled:opacity-40" disabled={data.page <= 1} onClick={() => setFilters((prev) => ({ ...prev, page: prev.page - 1 }))}>Previous</button>
            <button type="button" className="rounded-md border border-white/15 px-3 py-1 hover:bg-white/10 disabled:opacity-40" disabled={data.page >= data.totalPages} onClick={() => setFilters((prev) => ({ ...prev, page: prev.page + 1 }))}>Next</button>
          </div>
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-4">
          <p className="mb-2 text-sm font-semibold text-white">Most Performed Actions</p>
          <div className="h-64"><ResponsiveContainer width="100%" height="100%"><BarChart data={analytics.actionsChart}><CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" /><XAxis dataKey="label" style={axisStyle} /><YAxis style={axisStyle} /><Tooltip content={<CustomTooltip />} /><Bar dataKey="value" fill={chartPalette[0]} /></BarChart></ResponsiveContainer></div>
        </article>

        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-4">
          <p className="mb-2 text-sm font-semibold text-white">Activities by Admin Role</p>
          <div className="h-64"><ResponsiveContainer width="100%" height="100%"><PieChart><Tooltip content={<CustomTooltip />} /><Pie data={analytics.rolesBreakdown} dataKey="value" nameKey="label" innerRadius={45} outerRadius={95}>{analytics.rolesBreakdown.map((_, i) => <Cell key={i} fill={chartPalette[i % chartPalette.length]} />)}</Pie></PieChart></ResponsiveContainer></div>
        </article>
      </section>

      <section className="mt-4 rounded-xl border border-white/10 bg-[#0f1729] p-4">
        <p className="mb-2 text-sm font-semibold text-white">Most Active Admins</p>
        <div className="grid gap-2 sm:grid-cols-3">
          {analytics.mostActiveAdmins.map((row) => (
            <div key={row.admin} className="rounded-lg border border-white/10 bg-white/5 p-2 text-sm text-slate-300">
              <p className="text-slate-200">{row.admin}</p>
              <p className="text-xs">{row.actions} actions</p>
            </div>
          ))}
        </div>
      </section>

      <Modal open={Boolean(selected)} title="Log Details" onCloseAction={() => setSelected(null)}>
        {selected ? (
          <div className="space-y-2 text-sm text-slate-300">
            <p><span className="text-slate-400">Timestamp:</span> {formatDateTime(selected.timestamp)}</p>
            <p><span className="text-slate-400">User:</span> {selected.user}</p>
            <p><span className="text-slate-400">Action:</span> {selected.action}</p>
            <p><span className="text-slate-400">Resource:</span> {selected.resource} ({selected.resourceId})</p>
            <p><span className="text-slate-400">Details:</span> {selected.details}</p>
            <p><span className="text-slate-400">IP Address:</span> {selected.ipAddress}</p>
            <p><span className="text-slate-400">User Agent:</span> {selected.userAgent}</p>
            <div className="grid gap-2 md:grid-cols-2">
              <div className="rounded-lg border border-white/10 bg-white/5 p-2">
                <p className="mb-1 text-xs text-slate-400">Old Value</p>
                <pre className="overflow-x-auto text-xs text-slate-200">{selected.oldValue ?? "-"}</pre>
              </div>
              <div className="rounded-lg border border-white/10 bg-white/5 p-2">
                <p className="mb-1 text-xs text-slate-400">New Value</p>
                <pre className="overflow-x-auto text-xs text-slate-200">{selected.newValue ?? "-"}</pre>
              </div>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
