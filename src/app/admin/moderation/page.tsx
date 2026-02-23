"use client";

import Link from "next/link";
import useSWR from "swr";
import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { fetchModerationDashboard } from "@/components/admin/moderation/api";
import { ModerationSubnav } from "@/components/admin/moderation/ModerationSubnav";
import { ModerationCard } from "@/components/admin/moderation/ModerationCard";
import { PriorityBadge } from "@/components/admin/moderation/PriorityBadge";
import { StatusBadge } from "@/components/admin/moderation/StatusBadge";
import { calculateComplianceScore, complianceTone, formatDateTime, formatPercent } from "@/components/admin/moderation/utils";
import { Select } from "@/components/admin/settings/SettingsForm";
import { ReportPageHeader } from "@/components/admin/reports/ReportPageHeader";

export default function ModerationDashboardPage() {
  const { data } = useSWR("moderation-dashboard", fetchModerationDashboard);

  if (!data) return <div className="rounded-xl border border-white/10 bg-[#0f1729] p-5 text-slate-300">Loading moderation dashboard...</div>;

  const score = calculateComplianceScore(data.compliance);
  const tone = complianceTone(score);

  return (
    <div>
      <ReportPageHeader
        title="Moderation Dashboard"
        subtitle="Triage reports, enforce policy, and track compliance-critical moderation outcomes."
        actions={
          <div className="flex items-center gap-2">
            <Select defaultValue="Today" className="min-w-32"><option>Today</option><option>This Week</option><option>This Month</option></Select>
            <Link href="/admin/moderation/reported-content" className="rounded-lg bg-cyan-400 px-3 py-2 text-sm font-semibold text-slate-950 hover:bg-cyan-300">View All Reports</Link>
          </div>
        }
      />
      <ModerationSubnav />

      {data.pendingReports > 0 && (
        <div className="mb-4 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-sm text-rose-100">
          Urgent alerts: {data.pendingReports} pending reports require review.
        </div>
      )}

      <section className="mb-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        <ModerationCard title="Pending Reports" value={String(data.pendingReports)} hint="Awaiting review" tone={data.pendingReports > 0 ? "alert" : "default"} action={<Link href="/admin/moderation/reported-content" className="text-xs text-cyan-200 hover:text-cyan-100">Go to Reports</Link>} />
        <ModerationCard title="Active Violations" value={String(data.activeViolations)} hint="Trend +8% this week" action={<Link href="/admin/moderation/user-violations" className="text-xs text-cyan-200 hover:text-cyan-100">Go to Violations</Link>} />
        <ModerationCard title="Appeal Cases" value={String(data.pendingAppeals)} hint="Pending appeal reviews" action={<Link href="/admin/moderation/appeals" className="text-xs text-cyan-200 hover:text-cyan-100">Go to Appeals</Link>} />
        <ModerationCard title="Banned Users" value={String(data.bannedUsers)} hint="Active suspensions + bans" action={<Link href="/admin/moderation/banned-users" className="text-xs text-cyan-200 hover:text-cyan-100">Go to Banned Users</Link>} />
        <ModerationCard title="Content Flags" value={String(data.flaggedCount)} hint={`Resolution rate ${formatPercent(data.actionRate)}`} action={<Link href="/admin/moderation/flags" className="text-xs text-cyan-200 hover:text-cyan-100">Go to Flags</Link>} />
        <ModerationCard title="Compliance Status" value={`${score}%`} hint={tone === "Green" ? "Healthy" : tone === "Yellow" ? "Needs attention" : "Critical"} tone={tone === "Green" ? "success" : tone === "Red" ? "alert" : "default"} action={<Link href="/admin/compliance" className="text-xs text-cyan-200 hover:text-cyan-100">Open Compliance</Link>} />
      </section>

      <section className="mb-4 rounded-xl border border-white/10 bg-[#0f1729] p-4">
        <p className="mb-3 text-sm font-semibold text-white">Moderation Queue Overview</p>
        <div className="overflow-x-auto rounded-xl border border-white/10">
          <table className="min-w-full text-sm">
            <thead className="bg-white/10 text-xs uppercase tracking-wide text-slate-300"><tr><th className="px-3 py-2 text-left">Type</th><th className="px-3 py-2 text-left">Item/User</th><th className="px-3 py-2 text-left">Status</th><th className="px-3 py-2 text-left">Submitted</th><th className="px-3 py-2 text-left">Priority</th><th className="px-3 py-2 text-left">Actions</th></tr></thead>
            <tbody>{data.queue.map((q, i) => <tr key={q.id} className={i % 2 ? "bg-white/5" : ""}><td className="px-3 py-2 text-slate-200">{q.type}</td><td className="px-3 py-2 text-slate-300">{q.item}</td><td className="px-3 py-2"><StatusBadge status={q.status} /></td><td className="px-3 py-2 text-slate-300">{formatDateTime(q.submittedDate)}</td><td className="px-3 py-2"><PriorityBadge priority={q.priority} /></td><td className="px-3 py-2"><button className="rounded-md border border-white/20 px-2 py-1 text-xs hover:bg-white/10">Review</button></td></tr>)}</tbody>
          </table>
        </div>
      </section>

      <section className="mb-4 grid gap-4 lg:grid-cols-2">
        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-4"><p className="mb-2 text-sm font-semibold text-white">Reports Received</p><div className="h-56"><ResponsiveContainer width="100%" height="100%"><BarChart data={data.trends}><CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" /><XAxis dataKey="label" stroke="#94a3b8" /><YAxis stroke="#94a3b8" /><Tooltip /><Bar dataKey="reports" fill="#06b6d4" /></BarChart></ResponsiveContainer></div></article>
        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-4"><p className="mb-2 text-sm font-semibold text-white">Resolution & Overturn Rate</p><div className="h-56"><ResponsiveContainer width="100%" height="100%"><LineChart data={data.trends}><CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" /><XAxis dataKey="label" stroke="#94a3b8" /><YAxis stroke="#94a3b8" /><Tooltip /><Line type="monotone" dataKey="resolvedRate" stroke="#22c55e" /><Line type="monotone" dataKey="overturnRate" stroke="#f59e0b" /></LineChart></ResponsiveContainer></div></article>
      </section>

      <section className="mb-4 rounded-xl border border-white/10 bg-[#0f1729] p-4">
        <p className="mb-3 text-sm font-semibold text-white">Recent Moderation Actions</p>
        <div className="overflow-x-auto rounded-xl border border-white/10"><table className="min-w-full text-sm"><thead className="bg-white/10 text-xs uppercase tracking-wide text-slate-300"><tr><th className="px-3 py-2 text-left">Date</th><th className="px-3 py-2 text-left">Moderator</th><th className="px-3 py-2 text-left">Action</th><th className="px-3 py-2 text-left">Item</th><th className="px-3 py-2 text-left">Details</th><th className="px-3 py-2 text-left">Status</th></tr></thead><tbody>{data.recentActions.map((a, i) => <tr key={`${a.targetId}-${i}`} className={i % 2 ? "bg-white/5" : ""}><td className="px-3 py-2 text-slate-300">{formatDateTime(a.actionDate)}</td><td className="px-3 py-2 text-slate-300">{a.moderator}</td><td className="px-3 py-2 text-slate-200">{a.type}</td><td className="px-3 py-2 text-slate-300">{a.targetId}</td><td className="px-3 py-2 text-slate-300">{a.details}</td><td className="px-3 py-2"><StatusBadge status={a.result} /></td></tr>)}</tbody></table></div>
      </section>

      <section className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        <Link href="/admin/moderation/reported-content" className="rounded-lg border border-white/10 bg-[#0f1729] px-3 py-2 text-sm text-slate-200 hover:bg-white/5">Reported Content</Link>
        <Link href="/admin/moderation/user-violations" className="rounded-lg border border-white/10 bg-[#0f1729] px-3 py-2 text-sm text-slate-200 hover:bg-white/5">User Violations</Link>
        <Link href="/admin/moderation/appeals" className="rounded-lg border border-white/10 bg-[#0f1729] px-3 py-2 text-sm text-slate-200 hover:bg-white/5">Appeals</Link>
        <Link href="/admin/moderation/banned-users" className="rounded-lg border border-white/10 bg-[#0f1729] px-3 py-2 text-sm text-slate-200 hover:bg-white/5">Banned Users</Link>
        <Link href="/admin/moderation/content-filter" className="rounded-lg border border-white/10 bg-[#0f1729] px-3 py-2 text-sm text-slate-200 hover:bg-white/5">Content Filters</Link>
        <Link href="/admin/moderation/policies" className="rounded-lg border border-white/10 bg-[#0f1729] px-3 py-2 text-sm text-slate-200 hover:bg-white/5">Community Guidelines</Link>
        <Link href="/admin/compliance/gdpr" className="rounded-lg border border-white/10 bg-[#0f1729] px-3 py-2 text-sm text-slate-200 hover:bg-white/5">GDPR Management</Link>
        <Link href="/admin/compliance/audit-compliance" className="rounded-lg border border-white/10 bg-[#0f1729] px-3 py-2 text-sm text-slate-200 hover:bg-white/5">Compliance Reports</Link>
      </section>
    </div>
  );
}
