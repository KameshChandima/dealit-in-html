"use client";

import Link from "next/link";
import { useState } from "react";
import useSWR from "swr";
import { fetchAppeals, updateAppeal } from "@/components/admin/moderation/api";
import { ModerationSubnav } from "@/components/admin/moderation/ModerationSubnav";
import { PriorityBadge } from "@/components/admin/moderation/PriorityBadge";
import { StatusBadge } from "@/components/admin/moderation/StatusBadge";
import { ReportPageHeader } from "@/components/admin/reports/ReportPageHeader";
import { Input, Select } from "@/components/admin/settings/SettingsForm";
import { formatDateTime } from "@/components/admin/moderation/utils";

export default function AppealsPage() {
  const [filters, setFilters] = useState({ search: "", status: "All", type: "All", priority: "All", from: "", to: "", page: 1 });
  const { data, mutate } = useSWR(["appeals", filters], () => fetchAppeals(filters, { page: filters.page, limit: 20, sortBy: "appealDate", sortDirection: "desc" }));

  if (!data) return <div className="rounded-xl border border-white/10 bg-[#0f1729] p-5 text-slate-300">Loading appeals...</div>;

  const pending = data.rows.filter((x) => x.status === "New" || x.status === "UnderReview").length;
  const approvalRate = data.rows.length ? (data.rows.filter((x) => x.status === "Approved").length / data.rows.length) * 100 : 0;

  return (
    <div>
      <ReportPageHeader title="Appeals Management" subtitle="Review user appeals, assign reviewers, and finalize overturn/denial decisions." />
      <ModerationSubnav />

      <section className="mb-4 grid gap-3 md:grid-cols-4">
        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-3"><p className="text-xs text-slate-400">Pending Appeals</p><p className="text-lg font-semibold text-white">{pending}</p></article>
        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-3"><p className="text-xs text-slate-400">Avg Resolution Time</p><p className="text-lg font-semibold text-white">4.8 days</p></article>
        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-3"><p className="text-xs text-slate-400">Approval Rate</p><p className="text-lg font-semibold text-white">{approvalRate.toFixed(1)}%</p></article>
        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-3"><p className="text-xs text-slate-400">Overturn Rate</p><p className="text-lg font-semibold text-white">19.4%</p></article>
      </section>

      <section className="mb-4 rounded-xl border border-white/10 bg-[#0f1729] p-4">
        <div className="grid gap-3 md:grid-cols-4 xl:grid-cols-7">
          <label className="text-xs text-slate-300 xl:col-span-2">Search<Input value={filters.search} onChange={(e) => setFilters((p) => ({ ...p, search: e.target.value, page: 1 }))} /></label>
          <label className="text-xs text-slate-300">Status<Select value={filters.status} onChange={(e) => setFilters((p) => ({ ...p, status: e.target.value, page: 1 }))}><option>All</option><option>New</option><option>UnderReview</option><option>Approved</option><option>Denied</option><option>Overturned</option></Select></label>
          <label className="text-xs text-slate-300">Violation Type<Input value={filters.type} onChange={(e) => setFilters((p) => ({ ...p, type: e.target.value, page: 1 }))} placeholder="Violation ID" /></label>
          <label className="text-xs text-slate-300">Priority<Select value={filters.priority} onChange={(e) => setFilters((p) => ({ ...p, priority: e.target.value, page: 1 }))}><option>All</option><option>High</option><option>Medium</option><option>Low</option></Select></label>
          <label className="text-xs text-slate-300">From<Input type="date" value={filters.from} onChange={(e) => setFilters((p) => ({ ...p, from: e.target.value, page: 1 }))} /></label>
          <label className="text-xs text-slate-300">To<Input type="date" value={filters.to} onChange={(e) => setFilters((p) => ({ ...p, to: e.target.value, page: 1 }))} /></label>
        </div>
        <div className="mt-3 flex gap-2"><button className="rounded-md border border-white/15 px-2 py-1 text-xs hover:bg-white/10" onClick={async () => { await Promise.all(data.rows.map((r) => updateAppeal(r.id, { assignedReviewer: "Alex Johnson" }))); await mutate(); }}>Bulk Assign</button><button className="rounded-md border border-white/15 px-2 py-1 text-xs hover:bg-white/10" onClick={async () => { await Promise.all(data.rows.filter((r) => r.status === "New").map((r) => updateAppeal(r.id, { status: "Denied" }))); await mutate(); }}>Bulk Close Old</button></div>
      </section>

      <section className="rounded-xl border border-white/10 bg-[#0f1729] p-4">
        <div className="overflow-x-auto rounded-xl border border-white/10"><table className="min-w-full text-sm"><thead className="bg-white/10 text-xs uppercase tracking-wide text-slate-300"><tr><th className="px-3 py-2 text-left">Appeal ID</th><th className="px-3 py-2 text-left">User</th><th className="px-3 py-2 text-left">Original Violation</th><th className="px-3 py-2 text-left">Appeal Reason</th><th className="px-3 py-2 text-left">Date</th><th className="px-3 py-2 text-left">Status</th><th className="px-3 py-2 text-left">Priority</th><th className="px-3 py-2 text-left">Actions</th></tr></thead><tbody>{data.rows.map((row, i) => <tr key={row.id} className={i % 2 ? "bg-white/5" : ""}><td className="px-3 py-2 text-slate-200">{row.id}</td><td className="px-3 py-2 text-slate-300">{row.user}</td><td className="px-3 py-2 text-slate-300">{row.originalViolation}</td><td className="px-3 py-2 text-slate-300">{row.reason}</td><td className="px-3 py-2 text-slate-300">{formatDateTime(row.appealDate)}</td><td className="px-3 py-2"><StatusBadge status={row.status} /></td><td className="px-3 py-2"><PriorityBadge priority={row.priority} /></td><td className="px-3 py-2"><div className="flex gap-1"><Link href={`/admin/moderation/appeals/${row.id}`} className="rounded-md border border-white/20 px-2 py-1 text-xs hover:bg-white/10">View</Link><button className="rounded-md border border-emerald-500/40 px-2 py-1 text-xs text-emerald-200 hover:bg-emerald-500/15" onClick={async () => { await updateAppeal(row.id, { status: "Approved" }); await mutate(); }}>Approve</button><button className="rounded-md border border-rose-500/40 px-2 py-1 text-xs text-rose-200 hover:bg-rose-500/15" onClick={async () => { await updateAppeal(row.id, { status: "Denied" }); await mutate(); }}>Deny</button><button className="rounded-md border border-white/20 px-2 py-1 text-xs hover:bg-white/10">Assign</button></div></td></tr>)}</tbody></table></div>
      </section>
    </div>
  );
}
