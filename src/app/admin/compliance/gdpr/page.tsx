"use client";

import { useState } from "react";
import Link from "next/link";
import useSWR from "swr";
import { fetchGdprData } from "@/components/admin/moderation/api";
import { ComplianceSubnav } from "@/components/admin/moderation/ComplianceSubnav";
import { ComplianceChecklist } from "@/components/admin/moderation/ComplianceChecklist";
import { ReportPageHeader } from "@/components/admin/reports/ReportPageHeader";
import { Modal } from "@/components/admin/settings/Modal";
import { Input, Select, TextArea } from "@/components/admin/settings/SettingsForm";
import { formatDateTime } from "@/components/admin/moderation/utils";

export default function GdprPage() {
  const { data } = useSWR("gdpr-data", fetchGdprData);
  const [openBreach, setOpenBreach] = useState(false);

  if (!data) return <div className="rounded-xl border border-white/10 bg-[#0f1729] p-5 text-slate-300">Loading GDPR data...</div>;

  const done = data.checklist.filter((x) => x.done).length;

  return (
    <div>
      <ReportPageHeader title="GDPR Compliance" subtitle="Manage GDPR controls, processors, retention, user rights workflows, and breach reporting." />
      <ComplianceSubnav />

      <section className="mb-4 grid gap-3 md:grid-cols-3">
        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-3"><p className="text-xs text-slate-400">GDPR Checklist</p><p className="text-lg font-semibold text-white">{done}/{data.checklist.length} complete</p></article>
        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-3"><p className="text-xs text-slate-400">Privacy Policy Version</p><p className="text-lg font-semibold text-white">{data.privacyPolicyVersion}</p><p className="text-xs text-slate-400">Updated {formatDateTime(data.privacyLastUpdated)}</p></article>
        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-3"><p className="text-xs text-slate-400">Audit</p><p className="text-sm text-slate-300">Last: {formatDateTime(data.audit.last)}</p><p className="text-sm text-slate-300">Next: {formatDateTime(data.audit.next)}</p></article>
      </section>

      <section className="mb-4 grid gap-4 lg:grid-cols-2">
        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-4"><p className="mb-2 text-sm font-semibold text-white">GDPR Requirement Checklist</p><ComplianceChecklist items={data.checklist} /></article>
        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-4"><p className="mb-2 text-sm font-semibold text-white">Data Processing & Processors</p><div className="overflow-x-auto rounded-xl border border-white/10"><table className="min-w-full text-sm"><thead className="bg-white/10 text-xs uppercase tracking-wide text-slate-300"><tr><th className="px-3 py-2 text-left">Processor Name</th><th className="px-3 py-2 text-left">Purpose</th><th className="px-3 py-2 text-left">Data Shared</th><th className="px-3 py-2 text-left">DPA Status</th><th className="px-3 py-2 text-left">Actions</th></tr></thead><tbody>{data.processors.map((p, i) => <tr key={p.name} className={i % 2 ? "bg-white/5" : ""}><td className="px-3 py-2 text-slate-200">{p.name}</td><td className="px-3 py-2 text-slate-300">{p.purpose}</td><td className="px-3 py-2 text-slate-300">{p.dataShared}</td><td className="px-3 py-2 text-slate-300">{p.dpaStatus}</td><td className="px-3 py-2"><button className="rounded-md border border-white/20 px-2 py-1 text-xs hover:bg-white/10">Edit/Remove</button></td></tr>)}</tbody></table></div></article>
      </section>

      <section className="mb-4 rounded-xl border border-white/10 bg-[#0f1729] p-4">
        <div className="mb-2 flex items-center justify-between"><p className="text-sm font-semibold text-white">Cookie Consent</p><div className="text-xs text-slate-300">Banner: {data.consentBannerEnabled ? "Enabled" : "Disabled"}</div></div>
        <div className="flex gap-2 text-xs"><button className="rounded-md border border-white/20 px-2 py-1 hover:bg-white/10">Edit Banner</button><button className="rounded-md border border-white/20 px-2 py-1 hover:bg-white/10">Test Banner</button></div>
        <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-5">{data.cookieCategories.map((c) => <label key={c} className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-slate-300"><input type="checkbox" defaultChecked className="mr-2" />{c}</label>)}</div>
        <div className="mt-3 overflow-x-auto rounded-xl border border-white/10"><table className="min-w-full text-xs"><thead className="bg-white/10 text-slate-300"><tr><th className="px-2 py-2 text-left">Date</th><th className="px-2 py-2 text-left">User</th><th className="px-2 py-2 text-left">Choice</th><th className="px-2 py-2 text-left">IP</th><th className="px-2 py-2 text-left">Device</th></tr></thead><tbody>{data.consentLog.map((r, i) => <tr key={i} className={i % 2 ? "bg-white/5" : ""}><td className="px-2 py-2 text-slate-300">{formatDateTime(r.date)}</td><td className="px-2 py-2 text-slate-300">{r.user}</td><td className="px-2 py-2 text-slate-300">{r.choice}</td><td className="px-2 py-2 text-slate-300">{r.ip}</td><td className="px-2 py-2 text-slate-300">{r.device}</td></tr>)}</tbody></table></div>
      </section>

      <section className="mb-4 grid gap-4 lg:grid-cols-2">
        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-4"><p className="mb-2 text-sm font-semibold text-white">Data Retention</p><div className="overflow-x-auto rounded-xl border border-white/10"><table className="min-w-full text-sm"><thead className="bg-white/10 text-xs uppercase tracking-wide text-slate-300"><tr><th className="px-3 py-2 text-left">Data Type</th><th className="px-3 py-2 text-left">Retention</th><th className="px-3 py-2 text-left">Deletion Method</th><th className="px-3 py-2 text-left">Last Review</th></tr></thead><tbody>{data.dataRetention.map((r, i) => <tr key={r.type} className={i % 2 ? "bg-white/5" : ""}><td className="px-3 py-2 text-slate-200">{r.type}</td><td className="px-3 py-2 text-slate-300">{r.period}</td><td className="px-3 py-2 text-slate-300">{r.method}</td><td className="px-3 py-2 text-slate-300">{formatDateTime(r.lastReview)}</td></tr>)}</tbody></table></div><div className="mt-3 flex gap-2"><Select className="max-w-48"><option>Account Data</option><option>Transaction Data</option><option>Logs</option></Select><Input type="number" placeholder="Older than days" className="max-w-40" /><button className="rounded-md border border-rose-500/40 px-3 py-2 text-xs text-rose-200 hover:bg-rose-500/15">Delete</button></div></article>
        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-4"><p className="mb-2 text-sm font-semibold text-white">User Rights</p><div className="space-y-2 text-sm"><p className="text-slate-300">Right to Access: <Link className="text-cyan-200" href="/admin/compliance/data-requests">Data Subject Requests</Link></p><p className="text-slate-300">Right to Erasure: user deletion tool available</p><p className="text-slate-300">Right to Portability: export package generation enabled</p><p className="text-slate-300">Right to Rectification: request correction workflow enabled</p><p className="text-slate-300">Right to Object: objections tracked via request queue</p></div><button className="mt-3 rounded-md border border-orange-500/40 px-3 py-2 text-xs text-orange-200 hover:bg-orange-500/15" onClick={() => setOpenBreach(true)}>Report Data Breach</button></article>
      </section>

      <section className="rounded-xl border border-white/10 bg-[#0f1729] p-4">
        <p className="mb-2 text-sm font-semibold text-white">Breach History</p>
        <div className="overflow-x-auto rounded-xl border border-white/10"><table className="min-w-full text-sm"><thead className="bg-white/10 text-xs uppercase tracking-wide text-slate-300"><tr><th className="px-3 py-2 text-left">Date</th><th className="px-3 py-2 text-left">Description</th><th className="px-3 py-2 text-left">Users Affected</th><th className="px-3 py-2 text-left">Status</th></tr></thead><tbody>{data.breachHistory.map((b, i) => <tr key={i} className={i % 2 ? "bg-white/5" : ""}><td className="px-3 py-2 text-slate-300">{formatDateTime(b.date)}</td><td className="px-3 py-2 text-slate-300">{b.description}</td><td className="px-3 py-2 text-slate-300">{b.usersAffected}</td><td className="px-3 py-2 text-slate-300">{b.status}</td></tr>)}</tbody></table></div>
      </section>

      <Modal open={openBreach} title="Report Data Breach" onCloseAction={() => setOpenBreach(false)}>
        <div className="space-y-3">
          <Input placeholder="Breach description" />
          <Input type="date" />
          <Input placeholder="Data affected" />
          <Input type="number" placeholder="Users impacted" />
          <Input type="date" placeholder="Discovered date" />
          <TextArea rows={3} placeholder="Mitigation steps taken" />
          <label className="flex items-center gap-2 text-sm text-slate-200"><input type="checkbox" />Report to authorities</label>
          <button className="rounded-lg bg-cyan-400 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-cyan-300" onClick={() => setOpenBreach(false)}>Submit</button>
        </div>
      </Modal>
    </div>
  );
}
