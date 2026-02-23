"use client";

import { useState } from "react";
import useSWR from "swr";
import { fetchAgeVerificationData } from "@/components/admin/moderation/api";
import { ComplianceSubnav } from "@/components/admin/moderation/ComplianceSubnav";
import { ReportPageHeader } from "@/components/admin/reports/ReportPageHeader";
import { Input, Select } from "@/components/admin/settings/SettingsForm";

export default function AgeVerificationPage() {
  const { data } = useSWR("age-verification", fetchAgeVerificationData);
  const [provider, setProvider] = useState("AgeCheckPro");

  if (!data) return <div className="rounded-xl border border-white/10 bg-[#0f1729] p-5 text-slate-300">Loading age verification settings...</div>;

  return (
    <div>
      <ReportPageHeader title="Age Verification Settings" subtitle="Configure age requirements, verification methods, provider integration, and reporting." />
      <ComplianceSubnav />

      <section className="mb-4 grid gap-4 lg:grid-cols-2">
        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-4">
          <p className="mb-2 text-sm font-semibold text-white">Age Verification Requirements</p>
          <div className="grid gap-3 md:grid-cols-2">
            <label className="text-xs text-slate-300">Minimum age requirement<Input type="number" defaultValue={data.minimumAge} /></label>
            <label className="text-xs text-slate-300">Require age verification for categories<Select><option>Wine & Spirits</option><option>Vape Products</option><option>Collectible Knives</option></Select></label>
          </div>
          <div className="mt-3 space-y-2 text-sm text-slate-300"><label className="flex items-center gap-2"><input type="checkbox" defaultChecked={data.requireAllUsers} />Require for all users</label><label className="flex items-center gap-2"><input type="checkbox" defaultChecked={data.requireSellers} />Require for sellers</label></div>
        </article>

        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-4">
          <p className="mb-2 text-sm font-semibold text-white">Verification Methods</p>
          <div className="space-y-2 text-sm text-slate-300">{data.methods.map((m) => <label key={m} className="flex items-center gap-2"><input type="checkbox" defaultChecked />{m}</label>)}</div>
          <p className="mt-3 text-xs text-slate-400">Required methods: {data.requiredMethods.join(", ")}</p>
        </article>
      </section>

      <section className="mb-4 grid gap-4 lg:grid-cols-2">
        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-4">
          <p className="mb-2 text-sm font-semibold text-white">Third-party Service Integration</p>
          <label className="text-xs text-slate-300">Provider<Select value={provider} onChange={(e) => setProvider(e.target.value)}><option>AgeCheckPro</option><option>VerifyAge API</option><option>AgePass</option></Select></label>
          <label className="mt-2 block text-xs text-slate-300">API Key<Input type="password" value="***************" readOnly /></label>
          <label className="mt-2 block text-xs text-slate-300">API Secret<Input type="password" value="***************" readOnly /></label>
          <div className="mt-3 flex gap-2"><button className="rounded-md border border-white/20 px-3 py-1.5 text-xs hover:bg-white/10">Test Integration</button><span className="text-xs text-emerald-300">Service status: {data.serviceStatus}</span></div>
        </article>

        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-4">
          <p className="mb-2 text-sm font-semibold text-white">Verification Process</p>
          <div className="space-y-2 text-sm text-slate-300"><label className="flex items-center gap-2"><input type="checkbox" defaultChecked={data.failedHandling.autoSuspend} />Auto-suspend on failure</label><label className="flex items-center gap-2"><input type="checkbox" defaultChecked={data.failedHandling.manualReview} />Manual review on failure</label><label className="flex items-center gap-2"><input type="checkbox" defaultChecked={data.reverificationOnChanges} />Reverify on major changes</label></div>
          <label className="mt-2 block text-xs text-slate-300">Reverification every (years)<Input type="number" defaultValue={data.reverificationYears} /></label>
        </article>
      </section>

      <section className="mb-4 rounded-xl border border-white/10 bg-[#0f1729] p-4">
        <p className="mb-2 text-sm font-semibold text-white">Age-Restricted Categories</p>
        <div className="overflow-x-auto rounded-xl border border-white/10"><table className="min-w-full text-sm"><thead className="bg-white/10 text-xs uppercase tracking-wide text-slate-300"><tr><th className="px-3 py-2 text-left">Category</th><th className="px-3 py-2 text-left">Age Requirement</th><th className="px-3 py-2 text-left">Status</th><th className="px-3 py-2 text-left">Actions</th></tr></thead><tbody>{data.ageRestrictedCategories.map((c, i) => <tr key={c.category} className={i % 2 ? "bg-white/5" : ""}><td className="px-3 py-2 text-slate-200">{c.category}</td><td className="px-3 py-2 text-slate-300">{c.ageRequirement}</td><td className="px-3 py-2 text-slate-300">{c.status}</td><td className="px-3 py-2"><button className="rounded-md border border-white/20 px-2 py-1 text-xs hover:bg-white/10">Edit</button></td></tr>)}</tbody></table></div>
      </section>

      <section className="mb-4 rounded-xl border border-white/10 bg-[#0f1729] p-4">
        <p className="mb-2 text-sm font-semibold text-white">Verification Records</p>
        <div className="overflow-x-auto rounded-xl border border-white/10"><table className="min-w-full text-sm"><thead className="bg-white/10 text-xs uppercase tracking-wide text-slate-300"><tr><th className="px-3 py-2 text-left">User</th><th className="px-3 py-2 text-left">Method</th><th className="px-3 py-2 text-left">Verification Date</th><th className="px-3 py-2 text-left">Status</th><th className="px-3 py-2 text-left">Actions</th></tr></thead><tbody>{data.records.map((r, i) => <tr key={`${r.user}-${i}`} className={i % 2 ? "bg-white/5" : ""}><td className="px-3 py-2 text-slate-300">{r.user}</td><td className="px-3 py-2 text-slate-300">{r.method}</td><td className="px-3 py-2 text-slate-300">{new Date(r.date).toLocaleDateString()}</td><td className="px-3 py-2 text-slate-300">{r.status}</td><td className="px-3 py-2"><button className="rounded-md border border-white/20 px-2 py-1 text-xs hover:bg-white/10">View</button></td></tr>)}</tbody></table></div>
        <button className="mt-3 rounded-md border border-cyan-500/40 px-3 py-1.5 text-xs text-cyan-200 hover:bg-cyan-500/15">Export Verification Report</button>
      </section>

      <section className="rounded-xl border border-white/10 bg-[#0f1729] p-4"><p className="text-sm font-semibold text-white">Compliance Metrics</p><p className="mt-2 text-sm text-slate-300">Verified users: {data.metrics.verifiedPercent}%</p><p className="text-sm text-slate-300">Verification success rate: {data.metrics.successRate}%</p><p className="text-sm text-slate-300">Average verification time: {data.metrics.avgTimeHours} hours</p></section>
    </div>
  );
}
