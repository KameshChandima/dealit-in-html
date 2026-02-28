"use client";

import { useCallback, useMemo, useState } from "react";
import useSWR from "swr";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { fetchUserActivityReportData } from "@/components/admin/reports/api";
import { ReportPageHeader } from "@/components/admin/reports/ReportPageHeader";
import { ReportsSubnav } from "@/components/admin/reports/ReportsSubnav";
import { DateRangeSelector } from "@/components/admin/reports/DateRangeSelector";
import { ReportParameterForm } from "@/components/admin/reports/ReportParameterForm";
import { ChartCard } from "@/components/admin/reports/ChartCard";
import { ExportDropdown } from "@/components/admin/reports/ExportDropdown";
import { ReportToast } from "@/components/admin/reports/ReportToast";
import { useReportToasts } from "@/components/admin/reports/useReportToasts";
import { axisStyle, chartPalette, CustomTooltip } from "@/components/admin/reports/chartConfig";
import { emailReport, exportAsCsv, exportAsExcel, exportAsPdf } from "@/components/admin/reports/exportUtils";
import { buildRangePreset, formatDateTime, formatPercent } from "@/components/admin/reports/utils";
import { Input, Select } from "@/components/admin/settings/SettingsForm";

function getDefaultRange() {
  return { preset: "Last 30 Days", ...buildRangePreset("Last 30 Days") };
}

export default function UserActivityReportsPage() {
  const { toasts, addToast, dismiss } = useReportToasts();
  const [filters, setFilters] = useState(() => ({
    range: getDefaultRange(),
    userType: "All",
    region: "All",
    status: "All",
    search: "",
    page: 1,
  }));

  const { data, isLoading, mutate } = useSWR(["report-user-activity", filters], fetchUserActivityReportData);

  const metrics = useMemo(() => {
    if (!data) return null;
    const totalNew = data.registrationTrend.reduce((sum, x) => sum + x.value, 0);
    const totalActive = data.dauMauTrend.reduce((sum, x) => sum + x.value, 0);
    const totalLogins = data.loginDevice.reduce((sum, x) => sum + x.value, 0);
    return {
      totalNew,
      totalActive,
      totalLogins,
      retention: 68.4,
      churn: 5.1,
      failedAttempts: 132,
      sessionDuration: "12m 38s",
    };
  }, [data]);

  const runGenerate = useCallback(async () => {
    await mutate();
    addToast("success", "User activity report regenerated");
  }, [mutate, addToast]);

  if (isLoading || !data || !metrics) {
    return <div className="rounded-xl border border-white/10 bg-[#0f1729] p-5 text-slate-300">Loading user activity report...</div>;
  }

  return (
    <div>
      <ReportPageHeader
        title="User Activity Reports"
        subtitle="Analyze registrations, engagement, login behavior, retention, and status changes."
        actions={<button className="rounded-lg bg-cyan-400 px-3 py-2 text-sm font-semibold text-slate-950 hover:bg-cyan-300" onClick={runGenerate}>Generate Report</button>}
      />
      <ReportsSubnav />

      <ReportParameterForm
        title="Report Parameters"
        actions={<ExportDropdown label="Export" options={[
          { label: "PDF", onClick: () => exportAsPdf("User Activity Report", [`Range: ${filters.range.from} - ${filters.range.to}`, `New Users: ${metrics.totalNew}`]) },
          { label: "Excel", onClick: () => exportAsExcel("user-activity.xls", data.topUsers as unknown as Array<Record<string, unknown>>) },
          { label: "CSV", onClick: () => exportAsCsv("user-activity.csv", data.topUsers as unknown as Array<Record<string, unknown>>) },
          { label: "Email", onClick: async () => addToast("info", await emailReport("User Activity", ["admin@dealit.io"])) },
        ]} />}
      >
        <div className="grid gap-3 md:grid-cols-5">
          <DateRangeSelector value={filters.range} onChangeAction={(range) => setFilters((prev) => ({ ...prev, range }))} />
          <label className="text-xs text-slate-300">User Type<Select value={filters.userType} onChange={(event) => setFilters((prev) => ({ ...prev, userType: event.target.value }))}><option>All</option><option>Buyers</option><option>Sellers</option></Select></label>
          <label className="text-xs text-slate-300">Country/Region<Select value={filters.region} onChange={(event) => setFilters((prev) => ({ ...prev, region: event.target.value }))}><option>All</option><option>US</option><option>CA</option><option>UK</option><option>EU</option></Select></label>
          <label className="text-xs text-slate-300">Status<Select value={filters.status} onChange={(event) => setFilters((prev) => ({ ...prev, status: event.target.value }))}><option>All</option><option>Active</option><option>Inactive</option><option>Suspended</option><option>Banned</option></Select></label>
          <label className="text-xs text-slate-300">Search<Input value={filters.search} onChange={(event) => setFilters((prev) => ({ ...prev, search: event.target.value }))} /></label>
        </div>
      </ReportParameterForm>

      <section className="mb-4 grid gap-3 md:grid-cols-4">
        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-3"><p className="text-xs text-slate-400">Total New Users</p><p className="text-lg font-semibold text-white">{metrics.totalNew.toLocaleString()}</p></article>
        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-3"><p className="text-xs text-slate-400">Total Active Users</p><p className="text-lg font-semibold text-white">{metrics.totalActive.toLocaleString()}</p></article>
        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-3"><p className="text-xs text-slate-400">Retention Rate</p><p className="text-lg font-semibold text-cyan-200">{formatPercent(metrics.retention)}</p></article>
        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-3"><p className="text-xs text-slate-400">Churn Rate</p><p className="text-lg font-semibold text-amber-200">{formatPercent(metrics.churn)}</p></article>
      </section>

      <section className="mb-4 grid gap-4 lg:grid-cols-2">
        <ChartCard title="User Registration (Daily)">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data.registrationTrend}><CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" /><XAxis dataKey="label" style={axisStyle} /><YAxis style={axisStyle} /><Tooltip content={<CustomTooltip />} /><Line type="monotone" dataKey="value" stroke={chartPalette[0]} strokeWidth={2} /></LineChart>
          </ResponsiveContainer>
        </ChartCard>
        <ChartCard title="DAU vs MAU">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data.dauMauTrend}><CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" /><XAxis dataKey="label" style={axisStyle} /><YAxis style={axisStyle} /><Tooltip content={<CustomTooltip />} /><Area type="monotone" dataKey="value" stroke={chartPalette[1]} fill="rgba(14,165,233,0.22)" name="DAU" /><Area type="monotone" dataKey="value2" stroke={chartPalette[2]} fill="rgba(34,197,94,0.18)" name="MAU" /></AreaChart>
          </ResponsiveContainer>
        </ChartCard>
      </section>

      <section className="mb-4 grid gap-4 lg:grid-cols-2">
        <ChartCard title="Login by Device Type">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart><Tooltip content={<CustomTooltip />} /><Pie data={data.loginDevice} dataKey="value" nameKey="label" innerRadius={55} outerRadius={100}>{data.loginDevice.map((_, i) => <Cell key={`cell-${i}`} fill={chartPalette[i % chartPalette.length]} />)}</Pie></PieChart>
          </ResponsiveContainer>
        </ChartCard>
        <ChartCard title="Activity by Hour Heatmap (Bar Intensity)">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data.heatmapByHour}><CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" /><XAxis dataKey="label" style={axisStyle} /><YAxis style={axisStyle} /><Tooltip content={<CustomTooltip />} /><Bar dataKey="value" fill={chartPalette[3]} /></BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </section>

      <section className="mb-4 rounded-xl border border-white/10 bg-[#0f1729] p-4">
        <p className="mb-3 text-sm font-semibold text-white">Login Activity</p>
        <div className="grid gap-3 md:grid-cols-4">
          <p className="rounded-lg border border-white/10 bg-white/5 p-2 text-sm text-slate-300">Total Logins: <span className="text-white">{metrics.totalLogins.toLocaleString()}</span></p>
          <p className="rounded-lg border border-white/10 bg-white/5 p-2 text-sm text-slate-300">Failed Attempts: <span className="text-white">{metrics.failedAttempts}</span></p>
          <p className="rounded-lg border border-white/10 bg-white/5 p-2 text-sm text-slate-300">Avg Sessions/User: <span className="text-white">4.6</span></p>
          <p className="rounded-lg border border-white/10 bg-white/5 p-2 text-sm text-slate-300">Avg Session Duration: <span className="text-white">{metrics.sessionDuration}</span></p>
        </div>
      </section>

      <section className="mb-4 rounded-xl border border-white/10 bg-[#0f1729] p-4">
        <p className="mb-3 text-sm font-semibold text-white">User Engagement (Most Active Users)</p>
        <div className="overflow-x-auto rounded-xl border border-white/10">
          <table className="min-w-full text-sm">
            <thead className="bg-white/10 text-xs uppercase tracking-wide text-slate-300"><tr><th className="px-3 py-2 text-left">User</th><th className="px-3 py-2 text-left">Total Actions</th><th className="px-3 py-2 text-left">Auctions</th><th className="px-3 py-2 text-left">Bids</th><th className="px-3 py-2 text-left">Last Activity</th></tr></thead>
            <tbody>
              {data.topUsers.slice(0, 12).map((row, index) => (
                <tr key={`${row.user}-${index}`} className={index % 2 ? "bg-white/5" : ""}><td className="px-3 py-2 text-slate-200">{row.user}</td><td className="px-3 py-2 text-slate-300">{row.totalActions}</td><td className="px-3 py-2 text-slate-300">{row.auctions}</td><td className="px-3 py-2 text-slate-300">{row.bids}</td><td className="px-3 py-2 text-slate-300">{formatDateTime(row.lastActivity)}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mb-4 rounded-xl border border-white/10 bg-[#0f1729] p-4">
        <p className="mb-3 text-sm font-semibold text-white">User Status Changes</p>
        <div className="overflow-x-auto rounded-xl border border-white/10">
          <table className="min-w-full text-sm">
            <thead className="bg-white/10 text-xs uppercase tracking-wide text-slate-300"><tr><th className="px-3 py-2 text-left">User</th><th className="px-3 py-2 text-left">Action</th><th className="px-3 py-2 text-left">Reason</th><th className="px-3 py-2 text-left">Date</th><th className="px-3 py-2 text-left">Status</th></tr></thead>
            <tbody>
              {data.statusChanges.slice(0, 12).map((row, index) => (
                <tr key={`${row.user}-${index}`} className={index % 2 ? "bg-white/5" : ""}><td className="px-3 py-2 text-slate-200">{row.user}</td><td className="px-3 py-2 text-slate-300">{row.action}</td><td className="px-3 py-2 text-slate-300">{row.reason}</td><td className="px-3 py-2 text-slate-300">{formatDateTime(row.date)}</td><td className="px-3 py-2 text-slate-300">{row.status}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-3 flex justify-end gap-2 text-xs text-slate-300"><button className="rounded-md border border-white/15 px-3 py-1 hover:bg-white/10">Previous</button><button className="rounded-md border border-white/15 px-3 py-1 hover:bg-white/10">Next</button></div>
      </section>

      <ReportToast toasts={toasts} onDismiss={dismiss} />
    </div>
  );
}
