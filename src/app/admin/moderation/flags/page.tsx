"use client";

import { useState } from "react";
import useSWR from "swr";
import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { fetchFlags, updateFlag } from "@/components/admin/moderation/api";
import { ModerationSubnav } from "@/components/admin/moderation/ModerationSubnav";
import { StatusBadge } from "@/components/admin/moderation/StatusBadge";
import { ReportPageHeader } from "@/components/admin/reports/ReportPageHeader";
import { Input, Select } from "@/components/admin/settings/SettingsForm";
import { formatDateTime } from "@/components/admin/moderation/utils";

export default function ContentFlagsPage() {
  const [filters, setFilters] = useState({ search: "", status: "All", type: "All", reason: "All", from: "", to: "", page: 1 });
  const { data, mutate } = useSWR(["flags", filters], () => fetchFlags(filters, { page: filters.page, limit: 20, sortBy: "flagDate", sortDirection: "desc" }));

  if (!data) return <div className="rounded-xl border border-white/10 bg-[#0f1729] p-5 text-slate-300">Loading flags...</div>;

  const reasonChart = ["Offensive Language", "Prohibited Items", "Fraud", "Spam", "Copyright", "Other"].map((reason) => ({ reason, count: data.rows.filter((r) => r.reason === reason).length }));
  const trend = Array.from({ length: 12 }, (_, i) => ({ day: `D${i + 1}`, flags: 8 + (i % 5) * 3 }));
  const falseRate = data.rows.length ? (data.rows.filter((r) => r.status === "Resolved" && r.actionTaken === "Pending").length / data.rows.length) * 100 : 0;

  return (
    <div>
      <ReportPageHeader title="Content Flags" subtitle="Monitor auto/manual flags, resolve false positives, and escalate violations." />
      <ModerationSubnav />

      <section className="mb-4 rounded-xl border border-white/10 bg-[#0f1729] p-4">
        <div className="grid gap-3 md:grid-cols-4 xl:grid-cols-7">
          <label className="text-xs text-slate-300 xl:col-span-2">Search<Input value={filters.search} onChange={(e) => setFilters((p) => ({ ...p, search: e.target.value, page: 1 }))} /></label>
          <label className="text-xs text-slate-300">Flag Type<Select value={filters.type} onChange={(e) => setFilters((p) => ({ ...p, type: e.target.value, page: 1 }))}><option>All</option><option>Auto</option><option>Manual</option></Select></label>
          <label className="text-xs text-slate-300">Reason<Select value={filters.reason} onChange={(e) => setFilters((p) => ({ ...p, reason: e.target.value, page: 1 }))}><option>All</option><option>Fraud</option><option>Spam</option><option>Prohibited Items</option><option>Copyright</option></Select></label>
          <label className="text-xs text-slate-300">Status<Select value={filters.status} onChange={(e) => setFilters((p) => ({ ...p, status: e.target.value, page: 1 }))}><option>All</option><option>Flagged</option><option>Reviewed</option><option>Resolved</option></Select></label>
          <label className="text-xs text-slate-300">From<Input type="date" value={filters.from} onChange={(e) => setFilters((p) => ({ ...p, from: e.target.value, page: 1 }))} /></label>
          <label className="text-xs text-slate-300">To<Input type="date" value={filters.to} onChange={(e) => setFilters((p) => ({ ...p, to: e.target.value, page: 1 }))} /></label>
        </div>
        <div className="mt-3 flex gap-2"><button className="rounded-md border border-white/15 px-2 py-1 text-xs hover:bg-white/10" onClick={async () => { await Promise.all(data.rows.map((r) => updateFlag(r.id, { status: "Resolved" }))); await mutate(); }}>Bulk Resolve</button><button className="rounded-md border border-rose-500/40 px-2 py-1 text-xs text-rose-200 hover:bg-rose-500/15">Bulk Delete</button></div>
      </section>

      <section className="mb-4 rounded-xl border border-white/10 bg-[#0f1729] p-4">
        <div className="overflow-x-auto rounded-xl border border-white/10"><table className="min-w-full text-sm"><thead className="bg-white/10 text-xs uppercase tracking-wide text-slate-300"><tr><th className="px-3 py-2 text-left">Flag ID</th><th className="px-3 py-2 text-left">Content</th><th className="px-3 py-2 text-left">Type</th><th className="px-3 py-2 text-left">Reason</th><th className="px-3 py-2 text-left">Date</th><th className="px-3 py-2 text-left">Status</th><th className="px-3 py-2 text-left">Action Taken</th><th className="px-3 py-2 text-left">Actions</th></tr></thead><tbody>{data.rows.map((row, i) => <tr key={row.id} className={i % 2 ? "bg-white/5" : ""}><td className="px-3 py-2 text-slate-200">{row.id}</td><td className="px-3 py-2 text-slate-300">{row.content}</td><td className="px-3 py-2 text-slate-300">{row.flagType}</td><td className="px-3 py-2 text-slate-300">{row.reason}</td><td className="px-3 py-2 text-slate-300">{formatDateTime(row.flagDate)}</td><td className="px-3 py-2"><StatusBadge status={row.status} /></td><td className="px-3 py-2 text-slate-300">{row.actionTaken}</td><td className="px-3 py-2"><div className="flex gap-1"><button className="rounded-md border border-white/20 px-2 py-1 text-xs hover:bg-white/10">View</button><button className="rounded-md border border-emerald-500/40 px-2 py-1 text-xs text-emerald-200 hover:bg-emerald-500/15" onClick={async () => { await updateFlag(row.id, { status: "Resolved" }); await mutate(); }}>Resolve</button><button className="rounded-md border border-orange-500/40 px-2 py-1 text-xs text-orange-200 hover:bg-orange-500/15">Take Action</button></div></td></tr>)}</tbody></table></div>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-4"><p className="mb-2 text-sm font-semibold text-white">Most Common Flag Reasons</p><div className="h-56"><ResponsiveContainer width="100%" height="100%"><BarChart data={reasonChart}><CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" /><XAxis dataKey="reason" stroke="#94a3b8" /><YAxis stroke="#94a3b8" /><Tooltip /><Bar dataKey="count" fill="#0ea5e9" /></BarChart></ResponsiveContainer></div></article>
        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-4"><p className="mb-2 text-sm font-semibold text-white">Flags Over Time</p><div className="h-56"><ResponsiveContainer width="100%" height="100%"><LineChart data={trend}><CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" /><XAxis dataKey="day" stroke="#94a3b8" /><YAxis stroke="#94a3b8" /><Tooltip /><Line dataKey="flags" stroke="#22c55e" /></LineChart></ResponsiveContainer></div><p className="mt-2 text-xs text-slate-400">False flag rate: {falseRate.toFixed(1)}%</p></article>
      </section>
    </div>
  );
}
