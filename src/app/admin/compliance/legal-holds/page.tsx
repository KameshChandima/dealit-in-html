"use client";

import { useMemo, useState } from "react";
import useSWR from "swr";
import { createLegalHold, fetchLegalHolds, releaseLegalHold, updateLegalHold } from "@/components/admin/moderation/api";
import { ComplianceSubnav } from "@/components/admin/moderation/ComplianceSubnav";
import { StatusBadge } from "@/components/admin/moderation/StatusBadge";
import { ReportPageHeader } from "@/components/admin/reports/ReportPageHeader";
import { Modal } from "@/components/admin/settings/Modal";
import { Input, Select, TextArea } from "@/components/admin/settings/SettingsForm";
import { formatDateTime } from "@/components/admin/moderation/utils";

export default function LegalHoldsPage() {
  const [filters, setFilters] = useState({ search: "", status: "All", from: "", to: "", page: 1 });
  const [createOpen, setCreateOpen] = useState(false);
  const [releaseOpen, setReleaseOpen] = useState<string | null>(null);
  const [form, setForm] = useState({ dataSubject: "", reason: "", effectiveDate: new Date().toISOString().slice(0, 10), expiryDate: "", details: "", notify: true });
  const [releaseReason, setReleaseReason] = useState("Case closed");
  const [releaseNotes, setReleaseNotes] = useState("");

  const { data, mutate } = useSWR(["legal-holds", filters], () => fetchLegalHolds({ ...filters, priority: "All", reason: "All", type: "All" }, { page: filters.page, limit: 20, sortBy: "effectiveDate", sortDirection: "desc" }));

  const selected = useMemo(() => data?.rows.find((r) => r.id === releaseOpen) ?? null, [data, releaseOpen]);

  if (!data) return <div className="rounded-xl border border-white/10 bg-[#0f1729] p-5 text-slate-300">Loading legal holds...</div>;

  const activeCount = data.rows.filter((x) => x.status === "Active").length;

  return (
    <div>
      <ReportPageHeader title="Legal Holds" subtitle="Create, track, and release legal holds while enforcing deletion restrictions and auditability." actions={<button className="rounded-lg bg-cyan-400 px-3 py-2 text-sm font-semibold text-slate-950 hover:bg-cyan-300" onClick={() => setCreateOpen(true)}>Create Legal Hold</button>} />
      <ComplianceSubnav />

      <section className="mb-4 rounded-xl border border-white/10 bg-[#0f1729] p-4">
        <p className="text-sm text-slate-300">Active legal holds: <span className="font-semibold text-white">{activeCount}</span></p>
        <p className="mt-1 text-xs text-slate-400">Active legal holds prevent data deletion and are logged for compliance audit trail.</p>
      </section>

      <section className="mb-4 rounded-xl border border-white/10 bg-[#0f1729] p-4">
        <div className="grid gap-3 md:grid-cols-4">
          <label className="text-xs text-slate-300">Search<Input value={filters.search} onChange={(e) => setFilters((p) => ({ ...p, search: e.target.value, page: 1 }))} /></label>
          <label className="text-xs text-slate-300">Status<Select value={filters.status} onChange={(e) => setFilters((p) => ({ ...p, status: e.target.value, page: 1 }))}><option>All</option><option>Active</option><option>Expired</option><option>Released</option></Select></label>
          <label className="text-xs text-slate-300">From<Input type="date" value={filters.from} onChange={(e) => setFilters((p) => ({ ...p, from: e.target.value, page: 1 }))} /></label>
          <label className="text-xs text-slate-300">To<Input type="date" value={filters.to} onChange={(e) => setFilters((p) => ({ ...p, to: e.target.value, page: 1 }))} /></label>
        </div>
      </section>

      <section className="mb-4 rounded-xl border border-white/10 bg-[#0f1729] p-4">
        <div className="overflow-x-auto rounded-xl border border-white/10"><table className="min-w-full text-sm"><thead className="bg-white/10 text-xs uppercase tracking-wide text-slate-300"><tr><th className="px-3 py-2 text-left">Hold ID</th><th className="px-3 py-2 text-left">User/Data Subject</th><th className="px-3 py-2 text-left">Hold Reason</th><th className="px-3 py-2 text-left">Hold Date</th><th className="px-3 py-2 text-left">Hold Until</th><th className="px-3 py-2 text-left">Status</th><th className="px-3 py-2 text-left">Issued By</th><th className="px-3 py-2 text-left">Actions</th></tr></thead><tbody>{data.rows.map((row, i) => <tr key={row.id} className={i % 2 ? "bg-white/5" : ""}><td className="px-3 py-2 text-slate-200">{row.id}</td><td className="px-3 py-2 text-slate-300">{row.dataSubject}</td><td className="px-3 py-2 text-slate-300">{row.reason}</td><td className="px-3 py-2 text-slate-300">{formatDateTime(row.effectiveDate)}</td><td className="px-3 py-2 text-slate-300">{row.expiryDate ? formatDateTime(row.expiryDate) : "Indefinite"}</td><td className="px-3 py-2"><StatusBadge status={row.status} /></td><td className="px-3 py-2 text-slate-300">{row.issuedBy}</td><td className="px-3 py-2"><div className="flex gap-1"><button className="rounded-md border border-white/20 px-2 py-1 text-xs hover:bg-white/10">View</button><button className="rounded-md border border-white/20 px-2 py-1 text-xs hover:bg-white/10" onClick={async () => { await updateLegalHold(row.id, { reason: `${row.reason} (updated)` }); await mutate(); }}>Modify</button><button className="rounded-md border border-rose-500/40 px-2 py-1 text-xs text-rose-200 hover:bg-rose-500/15" onClick={() => setReleaseOpen(row.id)}>Release</button></div></td></tr>)}</tbody></table></div>
      </section>

      <section className="rounded-xl border border-white/10 bg-[#0f1729] p-4"><p className="mb-2 text-sm font-semibold text-white">Legal Holds History</p><div className="space-y-2 text-sm">{data.rows.filter((x) => x.status !== "Active").map((h) => <div key={h.id} className="rounded-lg border border-white/10 bg-white/5 p-2 text-slate-300">{h.id} • {h.dataSubject} • {h.status}</div>)}</div></section>

      <Modal open={createOpen} title="Create Legal Hold" onCloseAction={() => setCreateOpen(false)}>
        <div className="space-y-3">
          <label className="text-sm text-slate-200">Data Subject<Input value={form.dataSubject} onChange={(e) => setForm((p) => ({ ...p, dataSubject: e.target.value }))} /></label>
          <label className="text-sm text-slate-200">Hold Reason<Input value={form.reason} onChange={(e) => setForm((p) => ({ ...p, reason: e.target.value }))} /></label>
          <label className="text-sm text-slate-200">Effective Date<Input type="date" value={form.effectiveDate} onChange={(e) => setForm((p) => ({ ...p, effectiveDate: e.target.value }))} /></label>
          <label className="text-sm text-slate-200">Expiration Date (optional)<Input type="date" value={form.expiryDate} onChange={(e) => setForm((p) => ({ ...p, expiryDate: e.target.value }))} /></label>
          <label className="text-sm text-slate-200">Details<TextArea rows={3} value={form.details} onChange={(e) => setForm((p) => ({ ...p, details: e.target.value }))} /></label>
          <label className="flex items-center gap-2 text-sm text-slate-200"><input type="checkbox" checked={form.notify} onChange={(e) => setForm((p) => ({ ...p, notify: e.target.checked }))} />Notify affected user</label>
          <button className="rounded-lg bg-cyan-400 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-cyan-300" onClick={async () => {
            await createLegalHold({
              dataSubject: form.dataSubject,
              reason: form.reason,
              effectiveDate: new Date(form.effectiveDate).toISOString(),
              expiryDate: form.expiryDate ? new Date(form.expiryDate).toISOString() : undefined,
              issuedBy: "legal@dealit.io",
              details: form.details,
            });
            await mutate();
            setCreateOpen(false);
          }}>Create</button>
        </div>
      </Modal>

      <Modal open={Boolean(releaseOpen)} title="Release Legal Hold" onCloseAction={() => setReleaseOpen(null)}>
        <div className="space-y-3">
          <p className="text-sm text-slate-300">Hold: {selected?.id}</p>
          <label className="text-sm text-slate-200">Release reason<Select value={releaseReason} onChange={(e) => setReleaseReason(e.target.value)}><option>Case closed</option><option>Court order updated</option><option>Error in hold</option><option>Other legal reason</option></Select></label>
          <label className="text-sm text-slate-200">Release notes<TextArea rows={3} value={releaseNotes} onChange={(e) => setReleaseNotes(e.target.value)} /></label>
          <label className="flex items-center gap-2 text-sm text-slate-200"><input type="checkbox" defaultChecked />Notify user</label>
          <button className="rounded-lg bg-rose-500 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-400" onClick={async () => { if (!releaseOpen) return; await releaseLegalHold(releaseOpen); await mutate(); setReleaseOpen(null); }}>Confirm release</button>
        </div>
      </Modal>
    </div>
  );
}
