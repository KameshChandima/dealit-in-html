"use client";

import { useState } from "react";
import useSWR from "swr";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { fetchBannedUsers, updateBannedUser } from "@/components/admin/moderation/api";
import { ModerationSubnav } from "@/components/admin/moderation/ModerationSubnav";
import { StatusBadge } from "@/components/admin/moderation/StatusBadge";
import { ReportPageHeader } from "@/components/admin/reports/ReportPageHeader";
import { Input, Select } from "@/components/admin/settings/SettingsForm";
import { Modal } from "@/components/admin/settings/Modal";
import { formatDateTime, futureIsoDate } from "@/components/admin/moderation/utils";

export default function BannedUsersPage() {
  const [filters, setFilters] = useState({ search: "", status: "All", type: "All", reason: "All", priority: "All", from: "", to: "", page: 1 });
  const [selected, setSelected] = useState<string[]>([]);
  const [detailId, setDetailId] = useState<string | null>(null);
  const { data, mutate } = useSWR(["banned-users", filters], () => fetchBannedUsers(filters, { page: filters.page, limit: 20, sortBy: "banDate", sortDirection: "desc" }));

  if (!data) return <div className="rounded-xl border border-white/10 bg-[#0f1729] p-5 text-slate-300">Loading banned users...</div>;

  const active = data.rows.filter((x) => x.status === "Active").length;
  const reasonChart = ["Offensive Language", "Prohibited Items", "Fraud", "Spam", "Copyright", "Other"].map((reason) => ({ reason, count: data.rows.filter((r) => r.reason === reason).length }));
  const detail = data.rows.find((r) => r.id === detailId) ?? null;

  return (
    <div>
      <ReportPageHeader title="Banned & Suspended Users" subtitle="Manage active bans, review appeals, and apply bulk lift/extension actions." />
      <ModerationSubnav />

      <section className="mb-4 grid gap-3 md:grid-cols-4">
        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-3"><p className="text-xs text-slate-400">Total Banned Users</p><p className="text-lg font-semibold text-white">{data.total}</p></article>
        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-3"><p className="text-xs text-slate-400">Active Bans</p><p className="text-lg font-semibold text-white">{active}</p></article>
        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-3"><p className="text-xs text-slate-400">Ban Appeal Rate</p><p className="text-lg font-semibold text-white">29.6%</p></article>
        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-3"><p className="text-xs text-slate-400">Reinstatement Rate</p><p className="text-lg font-semibold text-white">12.4%</p></article>
      </section>

      <section className="mb-4 rounded-xl border border-white/10 bg-[#0f1729] p-4">
        <div className="grid gap-3 md:grid-cols-4 xl:grid-cols-8">
          <label className="text-xs text-slate-300 xl:col-span-2">Search<Input value={filters.search} onChange={(e) => setFilters((p) => ({ ...p, search: e.target.value, page: 1 }))} /></label>
          <label className="text-xs text-slate-300">Ban Type<Select value={filters.type} onChange={(e) => setFilters((p) => ({ ...p, type: e.target.value, page: 1 }))}><option>All</option><option>Temporary</option><option>Permanent</option></Select></label>
          <label className="text-xs text-slate-300">Reason<Select value={filters.reason} onChange={(e) => setFilters((p) => ({ ...p, reason: e.target.value, page: 1 }))}><option>All</option><option>Fraud</option><option>Spam</option><option>Prohibited Items</option></Select></label>
          <label className="text-xs text-slate-300">Status<Select value={filters.status} onChange={(e) => setFilters((p) => ({ ...p, status: e.target.value, page: 1 }))}><option>All</option><option>Active</option><option>Expired</option><option>Appealed</option></Select></label>
          <label className="text-xs text-slate-300">Severity<Select value={filters.priority} onChange={(e) => setFilters((p) => ({ ...p, priority: e.target.value, page: 1 }))}><option>All</option><option>High</option><option>Medium</option><option>Low</option></Select></label>
          <label className="text-xs text-slate-300">From<Input type="date" value={filters.from} onChange={(e) => setFilters((p) => ({ ...p, from: e.target.value, page: 1 }))} /></label>
          <label className="text-xs text-slate-300">To<Input type="date" value={filters.to} onChange={(e) => setFilters((p) => ({ ...p, to: e.target.value, page: 1 }))} /></label>
        </div>
        <div className="mt-3 flex gap-2"><button className="rounded-md border border-emerald-500/40 px-2 py-1 text-xs text-emerald-200 hover:bg-emerald-500/15" onClick={async () => { await Promise.all(selected.map((id) => updateBannedUser(id, { status: "Expired" }))); setSelected([]); await mutate(); }}>Bulk Lift</button><button className="rounded-md border border-cyan-500/40 px-2 py-1 text-xs text-cyan-200 hover:bg-cyan-500/15" onClick={async () => { await Promise.all(selected.map((id) => updateBannedUser(id, { liftDate: futureIsoDate(14) }))); await mutate(); }}>Bulk Extend</button></div>
      </section>

      <section className="mb-4 rounded-xl border border-white/10 bg-[#0f1729] p-4">
        <div className="overflow-x-auto rounded-xl border border-white/10"><table className="min-w-full text-sm"><thead className="bg-white/10 text-xs uppercase tracking-wide text-slate-300"><tr><th className="px-3 py-2 text-left"><input type="checkbox" checked={data.rows.length > 0 && data.rows.every((r) => selected.includes(r.id))} onChange={(e) => setSelected(e.target.checked ? data.rows.map((r) => r.id) : [])} /></th><th className="px-3 py-2 text-left">User</th><th className="px-3 py-2 text-left">Ban Type</th><th className="px-3 py-2 text-left">Reason</th><th className="px-3 py-2 text-left">Ban Date</th><th className="px-3 py-2 text-left">Lift Date</th><th className="px-3 py-2 text-left">Status</th><th className="px-3 py-2 text-left">Actions</th></tr></thead><tbody>{data.rows.map((row, i) => <tr key={row.id} className={i % 2 ? "bg-white/5" : ""}><td className="px-3 py-2"><input type="checkbox" checked={selected.includes(row.id)} onChange={() => setSelected((p) => p.includes(row.id) ? p.filter((x) => x !== row.id) : [...p, row.id])} /></td><td className="px-3 py-2 text-slate-300">{row.user}</td><td className="px-3 py-2 text-slate-300">{row.type}</td><td className="px-3 py-2 text-slate-300">{row.reason}</td><td className="px-3 py-2 text-slate-300">{formatDateTime(row.banDate)}</td><td className="px-3 py-2 text-slate-300">{row.liftDate ? formatDateTime(row.liftDate) : "-"}</td><td className="px-3 py-2"><StatusBadge status={row.status} /></td><td className="px-3 py-2"><div className="flex gap-1"><button className="rounded-md border border-white/20 px-2 py-1 text-xs hover:bg-white/10" onClick={() => setDetailId(row.id)}>View</button><button className="rounded-md border border-emerald-500/40 px-2 py-1 text-xs text-emerald-200 hover:bg-emerald-500/15" onClick={async () => { await updateBannedUser(row.id, { status: "Expired" }); await mutate(); }}>Lift</button><button className="rounded-md border border-cyan-500/40 px-2 py-1 text-xs text-cyan-200 hover:bg-cyan-500/15" onClick={async () => { await updateBannedUser(row.id, { liftDate: futureIsoDate(7) }); await mutate(); }}>Extend</button></div></td></tr>)}</tbody></table></div>
      </section>

      <section className="rounded-xl border border-white/10 bg-[#0f1729] p-4"><p className="mb-2 text-sm font-semibold text-white">Most Common Ban Reasons</p><div className="h-56"><ResponsiveContainer width="100%" height="100%"><BarChart data={reasonChart}><CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" /><XAxis dataKey="reason" stroke="#94a3b8" /><YAxis stroke="#94a3b8" /><Tooltip /><Bar dataKey="count" fill="#ef4444" /></BarChart></ResponsiveContainer></div></section>

      <Modal open={Boolean(detail)} title="Ban Details" onCloseAction={() => setDetailId(null)}>
        {detail ? <div className="space-y-2 text-sm text-slate-300"><p>User: {detail.user}</p><p>Ban type: {detail.type}</p><p>Reason: {detail.reason}</p><p>Issued: {formatDateTime(detail.banDate)}</p><p>Lift date: {detail.liftDate ? formatDateTime(detail.liftDate) : "Indefinite"}</p><p>Status: {detail.status}</p><p>Ban message: Your account has been restricted due to policy violations.</p></div> : null}
      </Modal>
    </div>
  );
}
