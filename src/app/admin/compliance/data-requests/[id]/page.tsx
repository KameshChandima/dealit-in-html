"use client";

import { useMemo, useState } from "react";
import { useParams } from "next/navigation";
import useSWR from "swr";
import { fetchDataRequestById, updateDataRequest } from "@/components/admin/moderation/api";
import { ComplianceSubnav } from "@/components/admin/moderation/ComplianceSubnav";
import { DeadlineIndicator } from "@/components/admin/moderation/DeadlineIndicator";
import { StatusBadge } from "@/components/admin/moderation/StatusBadge";
import { ReportPageHeader } from "@/components/admin/reports/ReportPageHeader";
import { Select, TextArea } from "@/components/admin/settings/SettingsForm";
import { daysElapsed, formatDateTime } from "@/components/admin/moderation/utils";
import { buildDataPackage } from "@/components/admin/moderation/gdprUtils";

export default function DataRequestDetailPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const [assignedTo, setAssignedTo] = useState("Alex Johnson");
  const [exportFormat, setExportFormat] = useState<"CSV" | "JSON" | "XML">("CSV");
  const [notes, setNotes] = useState("");
  const [denialReason, setDenialReason] = useState("Request manifestly unfounded");
  const [denialExplanation, setDenialExplanation] = useState("");

  const { data, mutate } = useSWR(["data-request-detail", id], () => fetchDataRequestById(id));

  const dataPackage = useMemo(() => {
    if (!data) return "";
    return buildDataPackage(data.processing.collected as never, exportFormat);
  }, [data, exportFormat]);

  if (!data) return <div className="rounded-xl border border-white/10 bg-[#0f1729] p-5 text-slate-300">Loading request detail...</div>;

  const { request, requesterInfo, processing, messages, timeline, extensions } = data;

  return (
    <div>
      <ReportPageHeader title={`Data Request ${request.id}`} subtitle="Fulfill data subject rights with verification, compilation, communication, and deadline tracking." actions={<DeadlineIndicator deadline={request.deadline} />} />
      <ComplianceSubnav />

      <section className="mb-4 grid gap-4 lg:grid-cols-3">
        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-4 lg:col-span-2"><div className="mb-2 flex items-center gap-2"><StatusBadge status={request.status} /><span className="text-xs text-slate-400">{request.requestType}</span></div><p className="text-sm text-slate-300">Request date: {formatDateTime(request.requestDate)}</p><p className="text-sm text-slate-300">Submission method: Online form</p><p className="mt-2 text-sm text-slate-300">Description: {request.description}</p><p className="mt-2 text-xs text-slate-400">Supporting documents: none uploaded in mock data</p></article>
        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-4"><p className="text-sm font-semibold text-white">Requester Information</p><p className="mt-2 text-sm text-slate-300">Name: {request.requester}</p><p className="text-xs text-slate-400">Email: {requesterInfo.email}</p><p className="text-xs text-slate-400">User ID: {requesterInfo.userId}</p><p className="text-xs text-slate-400">Verification: {requesterInfo.verification}</p><p className="text-xs text-slate-400">Contact: {requesterInfo.contact}</p></article>
      </section>

      <section className="mb-4 rounded-xl border border-white/10 bg-[#0f1729] p-4">
        <p className="mb-3 text-sm font-semibold text-white">Processing</p>
        <div className="grid gap-3 md:grid-cols-2">
          <div>
            <p className="mb-2 text-xs text-slate-400">Data Collected</p>
            <div className="grid gap-2">{processing.categories.map((category) => <label key={category} className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-slate-300"><input type="checkbox" className="mr-2" defaultChecked={processing.collected.includes(category)} />{category}</label>)}</div>
          </div>
          <div>
            <label className="text-xs text-slate-300">Data Compilation Status<Select defaultValue={processing.status}><option>Not Started</option><option>In Progress</option><option>Complete</option></Select></label>
            <label className="mt-2 block text-xs text-slate-300">Assigned to<Select value={assignedTo} onChange={(e) => setAssignedTo(e.target.value)}><option>Alex Johnson</option><option>Mia Patel</option><option>Priya Singh</option></Select></label>
            <div className="mt-3"><p className="text-xs text-slate-400">Progress</p><div className="mt-1 h-2 rounded bg-white/10"><div className="h-full rounded bg-cyan-400" style={{ width: `${processing.progress}%` }} /></div><p className="mt-1 text-xs text-slate-300">{processing.progress}%</p></div>
          </div>
        </div>
      </section>

      <section className="mb-4 grid gap-4 lg:grid-cols-2">
        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-4"><p className="mb-2 text-sm font-semibold text-white">Data Export</p><label className="text-xs text-slate-300">Format<Select value={exportFormat} onChange={(e) => setExportFormat(e.target.value as "CSV" | "JSON" | "XML")}><option>CSV</option><option>JSON</option><option>XML</option></Select></label><p className="mt-2 text-xs text-slate-400">Data package ready: {request.status === "Completed" ? "Yes" : "No"}</p><div className="mt-2 max-h-40 overflow-auto rounded-lg border border-white/10 bg-white/5 p-2 text-xs text-slate-300 whitespace-pre-wrap">{dataPackage}</div><div className="mt-3 flex gap-2"><button className="rounded-md border border-white/20 px-2 py-1 text-xs hover:bg-white/10">Download</button><button className="rounded-md border border-cyan-500/40 px-2 py-1 text-xs text-cyan-200 hover:bg-cyan-500/15">Send to Requester</button></div></article>
        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-4"><p className="mb-2 text-sm font-semibold text-white">Communication</p><label className="text-xs text-slate-300">Add Note<TextArea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} /></label><div className="mt-2 space-y-2 text-xs">{messages.map((m, i) => <div key={i} className="rounded-lg border border-white/10 bg-white/5 p-2 text-slate-300">{formatDateTime(m.at)} • {m.by}: {m.text}</div>)}</div><div className="mt-3 flex gap-2"><button className="rounded-md border border-white/20 px-2 py-1 text-xs hover:bg-white/10">Send verification email</button><button className="rounded-md border border-white/20 px-2 py-1 text-xs hover:bg-white/10">Use template</button></div></article>
      </section>

      <section className="mb-4 rounded-xl border border-white/10 bg-[#0f1729] p-4">
        <p className="mb-2 text-sm font-semibold text-white">Decision (Denial if needed)</p>
        <div className="grid gap-3 md:grid-cols-2"><label className="text-xs text-slate-300">Denial Reason<Select value={denialReason} onChange={(e) => setDenialReason(e.target.value)}><option>Request manifestly unfounded</option><option>Request excessive/repetitive</option><option>User identity cannot be verified</option><option>Other legal reason</option></Select></label><label className="text-xs text-slate-300">Denial Explanation<TextArea rows={3} value={denialExplanation} onChange={(e) => setDenialExplanation(e.target.value)} /></label></div>
        <div className="mt-3 flex flex-wrap gap-2"><button className="rounded-md border border-emerald-500/40 px-3 py-2 text-xs text-emerald-200 hover:bg-emerald-500/15" onClick={async () => { await updateDataRequest(id, { status: "Completed", assignedTo }); await mutate(); }}>Mark Request Complete</button><label className="flex items-center gap-2 text-xs text-slate-300"><input type="checkbox" defaultChecked />Send confirmation</label><button className="rounded-md border border-rose-500/40 px-3 py-2 text-xs text-rose-200 hover:bg-rose-500/15" onClick={async () => { await updateDataRequest(id, { status: "Denied" }); await mutate(); }}>Deny Request</button></div>
      </section>

      <section className="rounded-xl border border-white/10 bg-[#0f1729] p-4">
        <p className="mb-2 text-sm font-semibold text-white">Request Timeline & Compliance</p>
        <p className="text-xs text-slate-400">Days elapsed: {daysElapsed(request.requestDate)}</p>
        <p className="text-xs text-slate-400">Days remaining: <DeadlineIndicator deadline={request.deadline} /></p>
        <div className="mt-2 space-y-2 text-xs">{timeline.map((t, i) => <div key={i} className="rounded-lg border border-white/10 bg-white/5 p-2 text-slate-300">{formatDateTime(t.actionDate)} • {t.type} • {t.details}</div>)}</div>
        <p className="mt-3 text-xs text-slate-400">Extension history</p>
        {extensions.map((e, i) => <div key={i} className="text-xs text-slate-300">{formatDateTime(e.at)} • {e.by} • +{e.days} days • {e.reason}</div>)}
      </section>
    </div>
  );
}
