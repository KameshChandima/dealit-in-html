"use client";

import { useMemo, useState } from "react";
import useSWR from "swr";
import { fetchPolicies, updatePolicy } from "@/components/admin/moderation/api";
import { ModerationSubnav } from "@/components/admin/moderation/ModerationSubnav";
import { ReportPageHeader } from "@/components/admin/reports/ReportPageHeader";
import { ComplianceChecklist } from "@/components/admin/moderation/ComplianceChecklist";
import { Input, TextArea } from "@/components/admin/settings/SettingsForm";
import { formatDateTime } from "@/components/admin/moderation/utils";
import { exportReportAsPdf } from "@/components/admin/moderation/reportUtils";

export default function PoliciesPage() {
  const { data, mutate } = useSWR("moderation-policies", fetchPolicies);
  const [editing, setEditing] = useState(false);
  const [content, setContent] = useState("");
  const [summary, setSummary] = useState("");
  const [language, setLanguage] = useState("English");

  const checklist = useMemo(() => [
    { id: "ack-1", label: "Require re-acknowledgment on updates", done: true },
    { id: "ack-2", label: "Publish translated guideline versions", done: false },
    { id: "ack-3", label: "Review enforcement matrix quarterly", done: true },
  ], []);

  if (!data) return <div className="rounded-xl border border-white/10 bg-[#0f1729] p-5 text-slate-300">Loading policies...</div>;

  const current = editing ? content : data.guideline.content;

  return (
    <div>
      <ReportPageHeader
        title="Community Guidelines & Policies"
        subtitle="Manage policy content, enforcement matrix, versions, translations, and acknowledgment workflows."
        actions={<div className="flex gap-2"><button className="rounded-md border border-white/15 px-3 py-2 text-sm hover:bg-white/10" onClick={() => exportReportAsPdf("community-guidelines", [data.guideline.content])}>Export PDF</button><button className="rounded-md border border-white/15 px-3 py-2 text-sm hover:bg-white/10" onClick={() => exportReportAsPdf("community-guidelines", ["HTML export placeholder", data.guideline.content])}>Export HTML/Markdown</button></div>}
      />
      <ModerationSubnav />

      <section className="mb-4 rounded-xl border border-white/10 bg-[#0f1729] p-4">
        <div className="mb-3 flex flex-wrap gap-2">
          <button className="rounded-md border border-white/15 px-3 py-1.5 text-xs hover:bg-white/10" onClick={() => { setEditing(true); setContent(data.guideline.content); }}>Edit Guidelines</button>
          <button className="rounded-md border border-white/15 px-3 py-1.5 text-xs hover:bg-white/10">Preview</button>
          <button className="rounded-md border border-emerald-500/40 px-3 py-1.5 text-xs text-emerald-200 hover:bg-emerald-500/15">Publish</button>
          <label className="flex items-center gap-2 text-xs text-slate-300"><input type="checkbox" />Schedule update</label>
          <Input type="date" className="w-40" />
          <select value={language} onChange={(e) => setLanguage(e.target.value)} className="rounded-md border border-white/15 bg-[#111a2f] px-2 py-1 text-xs text-white"><option>English</option><option>Spanish</option><option>German</option><option>French</option></select>
          <button className="rounded-md border border-white/15 px-3 py-1.5 text-xs hover:bg-white/10">Auto-translate</button>
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <div>
            <p className="mb-2 text-sm font-semibold text-white">Guidelines Editor</p>
            <TextArea rows={20} value={current} onChange={(e) => setContent(e.target.value)} disabled={!editing} />
            {editing && (
              <div className="mt-3 flex gap-2">
                <Input value={summary} onChange={(e) => setSummary(e.target.value)} placeholder="Change summary" />
                <button className="rounded-lg bg-cyan-400 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-cyan-300" onClick={async () => { await updatePolicy(content, summary || "Policy update", "compliance@dealit.io"); await mutate(); setEditing(false); }}>Save</button>
              </div>
            )}
          </div>

          <div>
            <p className="mb-2 text-sm font-semibold text-white">Preview Panel</p>
            <div className="min-h-72 rounded-xl border border-white/10 bg-white/5 p-3 text-sm text-slate-300 whitespace-pre-wrap">{current}</div>
          </div>
        </div>
      </section>

      <section className="mb-4 grid gap-4 lg:grid-cols-2">
        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-4"><p className="mb-2 text-sm font-semibold text-white">Enforcement Policies</p><div className="overflow-x-auto rounded-xl border border-white/10"><table className="min-w-full text-sm"><thead className="bg-white/10 text-xs uppercase tracking-wide text-slate-300"><tr><th className="px-3 py-2 text-left">Violation</th><th className="px-3 py-2 text-left">First Offense</th><th className="px-3 py-2 text-left">Second Offense</th><th className="px-3 py-2 text-left">Third+</th><th className="px-3 py-2 text-left">Notes</th></tr></thead><tbody>{data.enforcement.map((r, i) => <tr key={r.violation} className={i % 2 ? "bg-white/5" : ""}><td className="px-3 py-2 text-slate-200">{r.violation}</td><td className="px-3 py-2 text-slate-300">{r.first}</td><td className="px-3 py-2 text-slate-300">{r.second}</td><td className="px-3 py-2 text-slate-300">{r.third}</td><td className="px-3 py-2 text-slate-300">{r.notes}</td></tr>)}</tbody></table></div></article>
        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-4"><p className="mb-2 text-sm font-semibold text-white">Acknowledgment Tracking</p><ComplianceChecklist items={checklist} /><div className="mt-3 overflow-x-auto rounded-xl border border-white/10"><table className="min-w-full text-xs"><thead className="bg-white/10 text-slate-300"><tr><th className="px-2 py-2 text-left">User</th><th className="px-2 py-2 text-left">Version</th><th className="px-2 py-2 text-left">Acknowledged At</th></tr></thead><tbody>{data.acknowledgments.map((row, i) => <tr key={`${row.user}-${i}`} className={i % 2 ? "bg-white/5" : ""}><td className="px-2 py-2 text-slate-200">{row.user}</td><td className="px-2 py-2 text-slate-300">{row.version}</td><td className="px-2 py-2 text-slate-300">{formatDateTime(row.acknowledgedAt)}</td></tr>)}</tbody></table></div></article>
      </section>

      <section className="rounded-xl border border-white/10 bg-[#0f1729] p-4">
        <p className="mb-2 text-sm font-semibold text-white">Policy Change History</p>
        <div className="overflow-x-auto rounded-xl border border-white/10"><table className="min-w-full text-sm"><thead className="bg-white/10 text-xs uppercase tracking-wide text-slate-300"><tr><th className="px-3 py-2 text-left">Version</th><th className="px-3 py-2 text-left">Effective Date</th><th className="px-3 py-2 text-left">Changed By</th><th className="px-3 py-2 text-left">Change Summary</th><th className="px-3 py-2 text-left">Actions</th></tr></thead><tbody>{data.versions.map((v, i) => <tr key={v.version + i} className={i % 2 ? "bg-white/5" : ""}><td className="px-3 py-2 text-slate-200">{v.version}</td><td className="px-3 py-2 text-slate-300">{formatDateTime(v.effectiveDate)}</td><td className="px-3 py-2 text-slate-300">{v.changedBy}</td><td className="px-3 py-2 text-slate-300">{v.summary}</td><td className="px-3 py-2"><button className="rounded-md border border-white/20 px-2 py-1 text-xs hover:bg-white/10">View/Restore</button></td></tr>)}</tbody></table></div>
      </section>
    </div>
  );
}
