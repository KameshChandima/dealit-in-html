"use client";

import { useState } from "react";
import useSWR from "swr";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { bulkUpdateContentFilters, createContentFilter, deleteContentFilter, fetchContentFilters, updateContentFilter } from "@/components/admin/moderation/api";
import { ModerationSubnav } from "@/components/admin/moderation/ModerationSubnav";
import { StatusBadge } from "@/components/admin/moderation/StatusBadge";
import { ReportPageHeader } from "@/components/admin/reports/ReportPageHeader";
import { Input, Select } from "@/components/admin/settings/SettingsForm";
import { Modal } from "@/components/admin/settings/Modal";
import { formatDateTime } from "@/components/admin/moderation/utils";
import type { ContentFilter } from "@/components/admin/moderation/types";

const seedFilter: Omit<ContentFilter, "id" | "lastUpdated"> = {
  filterText: "",
  type: "Keyword",
  matchType: "Contains",
  action: "Flag",
  status: "Active",
  caseSensitive: false,
  categories: ["Auction"],
};

export default function ContentFilterPage() {
  const [filters, setFilters] = useState({ search: "", status: "All", type: "All", reason: "All", page: 1 });
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [openForm, setOpenForm] = useState(false);
  const [editing, setEditing] = useState<ContentFilter | null>(null);
  const [form, setForm] = useState(seedFilter);

  const { data, mutate } = useSWR(["content-filters", filters], () => fetchContentFilters({ ...filters, priority: "All" }, { page: filters.page, limit: 20, sortBy: "lastUpdated", sortDirection: "desc" }));

  if (!data) return <div className="rounded-xl border border-white/10 bg-[#0f1729] p-5 text-slate-300">Loading content filters...</div>;

  const stats = {
    active: data.rows.filter((f) => f.status === "Active").length,
    matches: data.rows.length * 4,
    falsePositive: 11.3,
  };
  const triggers = data.rows.slice(0, 8).map((f, i) => ({ label: f.filterText.slice(0, 12), count: 4 + ((i + 1) * 3) % 21 }));

  return (
    <div>
      <ReportPageHeader title="Content Filtering Rules" subtitle="Manage keyword/pattern/url/hash filters and automate moderation actions." actions={<button className="rounded-lg bg-cyan-400 px-3 py-2 text-sm font-semibold text-slate-950 hover:bg-cyan-300" onClick={() => { setEditing(null); setForm(seedFilter); setOpenForm(true); }}>Add New Filter</button>} />
      <ModerationSubnav />

      <section className="mb-4 rounded-xl border border-white/10 bg-[#0f1729] p-4">
        <div className="grid gap-3 md:grid-cols-4 xl:grid-cols-5">
          <label className="text-xs text-slate-300 xl:col-span-2">Search<Input value={filters.search} onChange={(e) => setFilters((p) => ({ ...p, search: e.target.value, page: 1 }))} /></label>
          <label className="text-xs text-slate-300">Filter Type<Select value={filters.type} onChange={(e) => setFilters((p) => ({ ...p, type: e.target.value, page: 1 }))}><option>All</option><option>Keyword</option><option>Pattern</option><option>Regex</option><option>URL</option><option>Hash</option></Select></label>
          <label className="text-xs text-slate-300">Action<Select value={filters.reason} onChange={(e) => setFilters((p) => ({ ...p, reason: e.target.value, page: 1 }))}><option>All</option><option>Flag</option><option>Auto-Remove</option><option>Auto-Restrict</option><option>Warn User</option><option>None</option></Select></label>
          <label className="text-xs text-slate-300">Status<Select value={filters.status} onChange={(e) => setFilters((p) => ({ ...p, status: e.target.value, page: 1 }))}><option>All</option><option>Active</option><option>Inactive</option></Select></label>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <button className="rounded-md border border-white/15 px-2 py-1 text-xs hover:bg-white/10" onClick={async () => { await bulkUpdateContentFilters(selectedIds, { status: "Active" }); setSelectedIds([]); await mutate(); }}>Bulk Enable</button>
          <button className="rounded-md border border-white/15 px-2 py-1 text-xs hover:bg-white/10" onClick={async () => { await bulkUpdateContentFilters(selectedIds, { status: "Inactive" }); setSelectedIds([]); await mutate(); }}>Bulk Disable</button>
          <button className="rounded-md border border-white/15 px-2 py-1 text-xs hover:bg-white/10" onClick={async () => { await bulkUpdateContentFilters(selectedIds, { action: "Flag" }); setSelectedIds([]); await mutate(); }}>Bulk Action Change</button>
        </div>
      </section>

      <section className="mb-4 rounded-xl border border-white/10 bg-[#0f1729] p-4">
        <div className="overflow-x-auto rounded-xl border border-white/10"><table className="min-w-full text-sm"><thead className="bg-white/10 text-xs uppercase tracking-wide text-slate-300"><tr><th className="px-3 py-2 text-left"><input type="checkbox" checked={data.rows.length > 0 && data.rows.every((r) => selectedIds.includes(r.id))} onChange={(e) => setSelectedIds(e.target.checked ? data.rows.map((r) => r.id) : [])} /></th><th className="px-3 py-2 text-left">Filter Rule</th><th className="px-3 py-2 text-left">Type</th><th className="px-3 py-2 text-left">Match Type</th><th className="px-3 py-2 text-left">Action</th><th className="px-3 py-2 text-left">Status</th><th className="px-3 py-2 text-left">Last Updated</th><th className="px-3 py-2 text-left">Actions</th></tr></thead><tbody>{data.rows.map((row, i) => <tr key={row.id} className={i % 2 ? "bg-white/5" : ""}><td className="px-3 py-2"><input type="checkbox" checked={selectedIds.includes(row.id)} onChange={() => setSelectedIds((p) => p.includes(row.id) ? p.filter((x) => x !== row.id) : [...p, row.id])} /></td><td className="px-3 py-2 text-slate-200">{row.filterText}</td><td className="px-3 py-2 text-slate-300">{row.type}</td><td className="px-3 py-2 text-slate-300">{row.matchType}</td><td className="px-3 py-2 text-slate-300">{row.action}</td><td className="px-3 py-2"><StatusBadge status={row.status} /></td><td className="px-3 py-2 text-slate-300">{formatDateTime(row.lastUpdated)}</td><td className="px-3 py-2"><div className="flex gap-1"><button className="rounded-md border border-white/20 px-2 py-1 text-xs hover:bg-white/10" onClick={() => { setEditing(row); setForm({ ...row, categories: row.categories }); setOpenForm(true); }}>Edit</button><button className="rounded-md border border-white/20 px-2 py-1 text-xs hover:bg-white/10" onClick={async () => { await updateContentFilter(row.id, { status: row.status === "Active" ? "Inactive" : "Active" }); await mutate(); }}>Toggle</button><button className="rounded-md border border-white/20 px-2 py-1 text-xs hover:bg-white/10">Matches</button><button className="rounded-md border border-rose-500/40 px-2 py-1 text-xs text-rose-200 hover:bg-rose-500/15" onClick={async () => { await deleteContentFilter(row.id); await mutate(); }}>Delete</button></div></td></tr>)}</tbody></table></div>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-4"><p className="mb-2 text-sm font-semibold text-white">Most Triggered Filters</p><div className="h-56"><ResponsiveContainer width="100%" height="100%"><BarChart data={triggers}><CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" /><XAxis dataKey="label" stroke="#94a3b8" /><YAxis stroke="#94a3b8" /><Tooltip /><Bar dataKey="count" fill="#06b6d4" /></BarChart></ResponsiveContainer></div></article>
        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-4"><p className="text-sm font-semibold text-white">Filter Statistics</p><p className="mt-2 text-sm text-slate-300">Total active filters: {stats.active}</p><p className="text-sm text-slate-300">Total matches this period: {stats.matches}</p><p className="text-sm text-slate-300">False positive rate: {stats.falsePositive}%</p><div className="mt-3 space-y-2 text-xs text-slate-300"><label className="flex items-center gap-2"><input type="checkbox" defaultChecked /> Offensive language list</label><label className="flex items-center gap-2"><input type="checkbox" defaultChecked /> Hate speech list</label><label className="flex items-center gap-2"><input type="checkbox" defaultChecked /> Spam keywords list</label><label className="flex items-center gap-2"><input type="checkbox" /> Adult content list</label><label className="flex items-center gap-2"><input type="checkbox" /> Drug-related list</label><button className="mt-2 rounded-md border border-white/20 px-2 py-1 text-xs hover:bg-white/10">View filters in list</button></div></article>
      </section>

      <Modal open={openForm} title={editing ? "Edit Filter" : "Add New Filter"} onCloseAction={() => setOpenForm(false)}>
        <div className="space-y-3">
          <label className="text-sm text-slate-200">Filter text<Input value={form.filterText} onChange={(e) => setForm((p) => ({ ...p, filterText: e.target.value }))} /></label>
          <label className="text-sm text-slate-200">Filter type<Select value={form.type} onChange={(e) => setForm((p) => ({ ...p, type: e.target.value as ContentFilter["type"] }))}><option>Keyword</option><option>Pattern</option><option>Regex</option><option>URL</option><option>Hash</option></Select></label>
          <label className="text-sm text-slate-200">Match type<Select value={form.matchType} onChange={(e) => setForm((p) => ({ ...p, matchType: e.target.value as ContentFilter["matchType"] }))}><option>Exact</option><option>Contains</option><option>Regex</option></Select></label>
          <label className="text-sm text-slate-200">Action<Select value={form.action} onChange={(e) => setForm((p) => ({ ...p, action: e.target.value as ContentFilter["action"] }))}><option>Flag</option><option>Auto-Remove</option><option>Auto-Restrict</option><option>Warn User</option><option>None</option></Select></label>
          <label className="text-sm text-slate-200">Category list (comma separated)<Input value={form.categories.join(",")} onChange={(e) => setForm((p) => ({ ...p, categories: e.target.value.split(",").map((x) => x.trim()).filter(Boolean) }))} /></label>
          <label className="flex items-center gap-2 text-sm text-slate-200"><input type="checkbox" checked={form.caseSensitive} onChange={(e) => setForm((p) => ({ ...p, caseSensitive: e.target.checked }))} />Case sensitive</label>
          <label className="flex items-center gap-2 text-sm text-slate-200"><input type="checkbox" checked={form.status === "Active"} onChange={(e) => setForm((p) => ({ ...p, status: e.target.checked ? "Active" : "Inactive" }))} />Active</label>
          <button className="rounded-lg bg-cyan-400 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-cyan-300" onClick={async () => {
            if (editing) await updateContentFilter(editing.id, form);
            else await createContentFilter(form);
            await mutate();
            setOpenForm(false);
          }}>Save</button>
        </div>
      </Modal>
    </div>
  );
}
