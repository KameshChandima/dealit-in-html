"use client";

import { useState } from "react";
import useSWR from "swr";
import { createBannedItem, deleteBannedItem, fetchBannedItems, updateBannedItem } from "@/components/admin/moderation/api";
import { ModerationSubnav } from "@/components/admin/moderation/ModerationSubnav";
import { StatusBadge } from "@/components/admin/moderation/StatusBadge";
import { ReportPageHeader } from "@/components/admin/reports/ReportPageHeader";
import { Modal } from "@/components/admin/settings/Modal";
import { Input, Select } from "@/components/admin/settings/SettingsForm";
import { formatDateTime } from "@/components/admin/moderation/utils";

export default function BannedItemsPage() {
  const [filters, setFilters] = useState({ search: "", status: "All", type: "All", reason: "All", page: 1 });
  const [openAdd, setOpenAdd] = useState(false);
  const [form, setForm] = useState({ itemName: "", category: "Electronics", reason: "Prohibited Item" });
  const { data, mutate } = useSWR(["banned-items", filters], () => fetchBannedItems({ ...filters, priority: "All" }, { page: filters.page, limit: 20, sortBy: "dateBanned", sortDirection: "desc" }));

  if (!data) return <div className="rounded-xl border border-white/10 bg-[#0f1729] p-5 text-slate-300">Loading banned items...</div>;

  const categoryCounts = Array.from(new Set(data.rows.map((x) => x.category))).map((c) => ({ category: c, count: data.rows.filter((x) => x.category === c).length }));

  return (
    <div>
      <ReportPageHeader title="Banned / Prohibited Items" subtitle="Manage prohibited item list, keyword triggers, and related enforcement actions." actions={<button className="rounded-lg bg-cyan-400 px-3 py-2 text-sm font-semibold text-slate-950 hover:bg-cyan-300" onClick={() => setOpenAdd(true)}>Add New Banned Item</button>} />
      <ModerationSubnav />

      <section className="mb-4 rounded-xl border border-white/10 bg-[#0f1729] p-4">
        <div className="grid gap-3 md:grid-cols-4 xl:grid-cols-5">
          <label className="text-xs text-slate-300 xl:col-span-2">Search<Input value={filters.search} onChange={(e) => setFilters((p) => ({ ...p, search: e.target.value, page: 1 }))} /></label>
          <label className="text-xs text-slate-300">Category<Select value={filters.type} onChange={(e) => setFilters((p) => ({ ...p, type: e.target.value, page: 1 }))}><option>All</option><option>Luxury</option><option>Electronics</option><option>Chemicals</option><option>Fashion</option><option>Collectibles</option></Select></label>
          <label className="text-xs text-slate-300">Reason<Select value={filters.reason} onChange={(e) => setFilters((p) => ({ ...p, reason: e.target.value, page: 1 }))}><option>All</option><option>Counterfeit</option><option>Copyright/IP</option><option>Dangerous/Hazardous</option><option>Prohibited Item</option></Select></label>
          <label className="text-xs text-slate-300">Status<Select value={filters.status} onChange={(e) => setFilters((p) => ({ ...p, status: e.target.value, page: 1 }))}><option>All</option><option>Active</option><option>Removed</option></Select></label>
        </div>
      </section>

      <section className="mb-4 rounded-xl border border-white/10 bg-[#0f1729] p-4">
        <div className="overflow-x-auto rounded-xl border border-white/10"><table className="min-w-full text-sm"><thead className="bg-white/10 text-xs uppercase tracking-wide text-slate-300"><tr><th className="px-3 py-2 text-left">Item</th><th className="px-3 py-2 text-left">Category</th><th className="px-3 py-2 text-left">Reason Banned</th><th className="px-3 py-2 text-left">Date Banned</th><th className="px-3 py-2 text-left">Added By</th><th className="px-3 py-2 text-left">Status</th><th className="px-3 py-2 text-left">Actions</th></tr></thead><tbody>{data.rows.map((row, i) => <tr key={row.id} className={i % 2 ? "bg-white/5" : ""}><td className="px-3 py-2 text-slate-200">{row.itemName}</td><td className="px-3 py-2 text-slate-300">{row.category}</td><td className="px-3 py-2 text-slate-300">{row.reason}</td><td className="px-3 py-2 text-slate-300">{formatDateTime(row.dateBanned)}</td><td className="px-3 py-2 text-slate-300">{row.addedBy}</td><td className="px-3 py-2"><StatusBadge status={row.status} /></td><td className="px-3 py-2"><div className="flex gap-1"><button className="rounded-md border border-white/20 px-2 py-1 text-xs hover:bg-white/10">View</button><button className="rounded-md border border-emerald-500/40 px-2 py-1 text-xs text-emerald-200 hover:bg-emerald-500/15" onClick={async () => { await updateBannedItem(row.id, { status: "Removed" }); await mutate(); }}>Un-ban</button><button className="rounded-md border border-white/20 px-2 py-1 text-xs hover:bg-white/10">View Auctions</button><button className="rounded-md border border-white/20 px-2 py-1 text-xs hover:bg-white/10">Edit</button><button className="rounded-md border border-rose-500/40 px-2 py-1 text-xs text-rose-200 hover:bg-rose-500/15" onClick={async () => { await deleteBannedItem(row.id); await mutate(); }}>Delete</button></div></td></tr>)}</tbody></table></div>
      </section>

      <section className="rounded-xl border border-white/10 bg-[#0f1729] p-4">
        <p className="mb-2 text-sm font-semibold text-white">Prohibited Keywords / Categories</p>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">{categoryCounts.map((x) => <div key={x.category} className="rounded-lg border border-white/10 bg-white/5 p-2 text-sm text-slate-300">{x.category}: {x.count} items <label className="ml-2 text-xs"><input type="checkbox" defaultChecked /> Enabled</label></div>)}</div>
        <p className="mt-3 text-xs text-slate-400">Total banned items: {data.total}</p>
      </section>

      <Modal open={openAdd} title="Add New Banned Item" onCloseAction={() => setOpenAdd(false)}>
        <div className="space-y-3">
          <label className="text-sm text-slate-200">Item name/keyword<Input value={form.itemName} onChange={(e) => setForm((p) => ({ ...p, itemName: e.target.value }))} /></label>
          <label className="text-sm text-slate-200">Category<Select value={form.category} onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}><option>Electronics</option><option>Fashion</option><option>Luxury</option><option>Chemicals</option></Select></label>
          <label className="text-sm text-slate-200">Reason<Select value={form.reason} onChange={(e) => setForm((p) => ({ ...p, reason: e.target.value }))}><option>Prohibited Item</option><option>Counterfeit</option><option>Copyright/IP</option><option>Dangerous/Hazardous</option></Select></label>
          <button className="rounded-lg bg-cyan-400 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-cyan-300" onClick={async () => { await createBannedItem({ itemName: form.itemName, category: form.category, reason: form.reason, status: "Active", addedBy: "Alex Johnson" }); await mutate(); setOpenAdd(false); }}>Add</button>
        </div>
      </Modal>
    </div>
  );
}
