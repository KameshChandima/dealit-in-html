"use client";

import { useEffect, useState } from "react";
import { deletePromotion, fetchPromotions, upsertPromotion } from "@/components/admin/settings/api";
import { ConfirmDialog } from "@/components/admin/settings/ConfirmDialog";
import { buildDefaultPromotion } from "@/components/admin/settings/defaults";
import { Modal } from "@/components/admin/settings/Modal";
import { PromotionCard } from "@/components/admin/settings/PromotionCard";
import { SettingsForm, FieldGrid, FieldLabel, Input, Select } from "@/components/admin/settings/SettingsForm";
import { SettingsPageHeader } from "@/components/admin/settings/SettingsPageHeader";
import { SettingsSubnav } from "@/components/admin/settings/SettingsSubnav";
import { SettingsToast } from "@/components/admin/settings/SettingsToast";
import { useSettingsToasts } from "@/components/admin/settings/useSettingsToasts";
import type { PromotionPackage } from "@/components/admin/settings/types";
import { formatCurrency } from "@/components/admin/settings/utils";

export default function PromotionsPage() {
  const { toasts, addToast, dismiss } = useSettingsToasts();
  const [loading, setLoading] = useState(true);
  const [rows, setRows] = useState<PromotionPackage[]>([]);
  const [modal, setModal] = useState<{ open: boolean; item: PromotionPackage }>({ open: false, item: buildDefaultPromotion() });
  const [preview, setPreview] = useState<PromotionPackage | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  useEffect(() => {
    fetchPromotions()
      .then(setRows)
      .catch(() => addToast("error", "Failed to load promotions"))
      .finally(() => setLoading(false));
  }, [addToast]);

  if (loading) return <div className="rounded-xl border border-white/10 bg-[#0f1729] p-5 text-slate-300">Loading promotion packages...</div>;

  async function savePackage() {
    try {
      const updated = await upsertPromotion(modal.item);
      setRows(updated.sort((a, b) => a.sortOrder - b.sortOrder));
      setModal({ open: false, item: buildDefaultPromotion() });
      addToast("success", "Promotion package saved");
    } catch {
      addToast("error", "Failed to save package");
    }
  }

  return (
    <div>
      <SettingsPageHeader
        title="Promotion Packages"
        subtitle="Manage promotion tiers, pricing, duration, and included listing boosts."
        actions={<button onClick={() => setModal({ open: true, item: buildDefaultPromotion() })} className="rounded-lg bg-cyan-400 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-cyan-300">Add New Package</button>}
      />
      <SettingsSubnav />

      <SettingsForm title="Promotion Packages / Tiers">
        <div className="overflow-x-auto rounded-xl border border-white/10">
          <table className="min-w-full text-sm">
            <thead className="bg-white/10 text-xs uppercase text-slate-300"><tr><th className="px-3 py-2 text-left">Package</th><th className="px-3 py-2 text-left">Price</th><th className="px-3 py-2 text-left">Duration</th><th className="px-3 py-2 text-left">Features</th><th className="px-3 py-2 text-left">Active Listings</th><th className="px-3 py-2 text-left">Status</th><th className="px-3 py-2 text-left">Actions</th></tr></thead>
            <tbody>
              {rows.map((row, index) => (
                <tr key={row.id} className={index % 2 ? "bg-white/5" : ""}>
                  <td className="px-3 py-2 text-white">{row.name}</td>
                  <td className="px-3 py-2 text-slate-200">{formatCurrency(row.price)}</td>
                  <td className="px-3 py-2 text-slate-200">{row.duration}</td>
                  <td className="px-3 py-2 text-slate-300">{row.features.length}</td>
                  <td className="px-3 py-2 text-slate-300">{row.activeListingsUsing}</td>
                  <td className="px-3 py-2 text-slate-300 capitalize">{row.status}</td>
                  <td className="px-3 py-2"><div className="flex gap-2"><button className="rounded-md border border-white/20 px-2 py-1 text-xs hover:bg-white/10" onClick={() => setModal({ open: true, item: row })}>Edit</button><button className="rounded-md border border-cyan-500/40 px-2 py-1 text-xs text-cyan-200 hover:bg-cyan-500/15" onClick={() => setPreview(row)}>Preview</button><button className="rounded-md border border-rose-500/40 px-2 py-1 text-xs text-rose-200 hover:bg-rose-500/15" onClick={() => setDeleteId(row.id)}>Delete</button></div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {rows.map((row) => (
            <PromotionCard key={row.id} item={row} onEditAction={(item) => setModal({ open: true, item })} onDeleteAction={(id) => setDeleteId(id)} onPreviewAction={(item) => setPreview(item)} />
          ))}
        </div>
      </SettingsForm>

      <Modal open={modal.open} title={`${modal.item.id ? "Edit" : "Add"} Package`} onCloseAction={() => setModal({ open: false, item: buildDefaultPromotion() })}>
        <div className="space-y-3">
          <FieldGrid>
            <FieldLabel label="Package name"><Input value={modal.item.name} onChange={(event) => setModal((prev) => ({ ...prev, item: { ...prev.item, name: event.target.value } }))} /></FieldLabel>
            <FieldLabel label="Price"><Input type="number" step="0.01" value={modal.item.price} onChange={(event) => setModal((prev) => ({ ...prev, item: { ...prev.item, price: Number(event.target.value) } }))} /></FieldLabel>
            <FieldLabel label="Duration"><Input value={modal.item.duration} onChange={(event) => setModal((prev) => ({ ...prev, item: { ...prev.item, duration: event.target.value } }))} /></FieldLabel>
            <FieldLabel label="Status"><Select value={modal.item.status} onChange={(event) => setModal((prev) => ({ ...prev, item: { ...prev.item, status: event.target.value as PromotionPackage["status"] } }))}><option value="active">Active</option><option value="inactive">Inactive</option></Select></FieldLabel>
            <FieldLabel label="Features included (comma separated)"><Input value={modal.item.features.join(", ")} onChange={(event) => setModal((prev) => ({ ...prev, item: { ...prev.item, features: event.target.value.split(",").map((x) => x.trim()).filter(Boolean) } }))} /></FieldLabel>
            <FieldLabel label="Max items allowed"><Input type="number" value={modal.item.maxItems} onChange={(event) => setModal((prev) => ({ ...prev, item: { ...prev.item, maxItems: Number(event.target.value) } }))} /></FieldLabel>
            <FieldLabel label="Discount for multiple units %"><Input type="number" step="0.1" value={modal.item.multiUnitDiscount} onChange={(event) => setModal((prev) => ({ ...prev, item: { ...prev.item, multiUnitDiscount: Number(event.target.value) } }))} /></FieldLabel>
            <FieldLabel label="Sort order"><Input type="number" value={modal.item.sortOrder} onChange={(event) => setModal((prev) => ({ ...prev, item: { ...prev.item, sortOrder: Number(event.target.value) } }))} /></FieldLabel>
          </FieldGrid>
          <button className="rounded-lg bg-cyan-400 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-cyan-300" onClick={savePackage}>Save Package</button>
        </div>
      </Modal>

      <Modal open={Boolean(preview)} title="Package Preview" onCloseAction={() => setPreview(null)}>
        {preview && (
          <div className="space-y-2 rounded-xl border border-cyan-500/30 bg-cyan-500/10 p-4 text-sm">
            <p className="text-lg font-semibold text-white">{preview.name}</p>
            <p className="text-cyan-100">{formatCurrency(preview.price)} • {preview.duration}</p>
            <ul className="text-slate-200">
              {preview.features.map((feature) => (
                <li key={feature}>• {feature}</li>
              ))}
            </ul>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteId)}
        title="Delete Package"
        description="Delete this promotion package?"
        confirmLabel="Delete"
        onCloseAction={() => setDeleteId(null)}
        onConfirmAction={async () => {
          if (!deleteId) return;
          await deletePromotion(deleteId);
          setRows((prev) => prev.filter((row) => row.id !== deleteId));
          setDeleteId(null);
          addToast("success", "Package deleted");
        }}
      />

      <SettingsToast toasts={toasts} onDismissAction={dismiss} />
    </div>
  );
}
