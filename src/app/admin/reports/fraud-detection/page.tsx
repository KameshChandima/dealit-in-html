"use client";

import { useMemo, useState } from "react";
import useSWR from "swr";
import {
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
import {
  addToBlacklist,
  createInvestigationCase,
  fetchBlacklists,
  fetchFraudAlerts,
  fetchFraudDashboardData,
  fetchFraudReports,
  fetchInvestigationCases,
  fetchTxRiskScores,
  fetchUserRiskScores,
  updateFraudAlert,
} from "@/components/admin/reports/api";
import { ReportPageHeader } from "@/components/admin/reports/ReportPageHeader";
import { ReportsSubnav } from "@/components/admin/reports/ReportsSubnav";
import { AlertBanner } from "@/components/admin/reports/AlertBanner";
import { ReportToast } from "@/components/admin/reports/ReportToast";
import { useReportToasts } from "@/components/admin/reports/useReportToasts";
import { SeverityBadge } from "@/components/admin/reports/SeverityBadge";
import { StatusBadge } from "@/components/admin/reports/StatusBadge";
import { ExportDropdown } from "@/components/admin/reports/ExportDropdown";
import { axisStyle, chartPalette, CustomTooltip } from "@/components/admin/reports/chartConfig";
import { exportAsCsv, exportAsExcel, exportAsPdf } from "@/components/admin/reports/exportUtils";
import { formatCurrency, formatDateTime } from "@/components/admin/reports/utils";
import { Modal } from "@/components/admin/settings/Modal";
import { Input, Select } from "@/components/admin/settings/SettingsForm";

export default function FraudDetectionPage() {
  const { toasts, addToast, dismiss } = useReportToasts();
  const [filters, setFilters] = useState({ search: "", category: "All", severity: "All", status: "All", from: "", to: "", page: 1 });
  const [addBlacklistModal, setAddBlacklistModal] = useState<null | "ip" | "domain" | "payment">(null);
  const [blacklistValue, setBlacklistValue] = useState("");
  const [blacklistReason, setBlacklistReason] = useState("Suspicious activity");

  const { data: dashboard } = useSWR("fraud-dashboard", fetchFraudDashboardData);
  const { data: alertsData, mutate: mutateAlerts } = useSWR(["fraud-alerts", filters], () => fetchFraudAlerts(filters, { page: filters.page, limit: 10, sortBy: "detectedDate", sortDirection: "desc" }));
  const { data: userRisk } = useSWR("fraud-user-risk", fetchUserRiskScores);
  const { data: txRisk } = useSWR("fraud-tx-risk", fetchTxRiskScores);
  const { data: blacklists, mutate: mutateBlacklist } = useSWR("fraud-blacklists", fetchBlacklists);
  const { data: cases, mutate: mutateCases } = useSWR("fraud-cases", fetchInvestigationCases);
  const { data: reports } = useSWR("fraud-reports", fetchFraudReports);

  const alerts = useMemo(() => alertsData?.rows ?? [], [alertsData?.rows]);

  const hasCritical = useMemo(() => alerts.some((x) => x.severity === "Critical" && (x.status === "New" || x.status === "Under Review")), [alerts]);

  async function quickAction(id: string, action: "review" | "ignore" | "investigate") {
    if (action === "review") await updateFraudAlert(id, { status: "Under Review" });
    if (action === "ignore") await updateFraudAlert(id, { status: "False Positive" });
    if (action === "investigate") {
      await updateFraudAlert(id, { status: "Confirmed" });
      await createInvestigationCase({ id: "", type: "Fraud", user: alerts.find((x) => x.id === id)?.user ?? "unknown", amountInvolved: alerts.find((x) => x.id === id)?.amount ?? 0, status: "Open", investigator: "Unassigned", dateOpened: new Date().toISOString() });
      await mutateCases();
    }
    await mutateAlerts();
    addToast("success", `Alert ${id} updated`);
  }

  if (!dashboard || !alertsData || !blacklists || !cases || !reports || !userRisk || !txRisk) {
    return <div className="rounded-xl border border-white/10 bg-[#0f1729] p-5 text-slate-300">Loading fraud detection dashboard...</div>;
  }

  return (
    <div>
      <ReportPageHeader
        title="Fraud Detection & Suspicious Activity"
        subtitle="Real-time alerts, risk scoring, pattern analysis, blacklist management, and investigations."
        actions={<ExportDropdown label="Export" options={[
          { label: "CSV", onClick: () => exportAsCsv("fraud-alerts.csv", alerts as unknown as Array<Record<string, unknown>>) },
          { label: "Excel", onClick: () => exportAsExcel("fraud-alerts.xls", alerts as unknown as Array<Record<string, unknown>>) },
          { label: "PDF", onClick: () => exportAsPdf("Fraud Detection", alerts.map((x) => `${x.id} ${x.type} ${x.severity} ${x.status}`)) },
        ]} />}
      />
      <ReportsSubnav />

      {hasCritical && <AlertBanner title="Critical alerts detected" description="One or more fraud alerts require immediate review." tone="critical" />}

      <section className="mb-4 grid gap-3 md:grid-cols-4">
        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-3"><p className="text-xs text-slate-400">Suspicious Accounts (today/week/total)</p><p className="text-white">{dashboard.kpis.suspiciousAccountsToday} / {dashboard.kpis.suspiciousAccountsToday + 24} / {alertsData.total}</p></article>
        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-3"><p className="text-xs text-slate-400">Suspicious Transactions</p><p className="text-white">{dashboard.kpis.suspiciousTransactions}</p></article>
        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-3"><p className="text-xs text-slate-400">Fraud Reports Received</p><p className="text-white">{dashboard.kpis.fraudReportsReceived}</p></article>
        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-3"><p className="text-xs text-slate-400">Resolved Cases</p><p className="text-white">{dashboard.kpis.resolvedCases}</p></article>
      </section>

      <section className="mb-4 rounded-xl border border-white/10 bg-[#0f1729] p-4">
        <div className="mb-3 grid gap-3 md:grid-cols-5">
          <label className="text-xs text-slate-300">Search<Input value={filters.search} onChange={(event) => setFilters((prev) => ({ ...prev, search: event.target.value, page: 1 }))} /></label>
          <label className="text-xs text-slate-300">Alert Type<Select value={filters.category} onChange={(event) => setFilters((prev) => ({ ...prev, category: event.target.value, page: 1 }))}><option>All</option><option>Account Fraud</option><option>Transaction Fraud</option><option>Multiple Bids</option><option>Unusual Activity</option><option>Velocity Check</option></Select></label>
          <label className="text-xs text-slate-300">Severity<Select value={filters.severity} onChange={(event) => setFilters((prev) => ({ ...prev, severity: event.target.value, page: 1 }))}><option>All</option><option>Critical</option><option>High</option><option>Medium</option><option>Low</option></Select></label>
          <label className="text-xs text-slate-300">Status<Select value={filters.status} onChange={(event) => setFilters((prev) => ({ ...prev, status: event.target.value, page: 1 }))}><option>All</option><option>New</option><option>Under Review</option><option>False Positive</option><option>Confirmed</option><option>Resolved</option></Select></label>
          <div className="flex items-end gap-2"><button className="rounded-md border border-white/15 px-3 py-2 text-xs hover:bg-white/10" onClick={async () => { await Promise.all(alerts.filter((x) => x.status === "New").map((x) => updateFraudAlert(x.id, { status: "Under Review" }))); await mutateAlerts(); addToast("success", "Bulk marked as reviewed"); }}>Bulk Mark Reviewed</button></div>
        </div>

        <div className="overflow-x-auto rounded-xl border border-white/10">
          <table className="min-w-full text-sm"><thead className="bg-white/10 text-xs uppercase tracking-wide text-slate-300"><tr><th className="px-3 py-2 text-left">Alert ID</th><th className="px-3 py-2 text-left">Type</th><th className="px-3 py-2 text-left">Severity</th><th className="px-3 py-2 text-left">User/Transaction</th><th className="px-3 py-2 text-left">Description</th><th className="px-3 py-2 text-left">Detected Date</th><th className="px-3 py-2 text-left">Status</th><th className="px-3 py-2 text-left">Actions</th></tr></thead><tbody>{alerts.map((row, index) => <tr key={row.id} className={index % 2 ? "bg-white/5" : ""}><td className="px-3 py-2 text-slate-200">{row.id}</td><td className="px-3 py-2 text-slate-300">{row.type}</td><td className="px-3 py-2"><SeverityBadge severity={row.severity} /></td><td className="px-3 py-2 text-slate-300">{row.user} • {formatCurrency(row.amount)}</td><td className="px-3 py-2 text-slate-300">{row.description}</td><td className="px-3 py-2 text-slate-300">{formatDateTime(row.detectedDate)}</td><td className="px-3 py-2"><StatusBadge status={row.status} /></td><td className="px-3 py-2"><div className="flex flex-wrap gap-1"><button className="rounded-md border border-white/20 px-2 py-1 text-xs hover:bg-white/10">View</button><button className="rounded-md border border-amber-500/40 px-2 py-1 text-xs text-amber-200 hover:bg-amber-500/15" onClick={() => void quickAction(row.id, "review")}>Review</button><button className="rounded-md border border-slate-500/40 px-2 py-1 text-xs text-slate-200 hover:bg-slate-500/15" onClick={() => void quickAction(row.id, "ignore")}>False Positive</button><button className="rounded-md border border-cyan-500/40 px-2 py-1 text-xs text-cyan-200 hover:bg-cyan-500/15" onClick={() => void quickAction(row.id, "investigate")}>Investigate</button><button className="rounded-md border border-rose-500/40 px-2 py-1 text-xs text-rose-200 hover:bg-rose-500/15">Suspend</button></div></td></tr>)}</tbody></table>
        </div>
        <div className="mt-3 flex justify-end gap-2 text-xs text-slate-300"><button className="rounded-md border border-white/15 px-3 py-1 hover:bg-white/10 disabled:opacity-40" disabled={filters.page <= 1} onClick={() => setFilters((prev) => ({ ...prev, page: prev.page - 1 }))}>Previous</button><span>Page {alertsData.page}/{alertsData.totalPages}</span><button className="rounded-md border border-white/15 px-3 py-1 hover:bg-white/10 disabled:opacity-40" disabled={alertsData.page >= alertsData.totalPages} onClick={() => setFilters((prev) => ({ ...prev, page: prev.page + 1 }))}>Next</button></div>
      </section>

      <section className="mb-4 grid gap-4 lg:grid-cols-2">
        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-4"><p className="mb-2 text-sm font-semibold text-white">Pattern Detection Visualization</p><p className="mb-3 text-xs text-slate-400">Graph/heat map/timeline placeholders represented through chart composites.</p><div className="grid gap-3"><div className="rounded-lg border border-white/10 bg-white/5 p-3 text-xs text-slate-300">Connection Graph: IPs ↔ emails ↔ payment methods</div><div className="h-48"><ResponsiveContainer width="100%" height="100%"><LineChart data={dashboard.fraudTypeAnalytics}><CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" /><XAxis dataKey="label" style={axisStyle} /><YAxis style={axisStyle} /><Tooltip content={<CustomTooltip />} /><Line dataKey="value" stroke={chartPalette[0]} /></LineChart></ResponsiveContainer></div></div></article>
        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-4"><p className="mb-2 text-sm font-semibold text-white">Fraud Risk Factors Breakdown</p><div className="h-56"><ResponsiveContainer width="100%" height="100%"><PieChart><Tooltip content={<CustomTooltip />} /><Pie data={dashboard.riskFactors} dataKey="value" nameKey="label" innerRadius={50} outerRadius={95}>{dashboard.riskFactors.map((_, i) => <Cell key={i} fill={chartPalette[i % chartPalette.length]} />)}</Pie></PieChart></ResponsiveContainer></div></article>
      </section>

      <section className="mb-4 grid gap-4 lg:grid-cols-2">
        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-4"><p className="mb-2 text-sm font-semibold text-white">Users with High Risk Scores</p><div className="overflow-x-auto rounded-xl border border-white/10"><table className="min-w-full text-sm"><thead className="bg-white/10 text-xs uppercase tracking-wide text-slate-300"><tr><th className="px-3 py-2 text-left">User</th><th className="px-3 py-2 text-left">Risk Score</th><th className="px-3 py-2 text-left">Factors</th></tr></thead><tbody>{userRisk.map((row, idx) => <tr key={row.id} className={idx % 2 ? "bg-white/5" : ""}><td className="px-3 py-2 text-slate-200">{row.user}</td><td className="px-3 py-2 text-slate-300">{row.score}</td><td className="px-3 py-2 text-slate-300">{row.factors.join(", ")}</td></tr>)}</tbody></table></div></article>
        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-4"><p className="mb-2 text-sm font-semibold text-white">Transactions with High Risk Scores</p><div className="overflow-x-auto rounded-xl border border-white/10"><table className="min-w-full text-sm"><thead className="bg-white/10 text-xs uppercase tracking-wide text-slate-300"><tr><th className="px-3 py-2 text-left">Transaction</th><th className="px-3 py-2 text-left">Risk Score</th><th className="px-3 py-2 text-left">Amount</th><th className="px-3 py-2 text-left">Factors</th></tr></thead><tbody>{txRisk.map((row, idx) => <tr key={row.id} className={idx % 2 ? "bg-white/5" : ""}><td className="px-3 py-2 text-slate-200">{row.transaction}</td><td className="px-3 py-2 text-slate-300">{row.score}</td><td className="px-3 py-2 text-slate-300">{formatCurrency(row.amount)}</td><td className="px-3 py-2 text-slate-300">{row.factors.join(", ")}</td></tr>)}</tbody></table></div></article>
      </section>

      <section className="mb-4 grid gap-4 xl:grid-cols-3">
        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-4"><div className="mb-2 flex items-center justify-between"><p className="text-sm font-semibold text-white">IP Blacklist</p><button className="rounded-md border border-cyan-500/40 px-2 py-1 text-xs text-cyan-200 hover:bg-cyan-500/15" onClick={() => setAddBlacklistModal("ip")}>Add</button></div><div className="space-y-2 text-sm">{blacklists.ip.map((row) => <div key={row.id} className="rounded-lg border border-white/10 bg-white/5 p-2"><p className="text-slate-200">{row.value}</p><p className="text-xs text-slate-400">{row.reason} • {formatDateTime(row.dateAdded)} • {row.status}</p></div>)}</div></article>
        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-4"><div className="mb-2 flex items-center justify-between"><p className="text-sm font-semibold text-white">Email Domain Blacklist</p><button className="rounded-md border border-cyan-500/40 px-2 py-1 text-xs text-cyan-200 hover:bg-cyan-500/15" onClick={() => setAddBlacklistModal("domain")}>Add</button></div><div className="space-y-2 text-sm">{blacklists.domain.map((row) => <div key={row.id} className="rounded-lg border border-white/10 bg-white/5 p-2"><p className="text-slate-200">{row.value}</p><p className="text-xs text-slate-400">{row.reason} • {formatDateTime(row.dateAdded)} • {row.status}</p></div>)}</div></article>
        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-4"><div className="mb-2 flex items-center justify-between"><p className="text-sm font-semibold text-white">Payment Method Blacklist</p><button className="rounded-md border border-cyan-500/40 px-2 py-1 text-xs text-cyan-200 hover:bg-cyan-500/15" onClick={() => setAddBlacklistModal("payment")}>Add</button></div><div className="space-y-2 text-sm">{blacklists.payment.map((row) => <div key={row.id} className="rounded-lg border border-white/10 bg-white/5 p-2"><p className="text-slate-200">{row.value}</p><p className="text-xs text-slate-400">{row.reason} • {formatDateTime(row.dateAdded)} • {row.status}</p></div>)}</div></article>
      </section>

      <section className="mb-4 rounded-xl border border-white/10 bg-[#0f1729] p-4">
        <div className="mb-3 flex items-center justify-between"><p className="text-sm font-semibold text-white">Fraud Investigation Cases</p><button className="rounded-md border border-cyan-500/40 px-3 py-1.5 text-xs text-cyan-200 hover:bg-cyan-500/15" onClick={async () => { await createInvestigationCase({ id: "", type: "Manual", user: "unknown", amountInvolved: 0, status: "Open", investigator: "Unassigned", dateOpened: new Date().toISOString() }); await mutateCases(); addToast("success", "New case created"); }}>Create New Case</button></div>
        <div className="overflow-x-auto rounded-xl border border-white/10"><table className="min-w-full text-sm"><thead className="bg-white/10 text-xs uppercase tracking-wide text-slate-300"><tr><th className="px-3 py-2 text-left">Case ID</th><th className="px-3 py-2 text-left">Type</th><th className="px-3 py-2 text-left">User</th><th className="px-3 py-2 text-left">Amount Involved</th><th className="px-3 py-2 text-left">Status</th><th className="px-3 py-2 text-left">Investigator</th><th className="px-3 py-2 text-left">Date Opened</th><th className="px-3 py-2 text-left">Actions</th></tr></thead><tbody>{cases.map((row, idx) => <tr key={row.id} className={idx % 2 ? "bg-white/5" : ""}><td className="px-3 py-2 text-slate-200">{row.id}</td><td className="px-3 py-2 text-slate-300">{row.type}</td><td className="px-3 py-2 text-slate-300">{row.user}</td><td className="px-3 py-2 text-slate-300">{formatCurrency(row.amountInvolved)}</td><td className="px-3 py-2"><StatusBadge status={row.status} /></td><td className="px-3 py-2 text-slate-300">{row.investigator}</td><td className="px-3 py-2 text-slate-300">{formatDateTime(row.dateOpened)}</td><td className="px-3 py-2"><button className="rounded-md border border-white/20 px-2 py-1 text-xs hover:bg-white/10">View Case</button></td></tr>)}</tbody></table></div>
      </section>

      <section className="mb-4 rounded-xl border border-white/10 bg-[#0f1729] p-4">
        <p className="mb-3 text-sm font-semibold text-white">User-submitted Fraud Reports</p>
        <div className="overflow-x-auto rounded-xl border border-white/10"><table className="min-w-full text-sm"><thead className="bg-white/10 text-xs uppercase tracking-wide text-slate-300"><tr><th className="px-3 py-2 text-left">Report ID</th><th className="px-3 py-2 text-left">Report Type</th><th className="px-3 py-2 text-left">Reporter</th><th className="px-3 py-2 text-left">Subject</th><th className="px-3 py-2 text-left">Date</th><th className="px-3 py-2 text-left">Status</th><th className="px-3 py-2 text-left">Actions</th></tr></thead><tbody>{reports.map((row, idx) => <tr key={row.id} className={idx % 2 ? "bg-white/5" : ""}><td className="px-3 py-2 text-slate-200">{row.id}</td><td className="px-3 py-2 text-slate-300">{row.reportType}</td><td className="px-3 py-2 text-slate-300">{row.reporter}</td><td className="px-3 py-2 text-slate-300">{row.subject}</td><td className="px-3 py-2 text-slate-300">{formatDateTime(row.date)}</td><td className="px-3 py-2"><StatusBadge status={row.status} /></td><td className="px-3 py-2"><button className="rounded-md border border-white/20 px-2 py-1 text-xs hover:bg-white/10">Review</button></td></tr>)}</tbody></table></div>
      </section>

      <section className="rounded-xl border border-white/10 bg-[#0f1729] p-4">
        <p className="mb-3 text-sm font-semibold text-white">Fraud Analytics</p>
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="h-64"><ResponsiveContainer width="100%" height="100%"><PieChart><Tooltip content={<CustomTooltip />} /><Pie data={dashboard.fraudTypeAnalytics} dataKey="value" nameKey="label" innerRadius={45} outerRadius={95}>{dashboard.fraudTypeAnalytics.map((_, i) => <Cell key={i} fill={chartPalette[i % chartPalette.length]} />)}</Pie></PieChart></ResponsiveContainer></div>
          <div className="h-64"><ResponsiveContainer width="100%" height="100%"><BarChart data={dashboard.fraudTypeAnalytics}><CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" /><XAxis dataKey="label" style={axisStyle} /><YAxis style={axisStyle} /><Tooltip content={<CustomTooltip />} /><Bar dataKey="value" fill={chartPalette[0]} /></BarChart></ResponsiveContainer></div>
        </div>
        <div className="mt-3 overflow-x-auto rounded-xl border border-white/10"><table className="min-w-full text-sm"><thead className="bg-white/10 text-xs uppercase tracking-wide text-slate-300"><tr><th className="px-3 py-2 text-left">Fraud Type</th><th className="px-3 py-2 text-left">Count</th><th className="px-3 py-2 text-left">Amount Loss</th><th className="px-3 py-2 text-left">Detection Rate</th><th className="px-3 py-2 text-left">Resolution Rate</th></tr></thead><tbody>{dashboard.fraudTypeAnalytics.map((row, idx) => <tr key={row.label} className={idx % 2 ? "bg-white/5" : ""}><td className="px-3 py-2 text-slate-200">{row.label}</td><td className="px-3 py-2 text-slate-300">{row.value}</td><td className="px-3 py-2 text-slate-300">{formatCurrency(row.value * 480)}</td><td className="px-3 py-2 text-slate-300">{(86 - idx * 4).toFixed(1)}%</td><td className="px-3 py-2 text-slate-300">{(74 - idx * 3).toFixed(1)}%</td></tr>)}</tbody></table></div>
      </section>

      <Modal open={Boolean(addBlacklistModal)} title="Add to Blacklist" onCloseAction={() => setAddBlacklistModal(null)}>
        <div className="space-y-3">
          <Input value={blacklistValue} onChange={(event) => setBlacklistValue(event.target.value)} placeholder="IP / domain / payment identifier" />
          <Input value={blacklistReason} onChange={(event) => setBlacklistReason(event.target.value)} placeholder="Reason" />
          <button className="rounded-lg bg-cyan-400 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-cyan-300" onClick={async () => { if (!addBlacklistModal || !blacklistValue.trim()) return; await addToBlacklist(addBlacklistModal, { id: "", value: blacklistValue.trim(), reason: blacklistReason, dateAdded: new Date().toISOString(), status: "Active" }); setBlacklistValue(""); setAddBlacklistModal(null); await mutateBlacklist(); addToast("success", "Blacklist updated"); }}>Save</button>
        </div>
      </Modal>

      <ReportToast toasts={toasts} onDismiss={dismiss} />
    </div>
  );
}
