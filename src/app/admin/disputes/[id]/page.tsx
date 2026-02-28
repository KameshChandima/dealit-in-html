"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowLeft, AlertTriangle, Mail, MessageSquare, ShieldAlert } from "lucide-react";
import { ActionModal } from "@/components/admin/btx/ActionModal";
import { DisputeStatusBadge, PriorityBadge } from "@/components/admin/btx/StatusBadge";
import { EvidenceViewer } from "@/components/admin/btx/EvidenceViewer";
import { NotesSection } from "@/components/admin/btx/NotesSection";
import { Timeline } from "@/components/admin/btx/Timeline";
import { addDisputeNote, fetchDisputeById, updateDisputeStatus } from "@/components/admin/btx/api";
import type { Dispute } from "@/components/admin/btx/types";
import { disputeReasonLabel, formatCurrencyLkr, formatDateTime } from "@/components/admin/btx/utils";
import { DataTableSkeleton } from "@/components/admin/btx/DataTableSkeleton";
import { EmptyState } from "@/components/admin/users/EmptyState";
import { ToastStack } from "@/components/admin/users/Toast";
import { useToasts } from "@/components/admin/users/useToasts";

type Tab = "summary" | "communications" | "evidence" | "resolution" | "activity";
type Dialog = { type: "none" } | { type: "updateStatus" } | { type: "resolve" } | { type: "close" } | { type: "escalate" } | { type: "refund" } | { type: "messageBuyer" } | { type: "messageSeller" };

const tabs: Array<{ id: Tab; label: string }> = [
  { id: "summary", label: "Dispute Summary" },
  { id: "communications", label: "Communications" },
  { id: "evidence", label: "Evidence" },
  { id: "resolution", label: "Resolution" },
  { id: "activity", label: "Activity Log" },
];

export default function DisputeDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { toasts, addToast, dismiss } = useToasts();

  const [dispute, setDispute] = useState<Dispute | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>("summary");
  const [dialog, setDialog] = useState<Dialog>({ type: "none" });
  const [dialogLoading, setDialogLoading] = useState(false);
  const [targetStatus, setTargetStatus] = useState<Dispute["status"]>("under_review");
  const [resolutionText, setResolutionText] = useState("");
  const [refundAmount, setRefundAmount] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    fetchDisputeById(params.id)
      .then((res) => {
        if (!active) return;
        if (!res) {
          setError("Dispute not found");
          return;
        }
        setDispute(res);
      })
      .catch((err: unknown) => active && setError(err instanceof Error ? err.message : "Failed to load dispute"))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [params.id]);

  async function runDialogAction() {
    if (!dispute || dialog.type === "none") return;
    setDialogLoading(true);
    try {
      if (dialog.type === "updateStatus") {
        const next = await updateDisputeStatus(dispute.id, targetStatus);
        setDispute(next);
        addToast("success", `Status updated to ${targetStatus}`);
      }
      if (dialog.type === "resolve") {
        const next = await updateDisputeStatus(dispute.id, "resolved", resolutionText || "Resolved by admin");
        setDispute(next);
        addToast("success", "Dispute resolved");
      }
      if (dialog.type === "close") {
        const next = await updateDisputeStatus(dispute.id, "closed", "Closed by admin");
        setDispute(next);
        addToast("success", "Dispute closed");
      }
      if (dialog.type === "escalate") {
        await addDisputeNote(dispute.id, "Escalated to senior support", true);
        addToast("info", "Dispute escalated");
      }
      if (dialog.type === "refund") {
        addToast("success", `Refund proposal: ${refundAmount || "0"}`);
      }
      if (dialog.type === "messageBuyer") addToast("success", `Message sent to buyer ${dispute.buyer.name}`);
      if (dialog.type === "messageSeller") addToast("success", `Message sent to seller ${dispute.seller.name}`);
      setDialog({ type: "none" });
    } catch (err) {
      addToast("error", err instanceof Error ? err.message : "Action failed");
    } finally {
      setDialogLoading(false);
    }
  }

  if (loading) return <DataTableSkeleton />;
  if (!dispute || error) return <EmptyState title="Dispute not found" description={error ?? "No record found."} actionLabel="Back" onAction={() => router.push("/admin/disputes")} />;

  return (
    <div className="mx-auto max-w-7xl space-y-5">
      <ToastStack toasts={toasts} onDismissAction={dismiss} />
      <ActionModal
        open={dialog.type !== "none"}
        title="Confirm Action"
        description="Apply this change to dispute"
        confirmLabel="Confirm"
        confirmClassName="bg-cyan-400 hover:bg-cyan-300"
        loading={dialogLoading}
        onCloseAction={() => setDialog({ type: "none" })}
        onConfirmAction={runDialogAction}
      >
        {dialog.type === "updateStatus" ? (
          <select value={targetStatus} onChange={(e) => setTargetStatus(e.target.value as Dispute["status"])} className="w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white">
            <option className="bg-[#0f1729]" value="open">Open</option>
            <option className="bg-[#0f1729]" value="under_review">Under Review</option>
            <option className="bg-[#0f1729]" value="resolved">Resolved</option>
            <option className="bg-[#0f1729]" value="closed">Closed</option>
          </select>
        ) : null}
        {dialog.type === "resolve" ? <textarea value={resolutionText} onChange={(e) => setResolutionText(e.target.value)} rows={3} className="w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white" placeholder="Resolution description" /> : null}
        {dialog.type === "refund" ? <input value={refundAmount} onChange={(e) => setRefundAmount(e.target.value)} type="number" className="w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white" placeholder="Refund amount" /> : null}
      </ActionModal>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href="/admin/disputes" className="inline-flex items-center gap-2 text-sm text-slate-300 hover:text-white"><ArrowLeft className="h-4 w-4" /> Back to disputes</Link>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => setDialog({ type: "messageBuyer" })} className="rounded-lg border border-white/20 px-3 py-2 text-sm text-slate-200"><Mail className="mr-1 inline h-4 w-4" />Message Buyer</button>
          <button onClick={() => setDialog({ type: "messageSeller" })} className="rounded-lg border border-white/20 px-3 py-2 text-sm text-slate-200"><Mail className="mr-1 inline h-4 w-4" />Message Seller</button>
          <button onClick={() => setDialog({ type: "updateStatus" })} className="rounded-lg border border-cyan-500/30 bg-cyan-500/10 px-3 py-2 text-sm text-cyan-200"><MessageSquare className="mr-1 inline h-4 w-4" />Update Status</button>
          <button onClick={() => setDialog({ type: "resolve" })} className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-200">Resolve</button>
          <button onClick={() => setDialog({ type: "close" })} className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-sm text-rose-200">Close</button>
          <button onClick={() => setDialog({ type: "escalate" })} className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-sm text-amber-200"><AlertTriangle className="mr-1 inline h-4 w-4" />Escalate</button>
          <button onClick={() => setDialog({ type: "refund" })} className="rounded-lg border border-violet-500/30 bg-violet-500/10 px-3 py-2 text-sm text-violet-200"><ShieldAlert className="mr-1 inline h-4 w-4" />Refund Transaction</button>
        </div>
      </div>

      <section className="rounded-2xl border border-white/10 bg-[#0c1426] p-4">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-xl font-semibold text-white">{dispute.id}</h1>
          <DisputeStatusBadge status={dispute.status} />
          <PriorityBadge priority={dispute.priority} />
          <span className="text-xs text-slate-400">Created {formatDateTime(dispute.createdDate)}</span>
        </div>
        <p className="mt-2 text-sm text-slate-300">Transaction: <Link className="text-cyan-200 hover:underline" href={`/admin/transactions/${dispute.transactionId}`}>{dispute.transactionId}</Link> • {dispute.transactionTitle}</p>
      </section>

      <section className="rounded-2xl border border-white/10 bg-[#0c1426] p-4">
        <div className="mb-4 flex flex-wrap gap-2 border-b border-white/10 pb-3">
          {tabs.map((t) => (
            <button key={t.id} onClick={() => setTab(t.id)} className={`rounded px-3 py-1.5 text-sm ${tab === t.id ? "bg-cyan-500/15 text-cyan-100" : "text-slate-300 hover:bg-white/10"}`}>{t.label}</button>
          ))}
        </div>

        {tab === "summary" ? (
          <div className="grid gap-4 lg:grid-cols-2">
            <article className="rounded-lg border border-white/10 p-3 text-sm text-slate-300">
              <h3 className="text-sm font-semibold text-white">Related Transaction</h3>
              <p className="mt-2">ID: {dispute.transactionId}</p>
              <p>Amount: {formatCurrencyLkr(dispute.amountInvolved)}</p>
              <p>Buyer: {dispute.buyer.name}</p>
              <p>Seller: {dispute.seller.name}</p>
            </article>
            <article className="rounded-lg border border-white/10 p-3 text-sm text-slate-300">
              <h3 className="text-sm font-semibold text-white">Dispute Details</h3>
              <p className="mt-2">Reason: {disputeReasonLabel[dispute.reason]}</p>
              <p>Reporter: {dispute.reporter}</p>
              <p>Description: {dispute.description}</p>
              <p>Assigned to: {dispute.assignedTo || "-"}</p>
            </article>
          </div>
        ) : null}

        {tab === "communications" ? (
          <NotesSection messages={dispute.messages} onAddAction={async (message, internalOnly) => {
            const next = await addDisputeNote(dispute.id, message, internalOnly);
            setDispute(next);
            addToast("success", "Note added");
          }} />
        ) : null}

        {tab === "evidence" ? <EvidenceViewer evidence={dispute.evidence} /> : null}

        {tab === "resolution" ? (
          <div className="space-y-2 text-sm text-slate-300">
            <p>Status: {dispute.status}</p>
            <p>Resolution type: {dispute.resolutionType || "-"}</p>
            <p>Resolution description: {dispute.resolutionDescription || "-"}</p>
            <p>Resolved date: {dispute.resolvedDate ? formatDateTime(dispute.resolvedDate) : "-"}</p>
            <p>Proposed refund: {dispute.proposedRefundAmount ? formatCurrencyLkr(dispute.proposedRefundAmount) : "-"}</p>
          </div>
        ) : null}

        {tab === "activity" ? <Timeline entries={dispute.activityLog} formatDateTime={formatDateTime} /> : null}
      </section>
    </div>
  );
}
