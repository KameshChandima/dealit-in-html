"use client";

import { useState } from "react";
import useSWR from "swr";
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { createViolation, fetchViolations, updateViolation } from "@/components/admin/moderation/api";
import { ModerationSubnav } from "@/components/admin/moderation/ModerationSubnav";
import { ViolationBadge } from "@/components/admin/moderation/ViolationBadge";
import { StatusBadge } from "@/components/admin/moderation/StatusBadge";
import { ReportPageHeader } from "@/components/admin/reports/ReportPageHeader";
import { Modal } from "@/components/admin/settings/Modal";
import { Input, Select, TextArea } from "@/components/admin/settings/SettingsForm";
import { formatDateTime, futureIsoDate } from "@/components/admin/moderation/utils";

export default function UserViolationsPage() {
  const [filters, setFilters] = useState({ search: "", status: "All", type: "All", reason: "All", priority: "All", from: "", to: "", page: 1 });
  const [openCreate, setOpenCreate] = useState(false);
  const [newViolation, setNewViolation] = useState({ user: "", type: "Warning", reason: "Spam", duration: "7", message: "" });

  const { data, mutate } = useSWR(["violations", filters], () => fetchViolations(filters, { page: filters.page, limit: 20, sortBy: "issueDate", sortDirection: "desc" }));

  if (!data) return <div className="rounded-xl border border-white/10 bg-[#0f1729] p-5 text-slate-300">Loading violations...</div>;

  const reasonChart = ["Offensive Language", "Prohibited Items", "Fraud", "Spam", "Copyright", "Other"].map((r) => ({ label: r, value: data.rows.filter((x) => x.reason === r).length }));
  const typeChart = ["Warning", "Suspension", "Ban"].map((t) => ({ label: t, value: data.rows.filter((x) => x.type === t).length }));

  return (
    <div>
      <ReportPageHeader title="User Violations" subtitle="Manage infractions, suspension durations, and violation lifecycle actions." actions={<button className="rounded-lg bg-cyan-400 px-3 py-2 text-sm font-semibold text-slate-950 hover:bg-cyan-300" onClick={() => setOpenCreate(true)}>Create New Violation</button>} />
      <ModerationSubnav />

      <section className="mb-4 rounded-xl border border-white/10 bg-[#0f1729] p-4">
        <div className="grid gap-3 md:grid-cols-4 xl:grid-cols-8">
          <label className="text-xs text-slate-300 xl:col-span-2">Search<Input value={filters.search} onChange={(e) => setFilters((p) => ({ ...p, search: e.target.value, page: 1 }))} /></label>
          <label className="text-xs text-slate-300">Type<Select value={filters.type} onChange={(e) => setFilters((p) => ({ ...p, type: e.target.value, page: 1 }))}><option>All</option><option>Warning</option><option>Suspension</option><option>Ban</option></Select></label>
          <label className="text-xs text-slate-300">Status<Select value={filters.status} onChange={(e) => setFilters((p) => ({ ...p, status: e.target.value, page: 1 }))}><option>All</option><option>Active</option><option>Expired</option><option>Appealed</option><option>Overturned</option></Select></label>
          <label className="text-xs text-slate-300">Reason<Select value={filters.reason} onChange={(e) => setFilters((p) => ({ ...p, reason: e.target.value, page: 1 }))}><option>All</option><option>Fraud</option><option>Spam</option><option>Prohibited Items</option></Select></label>
          <label className="text-xs text-slate-300">Severity<Select value={filters.priority} onChange={(e) => setFilters((p) => ({ ...p, priority: e.target.value, page: 1 }))}><option>All</option><option>High</option><option>Medium</option><option>Low</option></Select></label>
          <label className="text-xs text-slate-300">From<Input type="date" value={filters.from} onChange={(e) => setFilters((p) => ({ ...p, from: e.target.value, page: 1 }))} /></label>
          <label className="text-xs text-slate-300">To<Input type="date" value={filters.to} onChange={(e) => setFilters((p) => ({ ...p, to: e.target.value, page: 1 }))} /></label>
        </div>
        <div className="mt-3 flex gap-2"><button className="rounded-md border border-white/15 px-2 py-1 text-xs hover:bg-white/10" onClick={async () => { await Promise.all(data.rows.filter((r) => r.status === "Active").map((r) => updateViolation(r.id, { status: "Expired" }))); await mutate(); }}>Bulk Expire</button><button className="rounded-md border border-white/15 px-2 py-1 text-xs hover:bg-white/10" onClick={async () => { await Promise.all(data.rows.filter((r) => r.status === "Appealed").map((r) => updateViolation(r.id, { status: "Overturned" }))); await mutate(); }}>Bulk Appeals Review</button></div>
      </section>

      <section className="mb-4 rounded-xl border border-white/10 bg-[#0f1729] p-4">
        <div className="overflow-x-auto rounded-xl border border-white/10"><table className="min-w-full text-sm"><thead className="bg-white/10 text-xs uppercase tracking-wide text-slate-300"><tr><th className="px-3 py-2 text-left">Violation ID</th><th className="px-3 py-2 text-left">User</th><th className="px-3 py-2 text-left">Type</th><th className="px-3 py-2 text-left">Reason</th><th className="px-3 py-2 text-left">Date</th><th className="px-3 py-2 text-left">Duration</th><th className="px-3 py-2 text-left">Status</th><th className="px-3 py-2 text-left">Actions</th></tr></thead><tbody>{data.rows.map((row, i) => <tr key={row.id} className={i % 2 ? "bg-white/5" : ""}><td className="px-3 py-2 text-slate-200">{row.id}</td><td className="px-3 py-2 text-slate-300">{row.user}</td><td className="px-3 py-2"><ViolationBadge type={row.type} /></td><td className="px-3 py-2 text-slate-300">{row.reason}</td><td className="px-3 py-2 text-slate-300">{formatDateTime(row.issueDate)}</td><td className="px-3 py-2 text-slate-300">{row.expiryDate ? formatDateTime(row.expiryDate) : "Permanent"}</td><td className="px-3 py-2"><StatusBadge status={row.status} /></td><td className="px-3 py-2"><div className="flex gap-1"><button className="rounded-md border border-white/20 px-2 py-1 text-xs hover:bg-white/10">View</button><button className="rounded-md border border-amber-500/40 px-2 py-1 text-xs text-amber-200 hover:bg-amber-500/15" onClick={async () => { await updateViolation(row.id, { status: "Expired" }); await mutate(); }}>Lift Early</button><button className="rounded-md border border-cyan-500/40 px-2 py-1 text-xs text-cyan-200 hover:bg-cyan-500/15" onClick={async () => { await updateViolation(row.id, { expiryDate: futureIsoDate(14) }); await mutate(); }}>Extend</button></div></td></tr>)}</tbody></table></div>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-4"><p className="mb-2 text-sm font-semibold text-white">Most Common Violation Reasons</p><div className="h-56"><ResponsiveContainer width="100%" height="100%"><BarChart data={reasonChart}><CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" /><XAxis dataKey="label" stroke="#94a3b8" /><YAxis stroke="#94a3b8" /><Tooltip /><Bar dataKey="value" fill="#0ea5e9" /></BarChart></ResponsiveContainer></div></article>
        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-4"><p className="mb-2 text-sm font-semibold text-white">Violations by Type</p><div className="h-56"><ResponsiveContainer width="100%" height="100%"><PieChart><Tooltip /><Pie data={typeChart} dataKey="value" nameKey="label" innerRadius={40} outerRadius={95}>{typeChart.map((_, i) => <Cell key={i} fill={["#f59e0b", "#fb923c", "#ef4444"][i % 3]} />)}</Pie></PieChart></ResponsiveContainer></div><p className="text-xs text-slate-400">Appeals rate: 34% • Overturn rate: 21%</p></article>
      </section>

      <Modal open={openCreate} title="Create New Violation" onCloseAction={() => setOpenCreate(false)}>
        <div className="space-y-3">
          <label className="text-sm text-slate-200">User<Input value={newViolation.user} onChange={(e) => setNewViolation((p) => ({ ...p, user: e.target.value }))} placeholder="user@dealit.io" /></label>
          <label className="text-sm text-slate-200">Violation Type<Select value={newViolation.type} onChange={(e) => setNewViolation((p) => ({ ...p, type: e.target.value }))}><option>Warning</option><option>Suspension</option><option>Ban</option></Select></label>
          <label className="text-sm text-slate-200">Reason<Select value={newViolation.reason} onChange={(e) => setNewViolation((p) => ({ ...p, reason: e.target.value }))}><option>Spam</option><option>Fraud</option><option>Prohibited Items</option><option>Offensive Language</option></Select></label>
          <label className="text-sm text-slate-200">Duration (days)<Input type="number" value={newViolation.duration} onChange={(e) => setNewViolation((p) => ({ ...p, duration: e.target.value }))} /></label>
          <label className="text-sm text-slate-200">Message to User<TextArea rows={3} value={newViolation.message} onChange={(e) => setNewViolation((p) => ({ ...p, message: e.target.value }))} /></label>
          <button className="rounded-lg bg-cyan-400 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-cyan-300" onClick={async () => {
            await createViolation({
              userId: `USR-${newViolation.user.replace(/[^a-z0-9]/gi, "").slice(0, 12) || "manual"}`,
              user: newViolation.user,
              type: newViolation.type as never,
              reason: newViolation.reason,
              issueDate: new Date().toISOString(),
              expiryDate: newViolation.type === "Suspension" ? futureIsoDate(Number(newViolation.duration)) : undefined,
              severity: newViolation.type === "Ban" ? "High" : newViolation.type === "Suspension" ? "Medium" : "Low",
              status: "Active",
            });
            await mutate();
            setOpenCreate(false);
          }}>Create</button>
        </div>
      </Modal>
    </div>
  );
}
