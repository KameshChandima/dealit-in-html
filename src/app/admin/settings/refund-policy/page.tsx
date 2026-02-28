"use client";

import { useEffect, useState } from "react";
import { fetchRefundPolicy, updateRefundPolicy } from "@/components/admin/settings/api";
import { Modal } from "@/components/admin/settings/Modal";
import { SettingsForm, FieldGrid, FieldLabel, Input, Select, TextArea } from "@/components/admin/settings/SettingsForm";
import { SettingsPageHeader } from "@/components/admin/settings/SettingsPageHeader";
import { SettingsSubnav } from "@/components/admin/settings/SettingsSubnav";
import { SettingsToast } from "@/components/admin/settings/SettingsToast";
import { StatusBadge } from "@/components/admin/settings/StatusBadge";
import { useSettingsToasts } from "@/components/admin/settings/useSettingsToasts";
import type { CategoryRefundPolicy, RefundPolicy, SellerRefundPolicy } from "@/components/admin/settings/types";

const emptyCategoryPolicy: CategoryRefundPolicy = {
  id: "",
  category: "",
  allowRefunds: true,
  deadlineDays: 14,
  returnShippingPaidBy: "buyer",
};

const emptySellerPolicy: SellerRefundPolicy = {
  id: "",
  seller: "",
  policyType: "Stricter",
  details: "",
  status: "active",
};

export default function RefundPolicyPage() {
  const { toasts, addToast, dismiss } = useSettingsToasts();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [policy, setPolicy] = useState<RefundPolicy | null>(null);
  const [categoryModal, setCategoryModal] = useState<{ open: boolean; item: CategoryRefundPolicy }>({ open: false, item: emptyCategoryPolicy });
  const [sellerModal, setSellerModal] = useState<{ open: boolean; item: SellerRefundPolicy }>({ open: false, item: emptySellerPolicy });
  const [previewText, setPreviewText] = useState(false);

  useEffect(() => {
    fetchRefundPolicy()
      .then(setPolicy)
      .catch(() => addToast("error", "Failed to load refund policy"))
      .finally(() => setLoading(false));
  }, [addToast]);

  if (loading || !policy) {
    return <div className="rounded-xl border border-white/10 bg-[#0f1729] p-5 text-slate-300">Loading refund policy...</div>;
  }

  async function savePolicy() {
    if (!policy) return;
    const current = policy;
    setSaving(true);
    try {
      const saved = await updateRefundPolicy(current);
      setPolicy(saved);
      addToast("success", "Refund policy saved");
    } catch {
      addToast("error", "Failed to save refund policy");
    } finally {
      setSaving(false);
    }
  }

  function upsertCategory() {
    const item = categoryModal.item;
    if (!item.id) {
      setPolicy((prev) => prev ? { ...prev, categoryPolicies: [{ ...item, id: `rc-${Date.now()}` }, ...prev.categoryPolicies] } : prev);
    } else {
      setPolicy((prev) => prev ? { ...prev, categoryPolicies: prev.categoryPolicies.map((row) => row.id === item.id ? item : row) } : prev);
    }
    setCategoryModal({ open: false, item: emptyCategoryPolicy });
  }

  function upsertSeller() {
    const item = sellerModal.item;
    if (!item.id) {
      setPolicy((prev) => prev ? { ...prev, sellerPolicies: [{ ...item, id: `rs-${Date.now()}` }, ...prev.sellerPolicies] } : prev);
    } else {
      setPolicy((prev) => prev ? { ...prev, sellerPolicies: prev.sellerPolicies.map((row) => row.id === item.id ? item : row) } : prev);
    }
    setSellerModal({ open: false, item: emptySellerPolicy });
  }

  return (
    <div>
      <SettingsPageHeader title="Refund Policy Settings" subtitle="Define global refund rules, category/seller overrides, and dispute behavior." actions={<button onClick={savePolicy} disabled={saving} className="rounded-lg bg-cyan-400 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-cyan-300 disabled:opacity-60">{saving ? "Saving..." : "Save"}</button>} />
      <SettingsSubnav />

      <div className="space-y-5">
        <SettingsForm title="General Refund Settings">
          <FieldGrid>
            <label className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 p-3 text-sm"><input type="checkbox" checked={policy.allowRefunds} onChange={(event) => setPolicy((prev) => prev ? { ...prev, allowRefunds: event.target.checked } : prev)} /> Allow refunds</label>
            <FieldLabel label="Refund request deadline (days)"><Input type="number" value={policy.deadline} onChange={(event) => setPolicy((prev) => prev ? { ...prev, deadline: Number(event.target.value) } : prev)} /></FieldLabel>
            <label className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 p-3 text-sm"><input type="checkbox" checked={policy.allowPartial} onChange={(event) => setPolicy((prev) => prev ? { ...prev, allowPartial: event.target.checked } : prev)} /> Allow partial refunds</label>
            <label className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 p-3 text-sm"><input type="checkbox" checked={policy.allowExchanges} onChange={(event) => setPolicy((prev) => prev ? { ...prev, allowExchanges: event.target.checked } : prev)} /> Allow exchanges instead of refunds</label>
          </FieldGrid>
          <div className="rounded-lg border border-white/10 bg-white/5 p-3 text-sm">
            <p className="mb-2 text-slate-200">Refund reason types</p>
            <div className="grid gap-2 md:grid-cols-2">
              {["Not As Described", "Item Not Received", "Changed Mind", "Other"].map((reason) => (
                <label key={reason} className="flex items-center gap-2 text-sm text-slate-300">
                  <input
                    type="checkbox"
                    checked={policy.reasonTypes.includes(reason)}
                    onChange={(event) =>
                      setPolicy((prev) => prev ? {
                        ...prev,
                        reasonTypes: event.target.checked ? [...prev.reasonTypes, reason] : prev.reasonTypes.filter((x) => x !== reason),
                      } : prev)
                    }
                  />
                  {reason}
                </label>
              ))}
            </div>
          </div>
        </SettingsForm>

        <SettingsForm title="Refund Processing">
          <FieldGrid>
            <FieldLabel label="Refund processing time (days)"><Input type="number" value={policy.processingTime} onChange={(event) => setPolicy((prev) => prev ? { ...prev, processingTime: Number(event.target.value) } : prev)} /></FieldLabel>
            <FieldLabel label="Refund method"><Select value={policy.method} onChange={(event) => setPolicy((prev) => prev ? { ...prev, method: event.target.value as RefundPolicy["method"] } : prev)}><option value="original">Original Payment Method</option><option value="store_credit">Store Credit</option><option value="seller_choice">Seller&apos;s Choice</option></Select></FieldLabel>
            <label className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 p-3 text-sm"><input type="checkbox" checked={policy.deductShipping} onChange={(event) => setPolicy((prev) => prev ? { ...prev, deductShipping: event.target.checked } : prev)} /> Deduct shipping costs on refund</label>
            <FieldLabel label="Restocking fee %"><Input type="number" step="0.1" value={policy.restockingFee ?? ""} onChange={(event) => setPolicy((prev) => prev ? { ...prev, restockingFee: event.target.value === "" ? undefined : Number(event.target.value) } : prev)} /></FieldLabel>
            <FieldLabel label="Return shipping paid by"><Select value={policy.returnShippingPaidBy} onChange={(event) => setPolicy((prev) => prev ? { ...prev, returnShippingPaidBy: event.target.value as RefundPolicy["returnShippingPaidBy"] } : prev)}><option value="seller">Seller</option><option value="buyer">Buyer</option><option value="both">Each Party</option></Select></FieldLabel>
          </FieldGrid>
        </SettingsForm>

        <SettingsForm title="Category-Specific Refund Policies" actions={<button onClick={() => setCategoryModal({ open: true, item: emptyCategoryPolicy })} className="rounded-lg border border-cyan-500/40 px-3 py-1.5 text-xs text-cyan-200 hover:bg-cyan-500/15">Add Category Override</button>}>
          <div className="overflow-x-auto rounded-xl border border-white/10">
            <table className="min-w-full text-sm">
              <thead className="bg-white/10 text-xs uppercase text-slate-300"><tr><th className="px-3 py-2 text-left">Category</th><th className="px-3 py-2 text-left">Allow Refunds</th><th className="px-3 py-2 text-left">Deadline</th><th className="px-3 py-2 text-left">Return Shipping Paid By</th><th className="px-3 py-2 text-left">Actions</th></tr></thead>
              <tbody>
                {policy.categoryPolicies.map((row, index) => (
                  <tr key={row.id} className={index % 2 ? "bg-white/5" : ""}><td className="px-3 py-2 text-slate-200">{row.category}</td><td className="px-3 py-2 text-slate-300">{row.allowRefunds ? "Yes" : "No"}</td><td className="px-3 py-2 text-slate-300">{row.deadlineDays} days</td><td className="px-3 py-2 capitalize text-slate-300">{row.returnShippingPaidBy}</td><td className="px-3 py-2"><div className="flex gap-2"><button className="rounded-md border border-white/20 px-2 py-1 text-xs hover:bg-white/10" onClick={() => setCategoryModal({ open: true, item: row })}>Edit</button><button className="rounded-md border border-rose-500/40 px-2 py-1 text-xs text-rose-200 hover:bg-rose-500/15" onClick={() => setPolicy((prev) => prev ? { ...prev, categoryPolicies: prev.categoryPolicies.filter((x) => x.id !== row.id) } : prev)}>Delete</button></div></td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </SettingsForm>

        <SettingsForm title="Seller-Specific Refund Policies" actions={<button onClick={() => setSellerModal({ open: true, item: emptySellerPolicy })} className="rounded-lg border border-cyan-500/40 px-3 py-1.5 text-xs text-cyan-200 hover:bg-cyan-500/15">Add Seller Policy</button>}>
          <div className="overflow-x-auto rounded-xl border border-white/10">
            <table className="min-w-full text-sm">
              <thead className="bg-white/10 text-xs uppercase text-slate-300"><tr><th className="px-3 py-2 text-left">Seller</th><th className="px-3 py-2 text-left">Policy Type</th><th className="px-3 py-2 text-left">Custom Details</th><th className="px-3 py-2 text-left">Status</th><th className="px-3 py-2 text-left">Actions</th></tr></thead>
              <tbody>
                {policy.sellerPolicies.map((row, index) => (
                  <tr key={row.id} className={index % 2 ? "bg-white/5" : ""}><td className="px-3 py-2 text-slate-200">{row.seller}</td><td className="px-3 py-2 text-slate-300">{row.policyType}</td><td className="px-3 py-2 text-slate-300">{row.details}</td><td className="px-3 py-2"><StatusBadge status={row.status} /></td><td className="px-3 py-2"><div className="flex gap-2"><button className="rounded-md border border-white/20 px-2 py-1 text-xs hover:bg-white/10" onClick={() => setSellerModal({ open: true, item: row })}>Edit</button><button className="rounded-md border border-rose-500/40 px-2 py-1 text-xs text-rose-200 hover:bg-rose-500/15" onClick={() => setPolicy((prev) => prev ? { ...prev, sellerPolicies: prev.sellerPolicies.filter((x) => x.id !== row.id) } : prev)}>Delete</button></div></td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </SettingsForm>

        <SettingsForm title="Refund Policy Text">
          <TextArea rows={7} value={policy.policyText} onChange={(event) => setPolicy((prev) => prev ? { ...prev, policyText: event.target.value } : prev)} />
          <div className="flex gap-2">
            <button className="rounded-lg border border-white/15 px-3 py-2 text-sm hover:bg-white/10" onClick={() => setPreviewText((x) => !x)}>{previewText ? "Hide Preview" : "Preview"}</button>
            <button className="rounded-lg border border-cyan-500/40 px-3 py-2 text-sm text-cyan-200 hover:bg-cyan-500/15" onClick={() => setPolicy((prev) => prev ? { ...prev, policyText: "Refunds may be requested within the configured period. Returned items are reviewed before funds are released." } : prev)}>Use Template</button>
          </div>
          {previewText && <div className="rounded-lg border border-white/10 bg-white/5 p-4 text-sm text-slate-200 whitespace-pre-wrap">{policy.policyText}</div>}
        </SettingsForm>

        <SettingsForm title="Disputes & Non-Compliance">
          <FieldGrid>
            <FieldLabel label="If seller refuses refund"><TextArea rows={3} value={policy.sellerRefusalOutcome} onChange={(event) => setPolicy((prev) => prev ? { ...prev, sellerRefusalOutcome: event.target.value } : prev)} /></FieldLabel>
            <FieldLabel label="Admin intervention threshold"><Input type="number" step="0.01" value={policy.adminInterventionThreshold} onChange={(event) => setPolicy((prev) => prev ? { ...prev, adminInterventionThreshold: Number(event.target.value) } : prev)} /></FieldLabel>
            <FieldLabel label="Automatic refund trigger"><TextArea rows={3} value={policy.autoRefundTrigger} onChange={(event) => setPolicy((prev) => prev ? { ...prev, autoRefundTrigger: event.target.value } : prev)} /></FieldLabel>
          </FieldGrid>
        </SettingsForm>
      </div>

      <Modal open={categoryModal.open} title={`${categoryModal.item.id ? "Edit" : "Add"} Category Policy`} onCloseAction={() => setCategoryModal({ open: false, item: emptyCategoryPolicy })}>
        <div className="space-y-3">
          <FieldGrid>
            <FieldLabel label="Category"><Input value={categoryModal.item.category} onChange={(event) => setCategoryModal((prev) => ({ ...prev, item: { ...prev.item, category: event.target.value } }))} /></FieldLabel>
            <label className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 p-3 text-sm"><input type="checkbox" checked={categoryModal.item.allowRefunds} onChange={(event) => setCategoryModal((prev) => ({ ...prev, item: { ...prev.item, allowRefunds: event.target.checked } }))} /> Allow refunds</label>
            <FieldLabel label="Deadline days"><Input type="number" value={categoryModal.item.deadlineDays} onChange={(event) => setCategoryModal((prev) => ({ ...prev, item: { ...prev.item, deadlineDays: Number(event.target.value) } }))} /></FieldLabel>
            <FieldLabel label="Return shipping paid by"><Select value={categoryModal.item.returnShippingPaidBy} onChange={(event) => setCategoryModal((prev) => ({ ...prev, item: { ...prev.item, returnShippingPaidBy: event.target.value as CategoryRefundPolicy["returnShippingPaidBy"] } }))}><option value="seller">Seller</option><option value="buyer">Buyer</option><option value="both">Each Party</option></Select></FieldLabel>
          </FieldGrid>
          <button onClick={upsertCategory} className="rounded-lg bg-cyan-400 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-cyan-300">Save Category Policy</button>
        </div>
      </Modal>

      <Modal open={sellerModal.open} title={`${sellerModal.item.id ? "Edit" : "Add"} Seller Policy`} onCloseAction={() => setSellerModal({ open: false, item: emptySellerPolicy })}>
        <div className="space-y-3">
          <FieldGrid>
            <FieldLabel label="Seller"><Input value={sellerModal.item.seller} onChange={(event) => setSellerModal((prev) => ({ ...prev, item: { ...prev.item, seller: event.target.value } }))} /></FieldLabel>
            <FieldLabel label="Policy Type"><Input value={sellerModal.item.policyType} onChange={(event) => setSellerModal((prev) => ({ ...prev, item: { ...prev.item, policyType: event.target.value } }))} /></FieldLabel>
            <FieldLabel label="Details"><TextArea rows={3} value={sellerModal.item.details} onChange={(event) => setSellerModal((prev) => ({ ...prev, item: { ...prev.item, details: event.target.value } }))} /></FieldLabel>
            <FieldLabel label="Status"><Select value={sellerModal.item.status} onChange={(event) => setSellerModal((prev) => ({ ...prev, item: { ...prev.item, status: event.target.value as SellerRefundPolicy["status"] } }))}><option value="active">Active</option><option value="inactive">Inactive</option></Select></FieldLabel>
          </FieldGrid>
          <button onClick={upsertSeller} className="rounded-lg bg-cyan-400 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-cyan-300">Save Seller Policy</button>
        </div>
      </Modal>

      <SettingsToast toasts={toasts} onDismissAction={dismiss} />
    </div>
  );
}
