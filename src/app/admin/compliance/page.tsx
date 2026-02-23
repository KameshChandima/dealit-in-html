"use client";

import Link from "next/link";
import useSWR from "swr";
import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid } from "recharts";
import { fetchComplianceDashboard } from "@/components/admin/moderation/api";
import { ComplianceSubnav } from "@/components/admin/moderation/ComplianceSubnav";
import { ComplianceChecklist } from "@/components/admin/moderation/ComplianceChecklist";
import { ModerationCard } from "@/components/admin/moderation/ModerationCard";
import { StatusBadge } from "@/components/admin/moderation/StatusBadge";
import { ReportPageHeader } from "@/components/admin/reports/ReportPageHeader";
import { calculateComplianceScore, complianceTone, formatDateTime } from "@/components/admin/moderation/utils";

export default function ComplianceDashboardPage() {
  const { data } = useSWR("compliance-dashboard", fetchComplianceDashboard);

  if (!data) return <div className="rounded-xl border border-white/10 bg-[#0f1729] p-5 text-slate-300">Loading compliance dashboard...</div>;

  const score = calculateComplianceScore(data.statuses);
  const tone = complianceTone(score);

  return (
    <div>
      <ReportPageHeader title="Compliance Dashboard" subtitle="Track GDPR, age verification, legal holds, and regulatory readiness across platform operations." actions={<div className="flex items-center gap-2"><span className="text-sm text-slate-300">Score: {score}%</span><StatusBadge status={tone} /></div>} />
      <ComplianceSubnav />

      <section className="mb-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {data.statuses.map((s) => (
          <ModerationCard key={s.area} title={s.area} value={`${s.score}%`} hint={`Last review ${formatDateTime(s.lastReview)}`} tone={s.status === "Red" ? "alert" : s.status === "Green" ? "success" : "default"} action={<Link href={s.area === "GDPR" ? "/admin/compliance/gdpr" : s.area === "Data Requests" ? "/admin/compliance/data-requests" : s.area === "Age Verification" ? "/admin/compliance/age-verification" : s.area === "Legal Holds" ? "/admin/compliance/legal-holds" : "/admin/compliance/audit-compliance"} className="text-xs text-cyan-200 hover:text-cyan-100">Navigate</Link>} />
        ))}
      </section>

      <section className="mb-4 grid gap-4 lg:grid-cols-2">
        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-4"><p className="mb-2 text-sm font-semibold text-white">Compliance Calendar</p><div className="space-y-2 text-sm">{data.calendar.map((entry, i) => <div key={i} className="rounded-lg border border-white/10 bg-white/5 p-2 text-slate-300">{formatDateTime(entry.date)} • {entry.event}</div>)}</div></article>
        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-4"><p className="mb-2 text-sm font-semibold text-white">Compliance Checklist</p><ComplianceChecklist items={data.checklist.map((c, i) => ({ id: `c-${i}`, label: c.label, done: c.done, overdue: c.overdue }))} /></article>
      </section>

      <section className="mb-4 rounded-xl border border-white/10 bg-[#0f1729] p-4">
        <p className="mb-2 text-sm font-semibold text-white">Compliance Trend</p>
        <div className="h-56"><ResponsiveContainer width="100%" height="100%"><LineChart data={data.statuses.map((s, i) => ({ label: s.area, score: s.score + (i % 2 ? 2 : -1) }))}><CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" /><XAxis dataKey="label" stroke="#94a3b8" /><YAxis stroke="#94a3b8" /><Tooltip /><Line type="monotone" dataKey="score" stroke="#06b6d4" /></LineChart></ResponsiveContainer></div>
      </section>

      <section className="mb-4 rounded-xl border border-white/10 bg-[#0f1729] p-4">
        <p className="mb-2 text-sm font-semibold text-white">Recent Compliance Activities</p>
        <div className="overflow-x-auto rounded-xl border border-white/10"><table className="min-w-full text-sm"><thead className="bg-white/10 text-xs uppercase tracking-wide text-slate-300"><tr><th className="px-3 py-2 text-left">Date</th><th className="px-3 py-2 text-left">Moderator</th><th className="px-3 py-2 text-left">Action</th><th className="px-3 py-2 text-left">Target</th><th className="px-3 py-2 text-left">Status</th></tr></thead><tbody>{data.activities.map((a, i) => <tr key={i} className={i % 2 ? "bg-white/5" : ""}><td className="px-3 py-2 text-slate-300">{formatDateTime(a.actionDate)}</td><td className="px-3 py-2 text-slate-300">{a.moderator}</td><td className="px-3 py-2 text-slate-200">{a.type}</td><td className="px-3 py-2 text-slate-300">{a.targetId}</td><td className="px-3 py-2"><StatusBadge status={a.result} /></td></tr>)}</tbody></table></div>
      </section>

      <section className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        <Link href="/admin/compliance/gdpr" className="rounded-lg border border-white/10 bg-[#0f1729] px-3 py-2 text-sm text-slate-200 hover:bg-white/5">GDPR Management</Link>
        <Link href="/admin/compliance/data-requests" className="rounded-lg border border-white/10 bg-[#0f1729] px-3 py-2 text-sm text-slate-200 hover:bg-white/5">Data Subject Requests</Link>
        <Link href="/admin/compliance/audit-compliance" className="rounded-lg border border-white/10 bg-[#0f1729] px-3 py-2 text-sm text-slate-200 hover:bg-white/5">Audit Compliance</Link>
        <Link href="/admin/compliance/age-verification" className="rounded-lg border border-white/10 bg-[#0f1729] px-3 py-2 text-sm text-slate-200 hover:bg-white/5">Age Verification</Link>
        <Link href="/admin/compliance/legal-holds" className="rounded-lg border border-white/10 bg-[#0f1729] px-3 py-2 text-sm text-slate-200 hover:bg-white/5">Legal Holds</Link>
      </section>
    </div>
  );
}
