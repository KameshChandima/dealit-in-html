"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import useSWR from "swr";
import { fetchReportedContentById, updateReportedContent } from "@/components/admin/moderation/api";
import { ModerationSubnav } from "@/components/admin/moderation/ModerationSubnav";
import { PriorityBadge } from "@/components/admin/moderation/PriorityBadge";
import { StatusBadge } from "@/components/admin/moderation/StatusBadge";
import { ApprovalModal } from "@/components/admin/moderation/ApprovalModal";
import { Input, Select, TextArea } from "@/components/admin/settings/SettingsForm";
import { ReportPageHeader } from "@/components/admin/reports/ReportPageHeader";
import { ReportToast } from "@/components/admin/reports/ReportToast";
import { useReportToasts } from "@/components/admin/reports/useReportToasts";
import { formatDateTime } from "@/components/admin/moderation/utils";

export default function ReportedContentDetailPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const { toasts, addToast, dismiss } = useReportToasts();
  const [decision, setDecision] = useState("Approve");
  const [decisionReason, setDecisionReason] = useState("Policy Violation");
  const [notes, setNotes] = useState("");
  const [status, setStatus] = useState("UnderReview");
  const [notifyReporter, setNotifyReporter] = useState(true);
  const [notifyCreator, setNotifyCreator] = useState(true);
  const [showModal, setShowModal] = useState(false);

  const { data, mutate } = useSWR(["reported-content-detail", id], () => fetchReportedContentById(id));

  if (!data) return <div className="rounded-xl border border-white/10 bg-[#0f1729] p-5 text-slate-300">Loading report detail...</div>;

  const { report, creatorInfo, moderationHistory, similarReports, timeline } = data;

  return (
    <div>
      <ReportPageHeader title={`Report ${report.id}`} subtitle="Review evidence, decide moderation outcome, and track related actions." />
      <ModerationSubnav />

      <section className="mb-4 grid gap-4 lg:grid-cols-3">
        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-4 lg:col-span-2">
          <div className="mb-3 flex flex-wrap items-center gap-2"><StatusBadge status={report.status} /><PriorityBadge priority={report.priority} /><span className="text-xs text-slate-400">Created {formatDateTime(report.reportDate)}</span></div>
          <p className="text-sm text-slate-300">Reporter: <Link href="#" className="text-cyan-200">{report.reporter}</Link></p>
          <p className="text-sm text-slate-300">Assigned moderator: {report.assignedModerator ?? "Unassigned"}</p>
          <div className="mt-3 rounded-lg border border-white/10 bg-white/5 p-3">
            <p className="text-xs text-slate-400">Content type</p><p className="text-sm text-slate-200">{report.contentType}</p>
            <p className="mt-2 text-xs text-slate-400">Content preview</p><p className="text-sm text-slate-300">{report.contentSummary}</p>
            <p className="mt-2 text-xs text-slate-400">Reason</p><p className="text-sm text-slate-300">{report.reason}</p>
            <p className="mt-2 text-xs text-slate-400">Report details</p><p className="text-sm text-slate-300">{report.description}</p>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <button className="rounded-md border border-white/20 px-3 py-1.5 text-xs hover:bg-white/10">View Full Content</button>
            <button className="rounded-md border border-orange-500/40 px-3 py-1.5 text-xs text-orange-200 hover:bg-orange-500/15">Escalate Legal Team</button>
          </div>
        </article>

        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-4">
          <p className="text-sm font-semibold text-white">Content Creator Info</p>
          <p className="mt-2 text-sm text-slate-300">{creatorInfo.name}</p>
          <p className="text-xs text-slate-400">Account age: {creatorInfo.accountAgeDays} days</p>
          <p className="text-xs text-slate-400">Previous violations: {creatorInfo.previousViolations}</p>
          <p className="text-xs text-slate-400">Previous reports: {creatorInfo.previousReports}</p>
          <p className="text-xs text-slate-400">Trust score: {creatorInfo.trustScore}</p>
          <div className="mt-3 grid gap-2"><button className="rounded-md border border-white/20 px-2 py-1 text-xs hover:bg-white/10">View Profile</button><button className="rounded-md border border-white/20 px-2 py-1 text-xs hover:bg-white/10">View History</button><button className="rounded-md border border-orange-500/40 px-2 py-1 text-xs text-orange-200 hover:bg-orange-500/15">Suspend</button><button className="rounded-md border border-rose-500/40 px-2 py-1 text-xs text-rose-200 hover:bg-rose-500/15">Ban</button></div>
        </article>
      </section>

      <section className="mb-4 rounded-xl border border-white/10 bg-[#0f1729] p-4">
        <p className="mb-3 text-sm font-semibold text-white">Moderation Decision</p>
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          <label className="text-xs text-slate-300">Status<Select value={status} onChange={(e) => setStatus(e.target.value)}><option>New</option><option>UnderReview</option><option>Resolved</option><option>Dismissed</option></Select></label>
          <label className="text-xs text-slate-300">Decision<Select value={decision} onChange={(e) => setDecision(e.target.value)}><option>Approve</option><option>Remove Content</option><option>Restrict Content</option><option>Suspend Creator</option><option>Ban Creator</option><option>Issue Warning</option></Select></label>
          <label className="text-xs text-slate-300">Decision Reason<Select value={decisionReason} onChange={(e) => setDecisionReason(e.target.value)}><option>Policy Violation</option><option>Insufficient Evidence</option><option>Fraud Confirmed</option><option>Spam</option><option>Copyright</option></Select></label>
          <label className="text-xs text-slate-300">Assign Moderator<Input defaultValue={report.assignedModerator ?? ""} /></label>
        </div>
        <label className="mt-3 block text-xs text-slate-300">Additional Notes<TextArea rows={4} value={notes} onChange={(e) => setNotes(e.target.value)} /></label>
        <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-slate-300"><label className="flex items-center gap-2"><input type="checkbox" checked={notifyReporter} onChange={(e) => setNotifyReporter(e.target.checked)} />Notify Reporter</label><label className="flex items-center gap-2"><input type="checkbox" checked={notifyCreator} onChange={(e) => setNotifyCreator(e.target.checked)} />Notify Creator</label><label className="flex items-center gap-2"><input type="checkbox" />Create violation record</label><label className="flex items-center gap-2"><input type="checkbox" />Add to content filter/blacklist</label></div>
        <div className="mt-3 flex flex-wrap gap-2"><button className="rounded-lg bg-cyan-400 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-cyan-300" onClick={() => setShowModal(true)}>Save Decision</button><button className="rounded-md border border-white/20 px-3 py-2 text-xs hover:bg-white/10">Assign Different Moderator</button><button className="rounded-md border border-orange-500/40 px-3 py-2 text-xs text-orange-200 hover:bg-orange-500/15">Request Senior Review</button><button className="rounded-md border border-white/20 px-3 py-2 text-xs hover:bg-white/10">View Content</button></div>
      </section>

      <section className="mb-4 grid gap-4 lg:grid-cols-2">
        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-4"><p className="mb-2 text-sm font-semibold text-white">Moderation History</p><div className="space-y-2 text-xs">{moderationHistory.map((h, i) => <div key={i} className="rounded-lg border border-white/10 bg-white/5 p-2 text-slate-300">{formatDateTime(h.actionDate)} • {h.moderator} • {h.type}</div>)}</div></article>
        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-4"><p className="mb-2 text-sm font-semibold text-white">Similar Reports</p><div className="space-y-2 text-xs">{similarReports.map((s) => <div key={s.id} className="rounded-lg border border-white/10 bg-white/5 p-2 text-slate-300">{s.id} • {s.contentSummary}</div>)}</div></article>
      </section>

      <section className="rounded-xl border border-white/10 bg-[#0f1729] p-4">
        <p className="mb-2 text-sm font-semibold text-white">Moderation Timeline</p>
        <div className="overflow-x-auto rounded-xl border border-white/10"><table className="min-w-full text-sm"><thead className="bg-white/10 text-xs uppercase tracking-wide text-slate-300"><tr><th className="px-3 py-2 text-left">Date</th><th className="px-3 py-2 text-left">Moderator</th><th className="px-3 py-2 text-left">Action</th><th className="px-3 py-2 text-left">Notes</th></tr></thead><tbody>{timeline.map((t, i) => <tr key={`${t.targetId}-${i}`} className={i % 2 ? "bg-white/5" : ""}><td className="px-3 py-2 text-slate-300">{formatDateTime(t.actionDate)}</td><td className="px-3 py-2 text-slate-300">{t.moderator}</td><td className="px-3 py-2 text-slate-200">{t.type}</td><td className="px-3 py-2 text-slate-300">{t.details}</td></tr>)}</tbody></table></div>
      </section>

      <ApprovalModal
        open={showModal}
        title="Confirm Moderation Decision"
        decision={decision}
        onDecisionAction={setDecision}
        reason={decisionReason}
        onReasonAction={setDecisionReason}
        notes={notes}
        onNotesAction={setNotes}
        onCloseAction={() => setShowModal(false)}
        onSaveAction={async () => {
          await updateReportedContent(id, { status: status as never });
          await mutate();
          setShowModal(false);
          addToast("success", "Moderation decision saved");
        }}
      />

      <ReportToast toasts={toasts} onDismiss={dismiss} />
    </div>
  );
}
