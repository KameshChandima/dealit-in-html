"use client";

import { useState } from "react";
import useSWR from "swr";
import {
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
import { fetchSystemHealth, saveAlertRule } from "@/components/admin/reports/api";
import { MonitoringSubnav } from "@/components/admin/reports/MonitoringSubnav";
import { ReportPageHeader } from "@/components/admin/reports/ReportPageHeader";
import { SystemHealthCard } from "@/components/admin/reports/SystemHealthCard";
import { Modal } from "@/components/admin/settings/Modal";
import { Input, Select } from "@/components/admin/settings/SettingsForm";
import { ReportToast } from "@/components/admin/reports/ReportToast";
import { useReportToasts } from "@/components/admin/reports/useReportToasts";
import { axisStyle, chartPalette, CustomTooltip } from "@/components/admin/reports/chartConfig";
import { formatDateTime } from "@/components/admin/reports/utils";
import { exportAsPdf } from "@/components/admin/reports/exportUtils";
import type { AlertRule } from "@/components/admin/reports/types";

export default function SystemHealthPage() {
  const { toasts, addToast, dismiss } = useReportToasts();
  const { data, mutate } = useSWR("system-health", fetchSystemHealth);
  const [editingRule, setEditingRule] = useState<AlertRule | null>(null);

  if (!data) {
    return <div className="rounded-xl border border-white/10 bg-[#0f1729] p-5 text-slate-300">Loading system health...</div>;
  }

  const diskUsage = (data.disk.usedGb / data.disk.totalGb) * 100;

  return (
    <div>
      <ReportPageHeader
        title="System Health"
        subtitle="Component status, resource utilization, dependency health, and alert threshold management."
        actions={<button className="rounded-lg border border-white/15 px-3 py-2 text-sm hover:bg-white/10" onClick={() => exportAsPdf("System Health Report", [JSON.stringify(data.database), JSON.stringify(data.disk)])}>Health Report Export</button>}
      />
      <MonitoringSubnav />

      <section className="mb-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {data.components.map((row) => (
          <SystemHealthCard key={row.id} row={row} onRefreshAction={() => { void mutate(); addToast("info", `${row.component} health check refreshed`); }} />
        ))}
      </section>

      <section className="mb-4 grid gap-4 lg:grid-cols-2">
        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-4">
          <div className="mb-2 flex items-center justify-between"><p className="text-sm font-semibold text-white">CPU Usage (24h)</p><p className="text-xs text-slate-400">Current {data.currentCpu}% • Peak {data.peakCpu}%</p></div>
          <div className="h-56"><ResponsiveContainer width="100%" height="100%"><LineChart data={data.cpuTrend}><CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" /><XAxis dataKey="label" style={axisStyle} /><YAxis style={axisStyle} /><Tooltip content={<CustomTooltip />} /><Line dataKey="value" stroke={chartPalette[0]} dot={false} /></LineChart></ResponsiveContainer></div>
        </article>
        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-4">
          <div className="mb-2 flex items-center justify-between"><p className="text-sm font-semibold text-white">Memory Usage (24h)</p><p className="text-xs text-slate-400">Current {data.currentMemory}% • Peak {data.peakMemory}%</p></div>
          <div className="h-56"><ResponsiveContainer width="100%" height="100%"><LineChart data={data.memoryTrend}><CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" /><XAxis dataKey="label" style={axisStyle} /><YAxis style={axisStyle} /><Tooltip content={<CustomTooltip />} /><Line dataKey="value" stroke={chartPalette[1]} dot={false} /></LineChart></ResponsiveContainer></div>
        </article>
      </section>

      <section className="mb-4 grid gap-4 lg:grid-cols-2">
        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-4">
          <p className="mb-2 text-sm font-semibold text-white">Database Health</p>
          <div className="grid gap-2 text-xs text-slate-300 sm:grid-cols-2">
            <p>Connection Pool: {data.database.connectionPool}</p>
            <p>Avg Query: {data.database.avgQueryMs} ms</p>
            <p>DB Size: {data.database.sizeGb} GB</p>
            <p>Backup: {formatDateTime(data.database.backupAt)}</p>
            <p>Replication: {data.database.replication}</p>
          </div>
          <div className="mt-3 overflow-x-auto rounded-lg border border-white/10">
            <table className="min-w-full text-xs">
              <thead className="bg-white/10 text-slate-300"><tr><th className="px-2 py-2 text-left">Query</th><th className="px-2 py-2 text-left">Execution Time</th><th className="px-2 py-2 text-left">Count</th><th className="px-2 py-2 text-left">Optimize Suggestions</th></tr></thead>
              <tbody>{data.database.slowQueries.map((row, index) => <tr key={row.query} className={index % 2 ? "bg-white/5" : ""}><td className="px-2 py-2 text-slate-200">{row.query}</td><td className="px-2 py-2 text-slate-300">{row.executionTime} ms</td><td className="px-2 py-2 text-slate-300">{row.count}</td><td className="px-2 py-2 text-slate-300">{row.suggestion}</td></tr>)}</tbody>
            </table>
          </div>
        </article>

        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-4">
          <p className="mb-2 text-sm font-semibold text-white">Disk Storage</p>
          <p className="text-xs text-slate-300">{data.disk.usedGb} GB / {data.disk.totalGb} GB used</p>
          <div className="mt-2 h-2 rounded bg-white/10"><div className={`h-full rounded ${diskUsage > 80 ? "bg-rose-400" : "bg-cyan-400"}`} style={{ width: `${Math.min(100, diskUsage)}%` }} /></div>
          <p className="mt-1 text-xs text-slate-400">{diskUsage > 80 ? "Warning threshold exceeded (>80%)" : "Within threshold"}</p>
          <div className="mt-3 h-56"><ResponsiveContainer width="100%" height="100%"><BarChart data={data.disk.breakdown}><CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" /><XAxis dataKey="label" style={axisStyle} /><YAxis style={axisStyle} /><Tooltip content={<CustomTooltip />} /><Bar dataKey="value" fill={chartPalette[2]} /></BarChart></ResponsiveContainer></div>
        </article>
      </section>

      <section className="mb-4 grid gap-4 lg:grid-cols-2">
        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-4">
          <p className="mb-2 text-sm font-semibold text-white">Network Status</p>
          <p className="mb-2 text-xs text-slate-400">Packet loss: {data.network.packetLoss}%</p>
          <div className="h-56"><ResponsiveContainer width="100%" height="100%"><LineChart data={data.network.bandwidthTrend}><CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" /><XAxis dataKey="label" style={axisStyle} /><YAxis style={axisStyle} /><Tooltip content={<CustomTooltip />} /><Line dataKey="value" stroke={chartPalette[3]} dot={false} /></LineChart></ResponsiveContainer></div>
        </article>

        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-4">
          <p className="mb-2 text-sm font-semibold text-white">Service Dependencies</p>
          <div className="space-y-2 text-sm">
            {data.dependencies.map((dep) => (
              <div key={dep.name} className="rounded-lg border border-white/10 bg-white/5 p-2">
                <p className="text-slate-200">{dep.name}</p>
                <p className="text-xs text-slate-400">Status: {dep.status} • Impact: {dep.impact}</p>
              </div>
            ))}
          </div>
        </article>
      </section>

      <section className="rounded-xl border border-white/10 bg-[#0f1729] p-4">
        <p className="mb-2 text-sm font-semibold text-white">Alerts & Thresholds</p>
        <div className="overflow-x-auto rounded-xl border border-white/10">
          <table className="min-w-full text-sm">
            <thead className="bg-white/10 text-xs uppercase tracking-wide text-slate-300"><tr><th className="px-3 py-2 text-left">Condition</th><th className="px-3 py-2 text-left">Threshold</th><th className="px-3 py-2 text-left">Severity</th><th className="px-3 py-2 text-left">Notification Settings</th><th className="px-3 py-2 text-left">Actions</th></tr></thead>
            <tbody>
              {data.alertRules.map((row, index) => (
                <tr key={row.id} className={index % 2 ? "bg-white/5" : ""}>
                  <td className="px-3 py-2 text-slate-200">{row.condition}</td>
                  <td className="px-3 py-2 text-slate-300">{row.threshold}</td>
                  <td className="px-3 py-2 text-slate-300">{row.severity}</td>
                  <td className="px-3 py-2 text-slate-300">{row.notificationSettings.join(", ")}</td>
                  <td className="px-3 py-2"><button className="rounded-md border border-white/20 px-2 py-1 text-xs hover:bg-white/10" onClick={() => setEditingRule(row)}>Edit</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <Modal open={Boolean(editingRule)} title="Edit Threshold Rule" onCloseAction={() => setEditingRule(null)}>
        {editingRule ? (
          <div className="space-y-3">
            <label className="text-sm text-slate-200">Condition<Input value={editingRule.condition} onChange={(event) => setEditingRule((prev) => prev ? { ...prev, condition: event.target.value } : prev)} /></label>
            <label className="text-sm text-slate-200">Threshold<Input type="number" value={editingRule.threshold} onChange={(event) => setEditingRule((prev) => prev ? { ...prev, threshold: Number(event.target.value) } : prev)} /></label>
            <label className="text-sm text-slate-200">Severity<Select value={editingRule.severity} onChange={(event) => setEditingRule((prev) => prev ? { ...prev, severity: event.target.value as AlertRule["severity"] } : prev)}><option>Critical</option><option>High</option><option>Medium</option><option>Low</option></Select></label>
            <label className="text-sm text-slate-200">Notifications<Input value={editingRule.notificationSettings.join(", ")} onChange={(event) => setEditingRule((prev) => prev ? { ...prev, notificationSettings: event.target.value.split(",").map((x) => x.trim()).filter(Boolean) } : prev)} /></label>
            <button className="rounded-lg bg-cyan-400 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-cyan-300" onClick={async () => {
              await saveAlertRule(editingRule);
              await mutate();
              setEditingRule(null);
              addToast("success", "Alert rule updated");
            }}>Save</button>
          </div>
        ) : null}
      </Modal>

      <ReportToast toasts={toasts} onDismiss={dismiss} />
    </div>
  );
}
