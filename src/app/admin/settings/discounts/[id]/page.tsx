"use client";

import Link from "next/link";
import { use, useEffect, useMemo, useState } from "react";
import { cloneDiscount, deleteDiscount, fetchDiscountById, updateDiscount } from "@/components/admin/settings/api";
import { ConfirmDialog } from "@/components/admin/settings/ConfirmDialog";
import { SettingsForm } from "@/components/admin/settings/SettingsForm";
import { SettingsPageHeader } from "@/components/admin/settings/SettingsPageHeader";
import { SettingsSubnav } from "@/components/admin/settings/SettingsSubnav";
import { SettingsToast } from "@/components/admin/settings/SettingsToast";
import { StatusBadge } from "@/components/admin/settings/StatusBadge";
import { useSettingsToasts } from "@/components/admin/settings/useSettingsToasts";
import type { DiscountCode } from "@/components/admin/settings/types";
import { calculateDiscountAmount, formatCurrency, formatDate, formatDateTime, formatPercent } from "@/components/admin/settings/utils";

const RENDER_TIME = Date.now();

type Props = {
  params: Promise<{ [key: string]: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

export default function DiscountDetailPage({ params }: Props) {
  const routeParams = use(params);
  const { toasts, addToast, dismiss } = useSettingsToasts();
  const [discount, setDiscount] = useState<DiscountCode | null>(null);
  const [loading, setLoading] = useState(true);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    fetchDiscountById(routeParams.id)
      .then(setDiscount)
      .catch(() => addToast("error", "Failed to load discount"))
      .finally(() => setLoading(false));
  }, [routeParams.id, addToast]);

  const validityState = useMemo(() => {
    if (!discount) return "-";
    if (new Date(discount.validFrom).getTime() > RENDER_TIME) return "Coming Soon";
    if (discount.validTo && new Date(discount.validTo).getTime() < RENDER_TIME) return "Expired";
    return "Active";
  }, [discount]);

  if (loading) return <div className="rounded-xl border border-white/10 bg-[#0f1729] p-5 text-slate-300">Loading discount details...</div>;
  if (!discount) return <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-5 text-rose-200">Discount not found.</div>;

  const usagePercent = discount.usageLimit ? Math.min(100, (discount.usedCount / discount.usageLimit) * 100) : 0;
  const totalDiscounted = discount.usageHistory.reduce((sum, row) => sum + row.amount, 0);
  const avgDiscount = discount.usageHistory.length ? totalDiscounted / discount.usageHistory.length : 0;

  return (
    <div>
      <SettingsPageHeader
        title={`Discount ${discount.code}`}
        subtitle="Detailed discount settings, validity, usage limits, conditions, and performance metrics."
        actions={
          <div className="flex flex-wrap gap-2">
            <Link href={`/admin/settings/discounts/${discount.id}/edit`} className="rounded-lg border border-white/15 px-3 py-2 text-sm hover:bg-white/10">Edit</Link>
            <button className="rounded-lg border border-cyan-500/40 px-3 py-2 text-sm text-cyan-200 hover:bg-cyan-500/15" onClick={async () => { const copy = await cloneDiscount(discount.id); addToast("success", `Duplicated to ${copy.code}`); }}>Duplicate</button>
            <button className="rounded-lg border border-amber-500/40 px-3 py-2 text-sm text-amber-200 hover:bg-amber-500/15" onClick={async () => { const updated = await updateDiscount(discount.id, { ...discount, status: discount.status === "active" ? "inactive" : "active" }); setDiscount(updated); addToast("success", updated.status === "active" ? "Resumed" : "Paused"); }}>{discount.status === "active" ? "Pause" : "Resume"}</button>
            <button className="rounded-lg border border-rose-500/40 px-3 py-2 text-sm text-rose-200 hover:bg-rose-500/15" onClick={() => setConfirmDelete(true)}>Delete</button>
          </div>
        }
      />
      <SettingsSubnav />

      <div className="space-y-5">
        <SettingsForm title="Discount Code Information">
          <div className="grid gap-3 md:grid-cols-2">
            <div className="rounded-lg border border-white/10 bg-white/5 p-3"><p className="text-xs text-slate-400">Code</p><p className="text-white">{discount.code}</p></div>
            <div className="rounded-lg border border-white/10 bg-white/5 p-3"><p className="text-xs text-slate-400">Status</p><div className="mt-1"><StatusBadge status={discount.status} /></div></div>
            <div className="rounded-lg border border-white/10 bg-white/5 p-3"><p className="text-xs text-slate-400">Created</p><p className="text-white">{formatDateTime(discount.createdAt)}</p></div>
            <div className="rounded-lg border border-white/10 bg-white/5 p-3"><p className="text-xs text-slate-400">Last Modified</p><p className="text-white">{formatDateTime(discount.updatedAt)}</p></div>
          </div>
          <p className="text-sm text-slate-300">{discount.description}</p>
        </SettingsForm>

        <SettingsForm title="Discount Value">
          <div className="grid gap-3 md:grid-cols-3 text-sm">
            <p className="rounded-lg border border-white/10 bg-white/5 p-3 text-slate-200">Type: <span className="capitalize text-white">{discount.type}</span></p>
            <p className="rounded-lg border border-white/10 bg-white/5 p-3 text-slate-200">Amount: <span className="text-white">{discount.type === "percentage" ? formatPercent(discount.value) : formatCurrency(discount.value)}</span></p>
            <p className="rounded-lg border border-white/10 bg-white/5 p-3 text-slate-200">Maximum Discount: <span className="text-white">{discount.maxDiscount ? formatCurrency(discount.maxDiscount) : "-"}</span></p>
            <p className="rounded-lg border border-white/10 bg-white/5 p-3 text-slate-200">Minimum Purchase: <span className="text-white">{discount.minimumPurchase ? formatCurrency(discount.minimumPurchase) : "-"}</span></p>
            <p className="rounded-lg border border-white/10 bg-white/5 p-3 text-slate-200">Example on $250: <span className="text-cyan-200">{formatCurrency(calculateDiscountAmount(discount, 250))}</span></p>
          </div>
        </SettingsForm>

        <SettingsForm title="Validity">
          <div className="grid gap-3 md:grid-cols-3 text-sm">
            <p className="rounded-lg border border-white/10 bg-white/5 p-3 text-slate-200">Valid From: <span className="text-white">{formatDate(discount.validFrom)}</span></p>
            <p className="rounded-lg border border-white/10 bg-white/5 p-3 text-slate-200">Valid To: <span className="text-white">{discount.validTo ? formatDate(discount.validTo) : "No expiry"}</span></p>
            <p className="rounded-lg border border-white/10 bg-white/5 p-3 text-slate-200">Duration: <span className="text-white">{validityState}</span></p>
          </div>
        </SettingsForm>

        <SettingsForm title="Usage Limits">
          <div className="grid gap-3 md:grid-cols-3 text-sm">
            <p className="rounded-lg border border-white/10 bg-white/5 p-3 text-slate-200">Max usage per code: <span className="text-white">{discount.usageLimit ?? "Unlimited"}</span></p>
            <div className="rounded-lg border border-white/10 bg-white/5 p-3 text-slate-200">
              <p>Current usage: <span className="text-white">{discount.usedCount}</span></p>
              {discount.usageLimit && (
                <div className="mt-2 h-2 rounded-full bg-white/10"><div className="h-2 rounded-full bg-cyan-400" style={{ width: `${usagePercent}%` }} /></div>
              )}
            </div>
            <p className="rounded-lg border border-white/10 bg-white/5 p-3 text-slate-200">Max per customer: <span className="text-white">{discount.maxPerCustomer ?? "-"}</span></p>
          </div>
          <div className="overflow-x-auto rounded-xl border border-white/10">
            <table className="min-w-full text-sm">
              <thead className="bg-white/10 text-xs uppercase text-slate-300"><tr><th className="px-3 py-2 text-left">User</th><th className="px-3 py-2 text-left">Discount Amount</th><th className="px-3 py-2 text-left">Used At</th></tr></thead>
              <tbody>
                {discount.usageHistory.map((row, index) => (
                  <tr key={row.id} className={index % 2 ? "bg-white/5" : ""}><td className="px-3 py-2 text-slate-200">{row.user}</td><td className="px-3 py-2 text-cyan-200">{formatCurrency(row.amount)}</td><td className="px-3 py-2 text-slate-300">{formatDateTime(row.usedAt)}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </SettingsForm>

        <SettingsForm title="Applicable To">
          <div className="grid gap-3 md:grid-cols-2 text-sm">
            <p className="rounded-lg border border-white/10 bg-white/5 p-3 text-slate-200">Apply to: <span className="text-white">{discount.applyTo}</span></p>
            <p className="rounded-lg border border-white/10 bg-white/5 p-3 text-slate-200">Exclusions: <span className="text-white">{discount.excludeCategories.join(", ") || "None"}</span></p>
            <p className="rounded-lg border border-white/10 bg-white/5 p-3 text-slate-200">Categories: <span className="text-white">{discount.selectedCategories.join(", ") || "-"}</span></p>
            <p className="rounded-lg border border-white/10 bg-white/5 p-3 text-slate-200">Sellers/Users: <span className="text-white">{[...discount.selectedSellers, ...discount.selectedUsers].join(", ") || "-"}</span></p>
          </div>
        </SettingsForm>

        <SettingsForm title="Conditions">
          <div className="grid gap-3 md:grid-cols-3 text-sm">
            <p className="rounded-lg border border-white/10 bg-white/5 p-3 text-slate-200">Minimum purchase: <span className="text-white">{discount.minimumPurchase ? formatCurrency(discount.minimumPurchase) : "None"}</span></p>
            <p className="rounded-lg border border-white/10 bg-white/5 p-3 text-slate-200">Applies to: <span className="text-white">{discount.appliesTo}</span></p>
            <p className="rounded-lg border border-white/10 bg-white/5 p-3 text-slate-200">Stackable: <span className="text-white">{discount.stackable ? "Yes" : "No"}</span></p>
          </div>
        </SettingsForm>

        <SettingsForm title="Performance Metrics">
          <div className="grid gap-3 md:grid-cols-4">
            <article className="rounded-lg border border-white/10 bg-white/5 p-3"><p className="text-xs text-slate-400">Total Uses</p><p className="text-white">{discount.usedCount}</p></article>
            <article className="rounded-lg border border-white/10 bg-white/5 p-3"><p className="text-xs text-slate-400">Total Amount Discounted</p><p className="text-cyan-200">{formatCurrency(totalDiscounted)}</p></article>
            <article className="rounded-lg border border-white/10 bg-white/5 p-3"><p className="text-xs text-slate-400">Average Discount / Use</p><p className="text-white">{formatCurrency(avgDiscount)}</p></article>
            <article className="rounded-lg border border-white/10 bg-white/5 p-3"><p className="text-xs text-slate-400">Users Benefited</p><p className="text-white">{discount.usageHistory.length}</p></article>
          </div>
          <div className="rounded-lg border border-white/10 bg-white/5 p-3">
            <p className="mb-2 text-xs uppercase text-slate-400">Usage over time</p>
            <div className="space-y-2">
              {discount.usageHistory.map((row) => (
                <div key={row.id}><div className="mb-1 flex justify-between text-xs text-slate-300"><span>{formatDate(row.usedAt)}</span><span>{formatCurrency(row.amount)}</span></div><div className="h-2 rounded-full bg-white/10"><div className="h-2 rounded-full bg-cyan-400" style={{ width: `${Math.min(100, row.amount)}%` }} /></div></div>
              ))}
            </div>
          </div>
        </SettingsForm>
      </div>

      <ConfirmDialog
        open={confirmDelete}
        title="Delete Discount"
        description="Delete this discount permanently?"
        confirmLabel="Delete"
        onCloseAction={() => setConfirmDelete(false)}
        onConfirmAction={async () => {
          await deleteDiscount(discount.id);
          setConfirmDelete(false);
          addToast("success", "Discount deleted");
        }}
      />

      <SettingsToast toasts={toasts} onDismissAction={dismiss} />
    </div>
  );
}
