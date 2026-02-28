"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { RefreshCw } from "lucide-react";
import { ActionModal } from "@/components/admin/btx/ActionModal";
import { DataTableSkeleton } from "@/components/admin/btx/DataTableSkeleton";
import { DisputeStatsCards } from "@/components/admin/btx/DisputeStatsCards";
import { DisputeTable } from "@/components/admin/btx/DisputeTable";
import { useDebouncedValue } from "@/components/admin/btx/useDebouncedValue";
import { addDisputeNote, fetchDisputes, updateDisputeStatus } from "@/components/admin/btx/api";
import type { Dispute, DisputeFilters, DisputeListResponse, DisputeQueryParams } from "@/components/admin/btx/types";
import { EmptyState } from "@/components/admin/users/EmptyState";
import { ToastStack } from "@/components/admin/users/Toast";
import { useToasts } from "@/components/admin/users/useToasts";

type Dialog =
  | { type: "none" }
  | { type: "addNote"; dispute: Dispute }
  | { type: "changeStatus"; dispute: Dispute }
  | { type: "assign"; dispute: Dispute }
  | { type: "resolve"; dispute: Dispute }
  | { type: "close"; dispute: Dispute };

const emptySummary = { totalDisputes: 0, open: 0, underReview: 0, resolved: 0, closed: 0 };

function parseIntSafe(value: string | null, fallback: number) {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

export default function DisputesListPage() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { toasts, addToast, dismiss } = useToasts();

  const page = parseIntSafe(searchParams.get("page"), 1);
  const limitRaw = parseIntSafe(searchParams.get("limit"), 10);
  const limit = [10, 20, 50].includes(limitRaw) ? limitRaw : 10;
  const sortBy = (searchParams.get("sortBy") ?? "createdDate") as DisputeQueryParams["sortBy"];
  const sortDirection = (searchParams.get("sortDirection") ?? "desc") as DisputeQueryParams["sortDirection"];

  const [search, setSearch] = useState(searchParams.get("search") ?? "");
  const [status, setStatus] = useState<DisputeFilters["status"]>((searchParams.get("status") as DisputeFilters["status"]) ?? "all");
  const [reason, setReason] = useState<DisputeFilters["reason"]>((searchParams.get("reason") as DisputeFilters["reason"]) ?? "all");
  const [priority, setPriority] = useState<DisputeFilters["priority"]>((searchParams.get("priority") as DisputeFilters["priority"]) ?? "all");
  const [dateFrom, setDateFrom] = useState(searchParams.get("dateFrom") ?? "");
  const [dateTo, setDateTo] = useState(searchParams.get("dateTo") ?? "");

  const [response, setResponse] = useState<DisputeListResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [dialog, setDialog] = useState<Dialog>({ type: "none" });
  const [dialogLoading, setDialogLoading] = useState(false);
  const [noteText, setNoteText] = useState("");
  const [targetStatus, setTargetStatus] = useState<Dispute["status"]>("under_review");
  const [assignee, setAssignee] = useState("Support A");

  const debouncedSearch = useDebouncedValue(search);

  const query = useMemo(() => ({
    page,
    limit,
    sortBy,
    sortDirection,
    search: debouncedSearch,
    status,
    reason,
    priority,
    dateFrom,
    dateTo,
  }), [page, limit, sortBy, sortDirection, debouncedSearch, status, reason, priority, dateFrom, dateTo]);

  const updateParams = useCallback((next: Partial<Record<string, string | number | undefined>>) => {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(next).forEach(([k, v]) => {
      if (v === undefined || v === "" || v === "all") params.delete(k);
      else params.set(k, String(v));
    });
    const nextQ = params.toString();
    if (nextQ === searchParams.toString()) return;
    router.replace(nextQ ? `${pathname}?${nextQ}` : pathname);
  }, [pathname, router, searchParams]);

  useEffect(() => {
    updateParams({ search: debouncedSearch, status, reason, priority, dateFrom, dateTo, page: 1 });
  }, [debouncedSearch, status, reason, priority, dateFrom, dateTo, updateParams]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    fetchDisputes(query)
      .then((res) => {
        if (!active) return;
        setResponse(res);
        setSelectedIds((prev) => prev.filter((id) => res.disputes.some((d) => d.id === id)));
      })
      .catch((err: unknown) => active && setError(err instanceof Error ? err.message : "Failed to load disputes"))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [query]);

  async function refresh() {
    setLoading(true);
    try {
      setResponse(await fetchDisputes(query));
    } finally {
      setLoading(false);
    }
  }

  function onSort(column: DisputeQueryParams["sortBy"]) {
    const nextDirection = sortBy === column && sortDirection === "asc" ? "desc" : "asc";
    updateParams({ sortBy: column, sortDirection: nextDirection });
  }

  async function runDialogAction() {
    if (dialog.type === "none") return;
    setDialogLoading(true);
    try {
      if (dialog.type === "addNote") {
        await addDisputeNote(dialog.dispute.id, noteText || "Note added from list page", true);
        addToast("success", "Note added");
      }
      if (dialog.type === "changeStatus") {
        await updateDisputeStatus(dialog.dispute.id, targetStatus);
        addToast("success", `Status changed to ${targetStatus}`);
      }
      if (dialog.type === "assign") {
        await addDisputeNote(dialog.dispute.id, `Assigned to ${assignee}`, true);
        addToast("success", `Assigned to ${assignee}`);
      }
      if (dialog.type === "resolve") {
        await updateDisputeStatus(dialog.dispute.id, "resolved", "Resolved from disputes list");
        addToast("success", "Dispute resolved");
      }
      if (dialog.type === "close") {
        await updateDisputeStatus(dialog.dispute.id, "closed", "Closed from disputes list");
        addToast("success", "Dispute closed");
      }
      setDialog({ type: "none" });
      setNoteText("");
      await refresh();
    } catch (err) {
      addToast("error", err instanceof Error ? err.message : "Action failed");
    } finally {
      setDialogLoading(false);
    }
  }

  function renderDialog() {
    if (dialog.type === "none") return null;
    return (
      <ActionModal
        open
        title={dialog.type === "addNote" ? "Add Note" : dialog.type === "changeStatus" ? "Change Dispute Status" : dialog.type === "assign" ? "Assign Support Staff" : dialog.type === "resolve" ? "Resolve Dispute" : "Close Dispute"}
        description="Confirm update"
        confirmLabel="Save"
        confirmClassName="bg-cyan-400 hover:bg-cyan-300"
        loading={dialogLoading}
        onCloseAction={() => setDialog({ type: "none" })}
        onConfirmAction={runDialogAction}
      >
        {dialog.type === "addNote" ? (
          <textarea value={noteText} onChange={(e) => setNoteText(e.target.value)} rows={3} className="w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white" />
        ) : null}
        {dialog.type === "changeStatus" ? (
          <select value={targetStatus} onChange={(e) => setTargetStatus(e.target.value as Dispute["status"])} className="w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white">
            <option className="bg-[#0f1729]" value="open">Open</option>
            <option className="bg-[#0f1729]" value="under_review">Under Review</option>
            <option className="bg-[#0f1729]" value="resolved">Resolved</option>
            <option className="bg-[#0f1729]" value="closed">Closed</option>
          </select>
        ) : null}
        {dialog.type === "assign" ? (
          <select value={assignee} onChange={(e) => setAssignee(e.target.value)} className="w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white">
            <option className="bg-[#0f1729]" value="Support A">Support A</option>
            <option className="bg-[#0f1729]" value="Support B">Support B</option>
            <option className="bg-[#0f1729]" value="Escalations Team">Escalations Team</option>
          </select>
        ) : null}
      </ActionModal>
    );
  }

  const disputes = response?.disputes ?? [];
  const empty = !loading && !error && disputes.length === 0;

  return (
    <div className="mx-auto max-w-[1500px] space-y-5">
      <ToastStack toasts={toasts} onDismissAction={dismiss} />
      {renderDialog()}

      <div>
        <h1 className="text-2xl font-semibold text-white">Dispute Management</h1>
        <p className="mt-1 text-sm text-slate-400">Handle payment issues, delivery complaints, and resolution workflows.</p>
      </div>

      <DisputeStatsCards summary={response?.summary ?? emptySummary} />

      <section className="rounded-2xl border border-white/10 bg-[#0c1426] p-4">
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-6">
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search dispute/transaction/name" className="xl:col-span-2 rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white" />
          <select value={status} onChange={(e) => setStatus(e.target.value as DisputeFilters["status"])} className="rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white">
            <option className="bg-[#0c1426]" value="all">All Status</option>
            <option className="bg-[#0c1426]" value="open">Open</option>
            <option className="bg-[#0c1426]" value="under_review">Under Review</option>
            <option className="bg-[#0c1426]" value="resolved">Resolved</option>
            <option className="bg-[#0c1426]" value="closed">Closed</option>
          </select>
          <select value={reason} onChange={(e) => setReason(e.target.value as DisputeFilters["reason"])} className="rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white">
            <option className="bg-[#0c1426]" value="all">All Reasons</option>
            <option className="bg-[#0c1426]" value="payment_issue">Payment Issue</option>
            <option className="bg-[#0c1426]" value="item_not_received">Item Not Received</option>
            <option className="bg-[#0c1426]" value="item_not_as_described">Item Not As Described</option>
            <option className="bg-[#0c1426]" value="other">Other</option>
          </select>
          <select value={priority} onChange={(e) => setPriority(e.target.value as DisputeFilters["priority"])} className="rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white">
            <option className="bg-[#0c1426]" value="all">All Priority</option>
            <option className="bg-[#0c1426]" value="high">High</option>
            <option className="bg-[#0c1426]" value="medium">Medium</option>
            <option className="bg-[#0c1426]" value="low">Low</option>
          </select>
          <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className="rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white" />
          <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} className="rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white" />
          <select value={String(limit)} onChange={(e) => updateParams({ limit: Number(e.target.value), page: 1 })} className="rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white">
            <option className="bg-[#0c1426]" value="10">10 / page</option>
            <option className="bg-[#0c1426]" value="20">20 / page</option>
            <option className="bg-[#0c1426]" value="50">50 / page</option>
          </select>
        </div>
        <div className="mt-3 flex justify-end">
          <button type="button" onClick={refresh} className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-3 py-1.5 text-xs text-slate-200 hover:bg-white/10"><RefreshCw className="h-3.5 w-3.5" /> Refresh</button>
        </div>
      </section>

      {loading ? <DataTableSkeleton /> : null}
      {!loading && error ? <EmptyState title="Failed to load disputes" description={error} actionLabel="Retry" onAction={refresh} /> : null}
      {empty ? <EmptyState title="No disputes found" description="Adjust filters or search keywords." /> : null}

      {!loading && !error && !empty ? (
        <>
          <DisputeTable
            disputes={disputes}
            selectedIds={selectedIds}
            onSelectAllAction={(checked) => setSelectedIds(checked ? disputes.map((d) => d.id) : [])}
            onSelectOneAction={(id) => setSelectedIds((prev) => prev.includes(id) ? prev.filter((v) => v !== id) : [...prev, id])}
            sortBy={sortBy}
            sortDirection={sortDirection}
            onSortAction={onSort}
            onAddNoteAction={(d) => setDialog({ type: "addNote", dispute: d })}
            onChangeStatusAction={(d) => {
              setTargetStatus(d.status);
              setDialog({ type: "changeStatus", dispute: d });
            }}
            onAssignAction={(d) => setDialog({ type: "assign", dispute: d })}
            onResolveAction={(d) => setDialog({ type: "resolve", dispute: d })}
            onCloseDisputeAction={(d) => setDialog({ type: "close", dispute: d })}
          />
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-400">Page <span className="text-white">{response?.page ?? 1}</span> of <span className="text-white">{response?.totalPages ?? 1}</span></p>
            <div className="flex gap-2">
              <button type="button" disabled={(response?.page ?? 1) <= 1} onClick={() => updateParams({ page: (response?.page ?? 1) - 1 })} className="rounded-lg border border-white/15 px-3 py-1.5 text-sm text-slate-200 disabled:opacity-50">Previous</button>
              <button type="button" disabled={(response?.page ?? 1) >= (response?.totalPages ?? 1)} onClick={() => updateParams({ page: (response?.page ?? 1) + 1 })} className="rounded-lg border border-white/15 px-3 py-1.5 text-sm text-slate-200 disabled:opacity-50">Next</button>
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}
