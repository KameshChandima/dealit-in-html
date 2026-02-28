"use client";

import { useEffect, useMemo, useState } from "react";
import { fetchFeeConfigurations, fetchFeeExemptions, updateBulkFees, upsertFeeExemption, deleteFeeExemption } from "@/components/admin/settings/api";
import { Modal } from "@/components/admin/settings/Modal";
import { SettingsForm, FieldGrid, FieldLabel, Input, Select } from "@/components/admin/settings/SettingsForm";
import { SettingsPageHeader } from "@/components/admin/settings/SettingsPageHeader";
import { SettingsSubnav } from "@/components/admin/settings/SettingsSubnav";
import { SettingsToast } from "@/components/admin/settings/SettingsToast";
import { StatusBadge } from "@/components/admin/settings/StatusBadge";
import { useSettingsToasts } from "@/components/admin/settings/useSettingsToasts";
import type { FeeConfiguration, FeeExemption } from "@/components/admin/settings/types";
import { formatCurrency, formatDate } from "@/components/admin/settings/utils";

const emptyExemption: FeeExemption = {
  id: "",
  actor: "",
  exemptionType: "category",
  expiryDate: new Date().toISOString(),
  status: "active",
};

export default function FeesSettingsPage() {
  const { toasts, addToast, dismiss } = useSettingsToasts();
  const [loading, setLoading] = useState(true);
  const [fees, setFees] = useState<FeeConfiguration[]>([]);
  const [exemptions, setExemptions] = useState<FeeExemption[]>([]);
  const [delta, setDelta] = useState(5);
  const [effectiveDate, setEffectiveDate] = useState(new Date().toISOString().slice(0, 10));
  const [modal, setModal] = useState<{ open: boolean; item: FeeExemption }>({ open: false, item: emptyExemption });

  useEffect(() => {
    Promise.all([fetchFeeConfigurations(), fetchFeeExemptions()])
      .then(([feeRows, exemptionRows]) => {
        setFees(feeRows);
        setExemptions(exemptionRows);
      })
      .catch(() => addToast("error", "Failed to load fee configuration"))
      .finally(() => setLoading(false));
  }, [addToast]);

  const averageTotalFees = useMemo(() => {
    const percent = fees.reduce((sum, row) => sum + (row.percentage ?? 0), 0);
    const fixed = fees.reduce((sum, row) => sum + row.amount, 0);
    const sampleSale = 500;
    return fixed + (sampleSale * percent) / 100;
  }, [fees]);

  if (loading) {
    return <div className="rounded-xl border border-white/10 bg-[#0f1729] p-5 text-slate-300">Loading fees...</div>;
  }

  async function applyBulkUpdate(sign: 1 | -1) {
    try {
      const rows = await updateBulkFees(sign * delta, new Date(effectiveDate).toISOString());
      setFees(rows);
      addToast("success", `Applied ${sign > 0 ? "increase" : "decrease"} by ${delta}%`);
    } catch {
      addToast("error", "Bulk fee update failed");
    }
  }

  async function saveExemption() {
    try {
      const rows = await upsertFeeExemption(modal.item.id ? modal.item : { ...modal.item, id: "" });
      setExemptions(rows);
      setModal({ open: false, item: emptyExemption });
      addToast("success", "Exemption saved");
    } catch {
      addToast("error", "Failed to save exemption");
    }
  }

  return (
    <div>
      <SettingsPageHeader title="Fees Configuration" subtitle="Consolidated fee schedule, impact analysis, and bulk update controls." />
      <SettingsSubnav />

      <div className="space-y-5">
        <section className="grid gap-4 md:grid-cols-3">
          <article className="rounded-xl border border-white/10 bg-[#0f1729] p-4"><p className="text-xs text-slate-400">Listing Fee</p><p className="mt-1 text-lg font-semibold text-white">{formatCurrency(fees.find((x) => x.type === "Listing Fee")?.amount ?? 0)}</p></article>
          <article className="rounded-xl border border-white/10 bg-[#0f1729] p-4"><p className="text-xs text-slate-400">Final Value Fee</p><p className="mt-1 text-lg font-semibold text-white">{(fees.find((x) => x.type === "Final Value Fee")?.percentage ?? 0).toFixed(2)}%</p></article>
          <article className="rounded-xl border border-white/10 bg-[#0f1729] p-4"><p className="text-xs text-slate-400">Average Total Fees ($500 sample)</p><p className="mt-1 text-lg font-semibold text-cyan-200">{formatCurrency(averageTotalFees)}</p></article>
        </section>

        <SettingsForm title="Complete Fee Schedule">
          <div className="overflow-x-auto rounded-xl border border-white/10">
            <table className="min-w-full text-sm">
              <thead className="bg-white/10 text-xs uppercase text-slate-300"><tr><th className="px-3 py-2 text-left">Fee Type</th><th className="px-3 py-2 text-left">Amount</th><th className="px-3 py-2 text-left">Percentage</th><th className="px-3 py-2 text-left">Overrides</th><th className="px-3 py-2 text-left">Status</th><th className="px-3 py-2 text-left">Actions</th></tr></thead>
              <tbody>
                {fees.map((row, index) => (
                  <tr key={row.id} className={index % 2 ? "bg-white/5" : ""}>
                    <td className="px-3 py-2 text-slate-200">{row.type}</td>
                    <td className="px-3 py-2 text-white">{formatCurrency(row.amount)}</td>
                    <td className="px-3 py-2 text-slate-300">{row.percentage ? `${row.percentage.toFixed(2)}%` : "-"}</td>
                    <td className="px-3 py-2 text-slate-300">{row.categoryOverrides}</td>
                    <td className="px-3 py-2"><StatusBadge status={row.status} /></td>
                    <td className="px-3 py-2"><button className="rounded-md border border-white/20 px-2 py-1 text-xs hover:bg-white/10">Edit</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SettingsForm>

        <SettingsForm title="Fee Impact Analysis">
          <div className="space-y-4">
            {[100, 500, 1000].map((amount) => {
              const fixed = fees.reduce((sum, row) => sum + row.amount, 0);
              const percent = fees.reduce((sum, row) => sum + (row.percentage ?? 0), 0);
              const total = fixed + (amount * percent) / 100;
              const ratio = Math.min(100, (total / amount) * 100);
              return (
                <div key={amount}>
                  <div className="mb-1 flex justify-between text-sm"><span className="text-slate-200">${amount} sale</span><span className="text-cyan-200">{formatCurrency(total)}</span></div>
                  <div className="h-3 rounded-full bg-white/10"><div className="h-3 rounded-full bg-cyan-400" style={{ width: `${ratio}%` }} /></div>
                </div>
              );
            })}
          </div>
        </SettingsForm>

        <SettingsForm title="Bulk Fee Updates" description="Increase or decrease all fees by percentage with effective date scheduling.">
          <FieldGrid>
            <FieldLabel label="Adjustment %"><Input type="number" step="0.1" value={delta} onChange={(event) => setDelta(Number(event.target.value))} /></FieldLabel>
            <FieldLabel label="Effective Date"><Input type="date" value={effectiveDate} onChange={(event) => setEffectiveDate(event.target.value)} /></FieldLabel>
          </FieldGrid>
          <div className="rounded-lg border border-cyan-500/25 bg-cyan-500/10 p-3 text-sm text-cyan-100">
            Impact preview: fees will shift by {delta}% on {effectiveDate}.
          </div>
          <div className="flex gap-2">
            <button className="rounded-lg border border-emerald-500/40 px-4 py-2 text-sm text-emerald-200 hover:bg-emerald-500/15" onClick={() => applyBulkUpdate(1)}>Increase All Fees</button>
            <button className="rounded-lg border border-amber-500/40 px-4 py-2 text-sm text-amber-200 hover:bg-amber-500/15" onClick={() => applyBulkUpdate(-1)}>Decrease All Fees</button>
          </div>
        </SettingsForm>

        <SettingsForm title="Fee Exemptions" actions={<button onClick={() => setModal({ open: true, item: emptyExemption })} className="rounded-lg border border-cyan-500/40 px-3 py-1.5 text-xs text-cyan-200 hover:bg-cyan-500/15">Add Exemption</button>}>
          <div className="overflow-x-auto rounded-xl border border-white/10">
            <table className="min-w-full text-sm">
              <thead className="bg-white/10 text-xs uppercase text-slate-300"><tr><th className="px-3 py-2 text-left">Seller/Buyer</th><th className="px-3 py-2 text-left">Exemption Type</th><th className="px-3 py-2 text-left">Expiry Date</th><th className="px-3 py-2 text-left">Status</th><th className="px-3 py-2 text-left">Actions</th></tr></thead>
              <tbody>
                {exemptions.map((row, index) => (
                  <tr key={row.id} className={index % 2 ? "bg-white/5" : ""}>
                    <td className="px-3 py-2 text-slate-200">{row.actor}</td>
                    <td className="px-3 py-2 capitalize text-slate-300">{row.exemptionType}</td>
                    <td className="px-3 py-2 text-slate-300">{formatDate(row.expiryDate)}</td>
                    <td className="px-3 py-2"><StatusBadge status={row.status} /></td>
                    <td className="px-3 py-2"><div className="flex gap-2"><button className="rounded-md border border-white/20 px-2 py-1 text-xs hover:bg-white/10" onClick={() => setModal({ open: true, item: row })}>Edit</button><button className="rounded-md border border-rose-500/40 px-2 py-1 text-xs text-rose-200 hover:bg-rose-500/15" onClick={async () => { await deleteFeeExemption(row.id); setExemptions((prev) => prev.filter((x) => x.id !== row.id)); addToast("success", "Exemption deleted"); }}>Delete</button></div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SettingsForm>
      </div>

      <Modal open={modal.open} title={`${modal.item.id ? "Edit" : "Add"} Fee Exemption`} onCloseAction={() => setModal({ open: false, item: emptyExemption })}>
        <div className="space-y-3">
          <FieldGrid>
            <FieldLabel label="Seller / Buyer"><Input value={modal.item.actor} onChange={(event) => setModal((prev) => ({ ...prev, item: { ...prev.item, actor: event.target.value } }))} /></FieldLabel>
            <FieldLabel label="Exemption Type"><Select value={modal.item.exemptionType} onChange={(event) => setModal((prev) => ({ ...prev, item: { ...prev.item, exemptionType: event.target.value as FeeExemption["exemptionType"] } }))}><option value="category">Category</option><option value="duration">Duration</option></Select></FieldLabel>
            <FieldLabel label="Expiry Date"><Input type="date" value={modal.item.expiryDate.slice(0, 10)} onChange={(event) => setModal((prev) => ({ ...prev, item: { ...prev.item, expiryDate: new Date(event.target.value).toISOString() } }))} /></FieldLabel>
            <FieldLabel label="Status"><Select value={modal.item.status} onChange={(event) => setModal((prev) => ({ ...prev, item: { ...prev.item, status: event.target.value as FeeExemption["status"] } }))}><option value="active">Active</option><option value="inactive">Inactive</option></Select></FieldLabel>
          </FieldGrid>
          <button onClick={saveExemption} className="rounded-lg bg-cyan-400 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-cyan-300">Save Exemption</button>
        </div>
      </Modal>

      <SettingsToast toasts={toasts} onDismissAction={dismiss} />
    </div>
  );
}
