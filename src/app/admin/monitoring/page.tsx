"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import useSWR from "swr";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { fetchMonitoringOverview, fetchSystemEvents } from "@/components/admin/reports/api";
import { MonitoringSubnav } from "@/components/admin/reports/MonitoringSubnav";
import { ReportPageHeader } from "@/components/admin/reports/ReportPageHeader";
import { StatusBadge } from "@/components/admin/reports/StatusBadge";
import { RefreshControl } from "@/components/admin/reports/RefreshControl";
import { RealtimeIndicator } from "@/components/admin/reports/RealtimeIndicator";
import { Input, Select } from "@/components/admin/settings/SettingsForm";
import { axisStyle, chartPalette, CustomTooltip } from "@/components/admin/reports/chartConfig";
import { formatDateTime, formatPercent } from "@/components/admin/reports/utils";

export default function MonitoringDashboardPage() {
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [eventFilters, setEventFilters] = useState({ search: "", status: "All", category: "All", severity: "All", page: 1 });

  const { data: overview, mutate: refreshOverview, isLoading } = useSWR("monitoring-overview", fetchMonitoringOverview, {
    refreshInterval: autoRefresh ? 15000 : 0,
  });

  const { data: eventData, mutate: refreshEvents } = useSWR(["monitoring-events", eventFilters], () =>
    fetchSystemEvents(eventFilters, {
      page: eventFilters.page,
      limit: 20,
      sortBy: "time",
      sortDirection: "desc",
    }),
  );

  useEffect(() => {
    if (!autoRefresh) return;
    const timer = window.setInterval(() => {
      void refreshOverview();
      void refreshEvents();
    }, 15000);
    return () => window.clearInterval(timer);
  }, [autoRefresh, refreshOverview, refreshEvents]);

  const healthStatus = useMemo(() => {
    if (!overview) return "Processing";
    if (overview.errorRate > 4 || overview.avgResponseTime > 600) return "Critical";
    if (overview.errorRate > 2 || overview.avgResponseTime > 350) return "Warning";
    return "Healthy";
  }, [overview]);

  if (!overview || !eventData || isLoading) {
    return <div className="rounded-xl border border-white/10 bg-[#0f1729] p-5 text-slate-300">Loading monitoring dashboard...</div>;
  }

  return (
    <div>
      <ReportPageHeader
        title="Monitoring Dashboard"
        subtitle="Real-time infrastructure, API performance, and platform event monitoring."
        actions={
          <div className="flex flex-col items-end gap-2">
            <RefreshControl
              loading={isLoading}
              autoRefresh={autoRefresh}
              onRefreshAction={() => {
                void refreshOverview();
                void refreshEvents();
              }}
              onToggleAutoRefreshAction={setAutoRefresh}
            />
            <RealtimeIndicator autoRefresh={autoRefresh} />
          </div>
        }
      />
      <MonitoringSubnav />

      <section className="mb-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-3">
          <p className="text-xs text-slate-400">Server Status</p>
          <div className="mt-1 flex items-center justify-between"><p className="text-white">Uptime {formatPercent(overview.uptimePercent)}</p><StatusBadge status={overview.uptimePercent > 99 ? "Healthy" : "Warning"} /></div>
          <p className="text-xs text-slate-400">Last checked {formatDateTime(new Date().toISOString())}</p>
        </article>
        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-3">
          <p className="text-xs text-slate-400">Response Time</p>
          <div className="mt-1 flex items-center justify-between"><p className="text-white">{overview.avgResponseTime} ms</p><StatusBadge status={overview.avgResponseTime > 400 ? "Warning" : "Healthy"} /></div>
          <p className="text-xs text-slate-400">24h trend available below</p>
        </article>
        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-3">
          <p className="text-xs text-slate-400">Error Rate</p>
          <div className="mt-1 flex items-center justify-between"><p className="text-white">{formatPercent(overview.errorRate)}</p><StatusBadge status={overview.errorRate > 3 ? "Critical" : "Healthy"} /></div>
          <p className="text-xs text-slate-400">Critical errors monitored continuously</p>
        </article>
        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-3">
          <p className="text-xs text-slate-400">Active Connections</p>
          <p className="mt-1 text-white">{overview.activeConnections.toLocaleString()}</p>
          <p className="text-xs text-slate-400">Peak today {overview.peakConnections.toLocaleString()}</p>
        </article>
        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-3">
          <p className="text-xs text-slate-400">Database Status</p>
          <div className="mt-1 flex items-center justify-between"><p className="text-white">Query performance stable</p><StatusBadge status={healthStatus} /></div>
          <p className="text-xs text-slate-400">Connection pool monitored</p>
        </article>
        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-3">
          <p className="text-xs text-slate-400">Cache Status</p>
          <div className="mt-1 flex items-center justify-between"><p className="text-white">Hit rate 91.2%</p><StatusBadge status="Healthy" /></div>
          <p className="text-xs text-slate-400">Memory usage 68%</p>
        </article>
      </section>

      <section className="mb-4 grid gap-4 lg:grid-cols-2">
        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-4">
          <p className="mb-2 text-sm font-semibold text-white">Server Load (24h)</p>
          <div className="h-64"><ResponsiveContainer width="100%" height="100%"><LineChart data={overview.serverLoad}><CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" /><XAxis dataKey="label" style={axisStyle} /><YAxis style={axisStyle} /><Tooltip content={<CustomTooltip />} /><Line dataKey="value" stroke={chartPalette[0]} dot={false} /></LineChart></ResponsiveContainer></div>
        </article>
        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-4">
          <p className="mb-2 text-sm font-semibold text-white">Response Time (24h)</p>
          <div className="h-64"><ResponsiveContainer width="100%" height="100%"><LineChart data={overview.responseTime}><CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" /><XAxis dataKey="label" style={axisStyle} /><YAxis style={axisStyle} /><Tooltip content={<CustomTooltip />} /><Line dataKey="value" stroke={chartPalette[1]} dot={false} /></LineChart></ResponsiveContainer></div>
        </article>
        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-4">
          <p className="mb-2 text-sm font-semibold text-white">Error Rate (24h)</p>
          <div className="h-64"><ResponsiveContainer width="100%" height="100%"><AreaChart data={overview.errorRateTrend}><CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" /><XAxis dataKey="label" style={axisStyle} /><YAxis style={axisStyle} /><Tooltip content={<CustomTooltip />} /><Area type="monotone" dataKey="value" fill={chartPalette[4]} stroke={chartPalette[4]} fillOpacity={0.25} /></AreaChart></ResponsiveContainer></div>
        </article>
        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-4">
          <p className="mb-2 text-sm font-semibold text-white">Database Queries (by type)</p>
          <div className="h-64"><ResponsiveContainer width="100%" height="100%"><BarChart data={overview.dbQueries}><CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" /><XAxis dataKey="label" style={axisStyle} /><YAxis style={axisStyle} /><Tooltip content={<CustomTooltip />} /><Bar dataKey="value" fill={chartPalette[2]} /></BarChart></ResponsiveContainer></div>
        </article>
      </section>

      <section className="mb-4 rounded-xl border border-white/10 bg-[#0f1729] p-4">
        <p className="mb-2 text-sm font-semibold text-white">API Endpoint Performance</p>
        <div className="overflow-x-auto rounded-xl border border-white/10">
          <table className="min-w-full text-sm">
            <thead className="bg-white/10 text-xs uppercase tracking-wide text-slate-300">
              <tr><th className="px-3 py-2 text-left">Endpoint</th><th className="px-3 py-2 text-left">Avg Response</th><th className="px-3 py-2 text-left">Error Rate</th><th className="px-3 py-2 text-left">Calls</th></tr>
            </thead>
            <tbody>
              {overview.apiEndpoints.map((row, index) => (
                <tr key={row.endpoint} className={index % 2 ? "bg-white/5" : ""}>
                  <td className="px-3 py-2 text-slate-200">{row.endpoint}</td>
                  <td className="px-3 py-2 text-slate-300">{row.avgResponse} ms</td>
                  <td className="px-3 py-2 text-slate-300">{formatPercent(row.errorRate)}</td>
                  <td className="px-3 py-2 text-slate-300">{row.calls.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="rounded-xl border border-white/10 bg-[#0f1729] p-4">
        <div className="mb-3 grid gap-3 md:grid-cols-4">
          <label className="text-xs text-slate-300">Search
            <Input value={eventFilters.search} onChange={(event) => setEventFilters((prev) => ({ ...prev, search: event.target.value, page: 1 }))} />
          </label>
          <label className="text-xs text-slate-300">Event Type
            <Select value={eventFilters.category} onChange={(event) => setEventFilters((prev) => ({ ...prev, category: event.target.value, page: 1 }))}><option>All</option><option>System</option><option>Auth</option><option>Payments</option><option>API</option></Select>
          </label>
          <label className="text-xs text-slate-300">Severity
            <Select value={eventFilters.severity} onChange={(event) => setEventFilters((prev) => ({ ...prev, severity: event.target.value, page: 1 }))}><option>All</option><option>Critical</option><option>High</option><option>Medium</option><option>Low</option></Select>
          </label>
          <div className="flex items-end"><button type="button" className="w-full rounded-lg border border-white/15 px-3 py-2 text-sm hover:bg-white/10" onClick={() => setEventFilters({ search: "", status: "All", category: "All", severity: "All", page: 1 })}>Reset</button></div>
        </div>

        <p className="mb-2 text-sm font-semibold text-white">System Events Feed</p>
        <div className="overflow-x-auto rounded-xl border border-white/10">
          <table className="min-w-full text-sm">
            <thead className="bg-white/10 text-xs uppercase tracking-wide text-slate-300">
              <tr><th className="px-3 py-2 text-left">Time</th><th className="px-3 py-2 text-left">Event Type</th><th className="px-3 py-2 text-left">Severity</th><th className="px-3 py-2 text-left">Description</th><th className="px-3 py-2 text-left">Details</th></tr>
            </thead>
            <tbody>
              {eventData.rows.map((row, index) => (
                <tr key={row.id} className={index % 2 ? "bg-white/5" : ""}>
                  <td className="px-3 py-2 text-slate-300">{formatDateTime(row.time)}</td>
                  <td className="px-3 py-2 text-slate-300">{row.eventType}</td>
                  <td className="px-3 py-2"><StatusBadge status={row.severity} /></td>
                  <td className="px-3 py-2 text-slate-200">{row.description}</td>
                  <td className="px-3 py-2 text-slate-300">{row.details}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-3 flex items-center justify-between text-xs text-slate-300">
          <span>
            Page {eventData.page}/{eventData.totalPages}
          </span>
          <div className="flex gap-2">
            <button type="button" className="rounded-md border border-white/15 px-3 py-1 hover:bg-white/10 disabled:opacity-40" disabled={eventData.page <= 1} onClick={() => setEventFilters((prev) => ({ ...prev, page: prev.page - 1 }))}>Previous</button>
            <button type="button" className="rounded-md border border-white/15 px-3 py-1 hover:bg-white/10 disabled:opacity-40" disabled={eventData.page >= eventData.totalPages} onClick={() => setEventFilters((prev) => ({ ...prev, page: prev.page + 1 }))}>Next</button>
          </div>
        </div>
      </section>

      <section className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        <Link href="/admin/monitoring/system-health" className="rounded-lg border border-white/10 bg-[#0f1729] px-3 py-2 text-sm text-slate-200 hover:bg-white/5">View System Health</Link>
        <Link href="/admin/monitoring/activity-logs" className="rounded-lg border border-white/10 bg-[#0f1729] px-3 py-2 text-sm text-slate-200 hover:bg-white/5">View Activity Logs</Link>
        <Link href="/admin/monitoring/error-logs" className="rounded-lg border border-white/10 bg-[#0f1729] px-3 py-2 text-sm text-slate-200 hover:bg-white/5">View Error Logs</Link>
        <button type="button" className="rounded-lg border border-cyan-500/40 bg-[#0f1729] px-3 py-2 text-sm text-cyan-200 hover:bg-cyan-500/10">Generate System Report</button>
      </section>
    </div>
  );
}
