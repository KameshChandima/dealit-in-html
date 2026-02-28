"use client";

import { useMemo, useState } from "react";
import useSWR from "swr";
import { bulkUpdateReportedContent, fetchReportedContent, updateReportedContent } from "@/components/admin/moderation/api";
import { ModerationSubnav } from "@/components/admin/moderation/ModerationSubnav";
import { ReportTable } from "@/components/admin/moderation/ReportTable";
import { ReportPageHeader } from "@/components/admin/reports/ReportPageHeader";
import { Input, Select } from "@/components/admin/settings/SettingsForm";
import { Modal } from "@/components/admin/settings/Modal";
import { ReportToast } from "@/components/admin/reports/ReportToast";
import { useReportToasts } from "@/components/admin/reports/useReportToasts";

const defaultFilters = { search: "", status: "All", type: "All", reason: "All", priority: "All", from: "", to: "", page: 1 };

export default function ReportedContentPage() {
  const { toasts, addToast, dismiss } = useReportToasts();
  const [filters, setFilters] = useState(defaultFilters);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [assignModal, setAssignModal] = useState<string | null>(null);
  const [assignee, setAssignee] = useState("Alex Johnson");

  const { data, mutate } = useSWR(["reported-content", filters], () =>
    fetchReportedContent(filters, { page: filters.page, limit: 20, sortBy: "reportDate", sortDirection: "desc" }),
  );

  const rows = data?.rows ?? [];
  const selectedCount = useMemo(() => selectedIds.length, [selectedIds]);

  if (!data) return <div className="rounded-xl border border-white/10 bg-[#0f1729] p-5 text-slate-300">Loading reported content...</div>;

  return (
    <div>
      <ReportPageHeader title="Reported Content" subtitle="Review and resolve content reports with assignment, prioritization, and bulk actions." />
      <ModerationSubnav />

      <section className="mb-4 rounded-xl border border-white/10 bg-[#0f1729] p-4">
        <div className="grid gap-3 md:grid-cols-4 xl:grid-cols-8">
          <label className="text-xs text-slate-300 xl:col-span-2">Search<Input value={filters.search} onChange={(e) => setFilters((p) => ({ ...p, search: e.target.value, page: 1 }))} placeholder="Report ID, content, reporter" /></label>
          <label className="text-xs text-slate-300">Status<Select value={filters.status} onChange={(e) => setFilters((p) => ({ ...p, status: e.target.value, page: 1 }))}><option>All</option><option>New</option><option>UnderReview</option><option>Resolved</option><option>Dismissed</option></Select></label>
          <label className="text-xs text-slate-300">Content Type<Select value={filters.type} onChange={(e) => setFilters((p) => ({ ...p, type: e.target.value, page: 1 }))}><option>All</option><option>Auction</option><option>User</option><option>Message</option><option>Image</option><option>Description</option></Select></label>
          <label className="text-xs text-slate-300">Reason<Select value={filters.reason} onChange={(e) => setFilters((p) => ({ ...p, reason: e.target.value, page: 1 }))}><option>All</option><option>Offensive Language</option><option>Prohibited Items</option><option>Fraud</option><option>Spam</option><option>Copyright</option><option>Other</option></Select></label>
          <label className="text-xs text-slate-300">Priority<Select value={filters.priority} onChange={(e) => setFilters((p) => ({ ...p, priority: e.target.value, page: 1 }))}><option>All</option><option>High</option><option>Medium</option><option>Low</option></Select></label>
          <label className="text-xs text-slate-300">From<Input type="date" value={filters.from} onChange={(e) => setFilters((p) => ({ ...p, from: e.target.value, page: 1 }))} /></label>
          <label className="text-xs text-slate-300">To<Input type="date" value={filters.to} onChange={(e) => setFilters((p) => ({ ...p, to: e.target.value, page: 1 }))} /></label>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="text-xs text-slate-400">Bulk actions ({selectedCount} selected):</span>
          <button className="rounded-md border border-white/15 px-2 py-1 text-xs hover:bg-white/10" onClick={async () => { await bulkUpdateReportedContent(selectedIds, { status: "UnderReview" }); setSelectedIds([]); await mutate(); addToast("success", "Status updated"); }}>Change Status</button>
          <button className="rounded-md border border-white/15 px-2 py-1 text-xs hover:bg-white/10" onClick={async () => { await bulkUpdateReportedContent(selectedIds, { priority: "High" }); setSelectedIds([]); await mutate(); addToast("success", "Priority updated"); }}>Change Priority</button>
          <button className="rounded-md border border-white/15 px-2 py-1 text-xs hover:bg-white/10" onClick={() => selectedIds[0] && setAssignModal(selectedIds[0])}>Assign Moderator</button>
          <button className="rounded-md border border-rose-500/40 px-2 py-1 text-xs text-rose-200 hover:bg-rose-500/15" onClick={async () => { await bulkUpdateReportedContent(selectedIds, { status: "Dismissed" }); setSelectedIds([]); await mutate(); addToast("success", "Reports dismissed"); }}>Delete/Dismiss</button>
        </div>
      </section>

      <section className="rounded-xl border border-white/10 bg-[#0f1729] p-4">
        <ReportTable
          rows={rows}
          selectedIds={selectedIds}
          onToggle={(id) => setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))}
          onToggleAll={(checked) => setSelectedIds(checked ? rows.map((r) => r.id) : [])}
        />

        <div className="mt-3 flex items-center justify-between text-xs text-slate-300">
          <span>Page {data.page}/{data.totalPages}</span>
          <div className="flex gap-2">
            <button className="rounded-md border border-white/15 px-3 py-1 hover:bg-white/10 disabled:opacity-40" disabled={data.page <= 1} onClick={() => setFilters((p) => ({ ...p, page: p.page - 1 }))}>Previous</button>
            <button className="rounded-md border border-white/15 px-3 py-1 hover:bg-white/10 disabled:opacity-40" disabled={data.page >= data.totalPages} onClick={() => setFilters((p) => ({ ...p, page: p.page + 1 }))}>Next</button>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          <button className="rounded-md border border-emerald-500/40 px-2 py-1 text-xs text-emerald-200 hover:bg-emerald-500/15" onClick={async () => { if (!selectedIds[0]) return; await updateReportedContent(selectedIds[0], { status: "Dismissed" }); await mutate(); addToast("success", "Approved content (dismissed report)"); }}>Approve Content</button>
          <button className="rounded-md border border-rose-500/40 px-2 py-1 text-xs text-rose-200 hover:bg-rose-500/15" onClick={async () => { if (!selectedIds[0]) return; await updateReportedContent(selectedIds[0], { status: "Resolved" }); await mutate(); addToast("success", "Content removal action recorded"); }}>Remove Content</button>
          <button className="rounded-md border border-orange-500/40 px-2 py-1 text-xs text-orange-200 hover:bg-orange-500/15" onClick={() => selectedIds[0] && setAssignModal(selectedIds[0])}>Assign to Moderator</button>
        </div>
      </section>

      <Modal open={Boolean(assignModal)} title="Assign Moderator" onCloseAction={() => setAssignModal(null)}>
        <div className="space-y-3">
          <label className="text-sm text-slate-200">Moderator<Select value={assignee} onChange={(e) => setAssignee(e.target.value)}><option>Alex Johnson</option><option>Mia Patel</option><option>Noah Kim</option><option>Priya Singh</option></Select></label>
          <button className="rounded-lg bg-cyan-400 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-cyan-300" onClick={async () => { if (!assignModal) return; await updateReportedContent(assignModal, { assignedModerator: assignee, status: "UnderReview" }); await mutate(); setAssignModal(null); addToast("success", "Moderator assigned"); }}>Assign</button>
        </div>
      </Modal>

      <ReportToast toasts={toasts} onDismiss={dismiss} />
    </div>
  );
}
