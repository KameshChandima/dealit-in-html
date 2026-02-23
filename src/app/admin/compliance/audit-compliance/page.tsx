"use client";

import { useState } from "react";
import useSWR from "swr";
import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { fetchAuditComplianceData } from "@/components/admin/moderation/api";
import { ComplianceSubnav } from "@/components/admin/moderation/ComplianceSubnav";
import { ComplianceChecklist } from "@/components/admin/moderation/ComplianceChecklist";
import { ReportPageHeader } from "@/components/admin/reports/ReportPageHeader";
import { Input, Select } from "@/components/admin/settings/SettingsForm";
import { exportReportAsPdf } from "@/components/admin/moderation/reportUtils";
import { defaultDateRange, formatDateTime } from "@/components/admin/moderation/utils";

export default function AuditCompliancePage() {
  const initialRange = defaultDateRange(30);
  const [reportType, setReportType] = useState("GDPR Compliance Report");
  const [from, setFrom] = useState(initialRange.from);
  const [to, setTo] = useState(initialRange.to);

  const { data } = useSWR("audit-compliance-data", fetchAuditComplianceData);

  if (!data) return <div className="rounded-xl border border-white/10 bg-[#0f1729] p-5 text-slate-300">Loading audit compliance data...</div>;

  const overallScore = Math.round(data.scoreBreakdown.reduce((s, x) => s + x.value, 0) / data.scoreBreakdown.length);

  return (
    <div>
      <ReportPageHeader title="Audit & Compliance Reports" subtitle="Generate compliance reports, track audit findings, and manage remediation checklists." />
      <ComplianceSubnav />

      <section className="mb-4 rounded-xl border border-white/10 bg-[#0f1729] p-4">
        <p className="mb-2 text-sm font-semibold text-white">Report Generator</p>
        <div className="grid gap-3 md:grid-cols-4">
          <label className="text-xs text-slate-300">Report Type<Select value={reportType} onChange={(e) => setReportType(e.target.value)}>{data.templates.map((t) => <option key={t}>{t}</option>)}</Select></label>
          <label className="text-xs text-slate-300">From<Input type="date" value={from} onChange={(e) => setFrom(e.target.value)} /></label>
          <label className="text-xs text-slate-300">To<Input type="date" value={to} onChange={(e) => setTo(e.target.value)} /></label>
          <div className="flex items-end gap-2"><button className="rounded-md border border-white/20 px-3 py-2 text-xs hover:bg-white/10">Generate</button><button className="rounded-md border border-cyan-500/40 px-3 py-2 text-xs text-cyan-200 hover:bg-cyan-500/15" onClick={() => exportReportAsPdf(reportType, [`Range: ${from} to ${to}`, "Executive Summary", "Detailed Findings"])}>Download PDF</button><button className="rounded-md border border-white/20 px-3 py-2 text-xs hover:bg-white/10">Email</button></div>
        </div>
        <div className="mt-3 flex flex-wrap gap-3 text-xs text-slate-300"><label className="flex items-center gap-2"><input type="checkbox" defaultChecked />Executive Summary</label><label className="flex items-center gap-2"><input type="checkbox" defaultChecked />Detailed Findings</label><label className="flex items-center gap-2"><input type="checkbox" defaultChecked />Non-Compliances</label><label className="flex items-center gap-2"><input type="checkbox" defaultChecked />Recommendations</label><label className="flex items-center gap-2"><input type="checkbox" defaultChecked />Action Items</label></div>
      </section>

      <section className="mb-4 grid gap-4 lg:grid-cols-2">
        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-4"><p className="mb-2 text-sm font-semibold text-white">Compliance Audit Schedule</p><div className="space-y-2 text-sm">{data.schedule.map((s, i) => <div key={i} className="rounded-lg border border-white/10 bg-white/5 p-2 text-slate-300">{formatDateTime(s.date)} • {s.audit}</div>)}</div><button className="mt-3 rounded-md border border-white/20 px-3 py-1.5 text-xs hover:bg-white/10">Schedule New Audit</button></article>
        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-4"><p className="mb-2 text-sm font-semibold text-white">Compliance Metrics</p><p className="text-sm text-slate-300">Overall score: {overallScore}%</p><p className="text-sm text-slate-300">Risk assessment: {overallScore > 85 ? "Low" : overallScore > 70 ? "Medium" : "High"}</p><div className="h-48 mt-2"><ResponsiveContainer width="100%" height="100%"><BarChart data={data.scoreBreakdown}><CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" /><XAxis dataKey="label" stroke="#94a3b8" /><YAxis stroke="#94a3b8" /><Tooltip /><Bar dataKey="value" fill="#06b6d4" /></BarChart></ResponsiveContainer></div></article>
      </section>

      <section className="mb-4 rounded-xl border border-white/10 bg-[#0f1729] p-4">
        <p className="mb-2 text-sm font-semibold text-white">Audit Findings</p>
        <div className="overflow-x-auto rounded-xl border border-white/10"><table className="min-w-full text-sm"><thead className="bg-white/10 text-xs uppercase tracking-wide text-slate-300"><tr><th className="px-3 py-2 text-left">Finding Date</th><th className="px-3 py-2 text-left">Finding Type</th><th className="px-3 py-2 text-left">Severity</th><th className="px-3 py-2 text-left">Status</th><th className="px-3 py-2 text-left">Resolution Date</th><th className="px-3 py-2 text-left">Auditor</th><th className="px-3 py-2 text-left">Actions</th></tr></thead><tbody>{data.findings.map((f, i) => <tr key={f.id} className={i % 2 ? "bg-white/5" : ""}><td className="px-3 py-2 text-slate-300">{formatDateTime(f.findingDate)}</td><td className="px-3 py-2 text-slate-200">{f.findingType}</td><td className="px-3 py-2 text-slate-300">{f.severity}</td><td className="px-3 py-2 text-slate-300">{f.status}</td><td className="px-3 py-2 text-slate-300">{f.resolutionDate === "-" ? "-" : formatDateTime(f.resolutionDate)}</td><td className="px-3 py-2 text-slate-300">{f.auditor}</td><td className="px-3 py-2"><button className="rounded-md border border-white/20 px-2 py-1 text-xs hover:bg-white/10">View</button> <button className="rounded-md border border-emerald-500/40 px-2 py-1 text-xs text-emerald-200 hover:bg-emerald-500/15">Mark Resolved</button></td></tr>)}</tbody></table></div>
      </section>

      <section className="mb-4 grid gap-4 lg:grid-cols-2">
        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-4"><p className="mb-2 text-sm font-semibold text-white">Compliance Checklist</p><ComplianceChecklist items={data.checklist} /></article>
        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-4"><p className="mb-2 text-sm font-semibold text-white">Non-Compliance Issues</p><div className="overflow-x-auto rounded-xl border border-white/10"><table className="min-w-full text-xs"><thead className="bg-white/10 text-slate-300"><tr><th className="px-2 py-2 text-left">Issue</th><th className="px-2 py-2 text-left">Severity</th><th className="px-2 py-2 text-left">Action</th><th className="px-2 py-2 text-left">Deadline</th><th className="px-2 py-2 text-left">Owner</th><th className="px-2 py-2 text-left">Status</th></tr></thead><tbody>{data.nonCompliance.map((n, i) => <tr key={i} className={i % 2 ? "bg-white/5" : ""}><td className="px-2 py-2 text-slate-200">{n.issue}</td><td className="px-2 py-2 text-slate-300">{n.severity}</td><td className="px-2 py-2 text-slate-300">{n.action}</td><td className="px-2 py-2 text-slate-300">{formatDateTime(n.deadline)}</td><td className="px-2 py-2 text-slate-300">{n.owner}</td><td className="px-2 py-2 text-slate-300">{n.status}</td></tr>)}</tbody></table></div></article>
      </section>

      <section className="rounded-xl border border-white/10 bg-[#0f1729] p-4"><p className="mb-2 text-sm font-semibold text-white">Compliance Trend</p><div className="h-52"><ResponsiveContainer width="100%" height="100%"><LineChart data={data.trend}><CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" /><XAxis dataKey="label" stroke="#94a3b8" /><YAxis stroke="#94a3b8" /><Tooltip /><Line dataKey="score" stroke="#22c55e" /></LineChart></ResponsiveContainer></div></section>
    </div>
  );
}
