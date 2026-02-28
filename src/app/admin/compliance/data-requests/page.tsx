"use client";

import Link from "next/link";
import { useState } from "react";
import useSWR from "swr";
import { fetchDataRequests, updateDataRequest } from "@/components/admin/moderation/api";
import { ComplianceSubnav } from "@/components/admin/moderation/ComplianceSubnav";
import { DeadlineIndicator } from "@/components/admin/moderation/DeadlineIndicator";
import { StatusBadge } from "@/components/admin/moderation/StatusBadge";
import { ReportPageHeader } from "@/components/admin/reports/ReportPageHeader";
import { Input, Select } from "@/components/admin/settings/SettingsForm";
import { Modal } from "@/components/admin/settings/Modal";
import { daysRemaining, formatDateTime } from "@/components/admin/moderation/utils";

export default function DataRequestsPage() {
  const [filters, setFilters] = useState({ search: "", status: "All", type: "All", from: "", to: "", page: 1 });
  const [extendId, setExtendId] = useState<string | null>(null);
  const [extensionReason, setExtensionReason] = useState("Complex request");

  const { data, mutate } = useSWR(["data-requests", filters], () => fetchDataRequests({ ...filters, priority: "All", reason: "All" }, { page: filters.page, limit: 20, sortBy: "requestDate", sortDirection: "desc" }));

  if (!data) return <div className="rounded-xl border border-white/10 bg-[#0f1729] p-5 text-slate-300">Loading data requests...</div>;

  const total = data.total;
  const completed = data.rows.filter((r) => r.status === "Completed").length;
  const denied = data.rows.filter((r) => r.status === "Denied").length;

  return (
    <div>
      <ReportPageHeader title="Data Subject Access Requests" subtitle="Track SAR/deletion/portability/rectification requests and 30-day fulfillment deadlines." />
      <ComplianceSubnav />

      <section className="mb-4 grid gap-3 md:grid-cols-4">
        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-3"><p className="text-xs text-slate-400">Total Requests</p><p className="text-lg font-semibold text-white">{total}</p></article>
        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-3"><p className="text-xs text-slate-400">Avg Resolution Time</p><p className="text-lg font-semibold text-white">11.2 days</p></article>
        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-3"><p className="text-xs text-slate-400">Completion Rate</p><p className="text-lg font-semibold text-white">{((completed / Math.max(total, 1)) * 100).toFixed(1)}%</p></article>
        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-3"><p className="text-xs text-slate-400">Approved vs Denied</p><p className="text-lg font-semibold text-white">{total - denied} / {denied}</p></article>
      </section>

      <section className="mb-4 rounded-xl border border-white/10 bg-[#0f1729] p-4">
        <div className="grid gap-3 md:grid-cols-4 xl:grid-cols-7">
          <label className="text-xs text-slate-300 xl:col-span-2">Search<Input value={filters.search} onChange={(e) => setFilters((p) => ({ ...p, search: e.target.value, page: 1 }))} /></label>
          <label className="text-xs text-slate-300">Type<Select value={filters.type} onChange={(e) => setFilters((p) => ({ ...p, type: e.target.value, page: 1 }))}><option>All</option><option>Access</option><option>Deletion</option><option>Portability</option><option>Rectification</option><option>Objection</option></Select></label>
          <label className="text-xs text-slate-300">Status<Select value={filters.status} onChange={(e) => setFilters((p) => ({ ...p, status: e.target.value, page: 1 }))}><option>All</option><option>New</option><option>In Progress</option><option>Completed</option><option>Denied</option></Select></label>
          <label className="text-xs text-slate-300">From<Input type="date" value={filters.from} onChange={(e) => setFilters((p) => ({ ...p, from: e.target.value, page: 1 }))} /></label>
          <label className="text-xs text-slate-300">To<Input type="date" value={filters.to} onChange={(e) => setFilters((p) => ({ ...p, to: e.target.value, page: 1 }))} /></label>
        </div>
      </section>

      <section className="rounded-xl border border-white/10 bg-[#0f1729] p-4">
        <div className="overflow-x-auto rounded-xl border border-white/10"><table className="min-w-full text-sm"><thead className="bg-white/10 text-xs uppercase tracking-wide text-slate-300"><tr><th className="px-3 py-2 text-left">Request ID</th><th className="px-3 py-2 text-left">Requester</th><th className="px-3 py-2 text-left">Request Type</th><th className="px-3 py-2 text-left">Request Date</th><th className="px-3 py-2 text-left">Deadline</th><th className="px-3 py-2 text-left">Status</th><th className="px-3 py-2 text-left">Actions</th></tr></thead><tbody>{data.rows.map((row, i) => <tr key={row.id} className={i % 2 ? "bg-white/5" : ""}><td className="px-3 py-2 text-slate-200">{row.id}</td><td className="px-3 py-2 text-slate-300">{row.requester}</td><td className="px-3 py-2 text-slate-300">{row.requestType}</td><td className="px-3 py-2 text-slate-300">{formatDateTime(row.requestDate)}</td><td className="px-3 py-2"><DeadlineIndicator deadline={row.deadline} /></td><td className="px-3 py-2"><StatusBadge status={row.status} /></td><td className="px-3 py-2"><div className="flex gap-1"><Link href={`/admin/compliance/data-requests/${row.id}`} className="rounded-md border border-white/20 px-2 py-1 text-xs hover:bg-white/10">View</Link><button className="rounded-md border border-cyan-500/40 px-2 py-1 text-xs text-cyan-200 hover:bg-cyan-500/15">Export</button><button className="rounded-md border border-emerald-500/40 px-2 py-1 text-xs text-emerald-200 hover:bg-emerald-500/15" onClick={async () => { await updateDataRequest(row.id, { status: "Completed" }); await mutate(); }}>Complete</button><button className="rounded-md border border-rose-500/40 px-2 py-1 text-xs text-rose-200 hover:bg-rose-500/15" onClick={async () => { await updateDataRequest(row.id, { status: "Denied" }); await mutate(); }}>Deny</button><button className="rounded-md border border-orange-500/40 px-2 py-1 text-xs text-orange-200 hover:bg-orange-500/15" onClick={() => setExtendId(row.id)}>Extend</button></div></td></tr>)}</tbody></table></div>
      </section>

      <Modal open={Boolean(extendId)} title="Extend Deadline" onCloseAction={() => setExtendId(null)}>
        <div className="space-y-3">
          <p className="text-sm text-slate-300">Request: {extendId}</p>
          <label className="text-sm text-slate-200">Extension reason<Input value={extensionReason} onChange={(e) => setExtensionReason(e.target.value)} /></label>
          <button className="rounded-lg bg-cyan-400 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-cyan-300" onClick={async () => {
            if (!extendId) return;
            const row = data.rows.find((r) => r.id === extendId);
            if (!row) return;
            await updateDataRequest(extendId, { deadline: new Date(new Date(row.deadline).getTime() + 7 * 86400000).toISOString(), status: "In Progress" });
            await mutate();
            setExtendId(null);
          }}>Extend 7 days</button>
          <p className="text-xs text-slate-400">{daysRemaining(data.rows.find((r) => r.id === extendId)?.deadline ?? new Date().toISOString())} days currently remaining.</p>
        </div>
      </Modal>
    </div>
  );
}
