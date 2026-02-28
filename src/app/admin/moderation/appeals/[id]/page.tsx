"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import useSWR from "swr";
import { fetchAppealById, updateAppeal } from "@/components/admin/moderation/api";
import { ModerationSubnav } from "@/components/admin/moderation/ModerationSubnav";
import { StatusBadge } from "@/components/admin/moderation/StatusBadge";
import { ReportPageHeader } from "@/components/admin/reports/ReportPageHeader";
import { Input, Select, TextArea } from "@/components/admin/settings/SettingsForm";
import { Modal } from "@/components/admin/settings/Modal";
import { formatDateTime } from "@/components/admin/moderation/utils";

export default function AppealDetailPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const [requestInfoModal, setRequestInfoModal] = useState(false);
  const [reviewer, setReviewer] = useState("Alex Johnson");
  const [reviewStatus, setReviewStatus] = useState("In Progress");
  const [decision, setDecision] = useState("Approve Appeal");
  const [reviewNotes, setReviewNotes] = useState("");
  const [decisionNotes, setDecisionNotes] = useState("");

  const { data, mutate } = useSWR(["appeal-detail", id], () => fetchAppealById(id));

  if (!data) return <div className="rounded-xl border border-white/10 bg-[#0f1729] p-5 text-slate-300">Loading appeal detail...</div>;

  const { appeal, violation, userContext, timeline, similarAppeals } = data;

  return (
    <div>
      <ReportPageHeader title={`Appeal ${appeal.id}`} subtitle="Full appeal review workflow with context, evidence, and final decisioning." />
      <ModerationSubnav />

      <section className="mb-4 grid gap-4 lg:grid-cols-3">
        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-4 lg:col-span-2">
          <div className="mb-2 flex items-center gap-2"><StatusBadge status={appeal.status} /><span className="text-xs text-slate-400">Created {formatDateTime(appeal.appealDate)}</span></div>
          <p className="text-sm text-slate-300">User: {appeal.user}</p>
          <p className="text-sm text-slate-300">Original violation: {appeal.originalViolation}</p>
          <p className="mt-2 text-xs text-slate-400">Appeal Reason</p><p className="text-sm text-slate-300">{appeal.reason}</p>
          <p className="mt-2 text-xs text-slate-400">Appeal Message</p><p className="text-sm text-slate-300">{appeal.message}</p>
          <div className="mt-3 rounded-lg border border-white/10 bg-white/5 p-3 text-xs text-slate-300">Supporting evidence: No file attachments in mock data.</div>
        </article>
        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-4">
          <p className="text-sm font-semibold text-white">User Profile Context</p>
          <p className="mt-2 text-xs text-slate-400">Account age: {userContext.accountAgeDays} days</p>
          <p className="text-xs text-slate-400">Total violations: {userContext.totalViolations}</p>
          <p className="text-xs text-slate-400">Previous appeals: {userContext.previousAppeals}</p>
          <p className="text-xs text-slate-400">Appeal success rate: {userContext.successRate}%</p>
          <p className="text-xs text-slate-400">Response time: {userContext.responseTimeHours}h</p>
        </article>
      </section>

      <section className="mb-4 rounded-xl border border-white/10 bg-[#0f1729] p-4">
        <p className="mb-2 text-sm font-semibold text-white">Original Violation Details</p>
        <p className="text-sm text-slate-300">Type: {violation?.type ?? "N/A"}</p>
        <p className="text-sm text-slate-300">Reason: {violation?.reason ?? "N/A"}</p>
        <p className="text-sm text-slate-300">Violation date: {violation ? formatDateTime(violation.issueDate) : "N/A"}</p>
        <p className="text-sm text-slate-300">Duration: {violation?.expiryDate ? formatDateTime(violation.expiryDate) : "Permanent/Warning"}</p>
      </section>

      <section className="mb-4 rounded-xl border border-white/10 bg-[#0f1729] p-4">
        <p className="mb-3 text-sm font-semibold text-white">Appeal Review Section</p>
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          <label className="text-xs text-slate-300">Assigned Reviewer<Input value={reviewer} onChange={(e) => setReviewer(e.target.value)} /></label>
          <label className="text-xs text-slate-300">Review Status<Select value={reviewStatus} onChange={(e) => setReviewStatus(e.target.value)}><option>New</option><option>In Progress</option><option>Complete</option></Select></label>
          <label className="text-xs text-slate-300">Decision<Select value={decision} onChange={(e) => setDecision(e.target.value)}><option>Approve Appeal</option><option>Deny Appeal</option><option>Modify Violation</option></Select></label>
          <label className="text-xs text-slate-300">Decision Date<Input value={new Date().toISOString().slice(0, 10)} readOnly /></label>
        </div>
        <label className="mt-3 block text-xs text-slate-300">Reviewer Notes<TextArea rows={3} value={reviewNotes} onChange={(e) => setReviewNotes(e.target.value)} /></label>
        <label className="mt-3 block text-xs text-slate-300">Decision Notes<TextArea rows={3} value={decisionNotes} onChange={(e) => setDecisionNotes(e.target.value)} /></label>
        <label className="mt-3 flex items-center gap-2 text-xs text-slate-300"><input type="checkbox" defaultChecked />Send message to user</label>
        <div className="mt-3 flex flex-wrap gap-2"><button className="rounded-md border border-emerald-500/40 px-3 py-2 text-xs text-emerald-200 hover:bg-emerald-500/15" onClick={async () => { await updateAppeal(id, { status: "Approved" }); await mutate(); }}>Approve Appeal</button><button className="rounded-md border border-rose-500/40 px-3 py-2 text-xs text-rose-200 hover:bg-rose-500/15" onClick={async () => { await updateAppeal(id, { status: "Denied" }); await mutate(); }}>Deny Appeal</button><button className="rounded-md border border-orange-500/40 px-3 py-2 text-xs text-orange-200 hover:bg-orange-500/15" onClick={() => setRequestInfoModal(true)}>Request More Info</button><button className="rounded-md border border-white/20 px-3 py-2 text-xs hover:bg-white/10">Assign Reviewer</button><button className="rounded-md border border-white/20 px-3 py-2 text-xs hover:bg-white/10">Escalate Senior</button><button className="rounded-md border border-white/20 px-3 py-2 text-xs hover:bg-white/10">User Other Appeals</button></div>
      </section>

      <section className="mb-4 grid gap-4 lg:grid-cols-2">
        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-4"><p className="mb-2 text-sm font-semibold text-white">Appeal History Timeline</p><div className="space-y-2 text-xs">{timeline.map((t, i) => <div key={i} className="rounded-lg border border-white/10 bg-white/5 p-2 text-slate-300">{formatDateTime(t.actionDate)} • {t.type} • {t.details}</div>)}</div></article>
        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-4"><p className="mb-2 text-sm font-semibold text-white">Similar Appeals</p><div className="space-y-2 text-xs">{similarAppeals.map((s) => <div key={s.id} className="rounded-lg border border-white/10 bg-white/5 p-2 text-slate-300">{s.id} • {s.reason}</div>)}</div></article>
      </section>

      <Modal open={requestInfoModal} title="Request More Information" onCloseAction={() => setRequestInfoModal(false)}>
        <div className="space-y-3">
          <label className="text-sm text-slate-200">Message<TextArea rows={4} placeholder="Please provide additional evidence for your appeal..." /></label>
          <button className="rounded-lg bg-cyan-400 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-cyan-300" onClick={() => setRequestInfoModal(false)}>Send Request</button>
        </div>
      </Modal>
    </div>
  );
}
