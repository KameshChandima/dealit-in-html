"use client";

import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { FeeCalculator } from "@/components/admin/settings/FeeCalculator";
import { fetchPricingSettings, updatePricingSettings } from "@/components/admin/settings/api";
import { Modal } from "@/components/admin/settings/Modal";
import { SettingsForm, FieldGrid, FieldLabel, Input, Select } from "@/components/admin/settings/SettingsForm";
import { SettingsPageHeader } from "@/components/admin/settings/SettingsPageHeader";
import { SettingsSubnav } from "@/components/admin/settings/SettingsSubnav";
import { SettingsToast } from "@/components/admin/settings/SettingsToast";
import { StatusBadge } from "@/components/admin/settings/StatusBadge";
import { VersionHistoryTimeline } from "@/components/admin/settings/VersionHistoryTimeline";
import { useSettingsToasts } from "@/components/admin/settings/useSettingsToasts";
import type { AddOnFee, PricingSettings, ShippingRate } from "@/components/admin/settings/types";
import { formatDate, formatPercent } from "@/components/admin/settings/utils";

const emptyAddOn: AddOnFee = { id: "", featureName: "", feeType: "fixed", feeAmount: 0, status: "active" };
const emptyShipping: ShippingRate = { id: "", region: "", shippingCost: 0, status: "active" };

export default function PricingSettingsPage() {
  const { toasts, addToast, dismiss } = useSettingsToasts();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [settings, setSettings] = useState<PricingSettings | null>(null);
  const [effectiveDate, setEffectiveDate] = useState("");
  const [addOnModal, setAddOnModal] = useState<{ open: boolean; item: AddOnFee }>({ open: false, item: emptyAddOn });
  const [shippingModal, setShippingModal] = useState<{ open: boolean; item: ShippingRate }>({ open: false, item: emptyShipping });

  useEffect(() => {
    fetchPricingSettings()
      .then((data) => {
        setSettings(data);
        setEffectiveDate(data.effectiveDate.slice(0, 10));
      })
      .catch(() => addToast("error", "Failed to load pricing settings"))
      .finally(() => setLoading(false));
  }, [addToast]);

  if (loading || !settings) {
    return <div className="rounded-xl border border-white/10 bg-[#0f1729] p-5 text-slate-300">Loading pricing settings...</div>;
  }

  async function handleSave() {
    if (!settings) return;
    const current = settings;
    setSaving(true);
    try {
      const saved = await updatePricingSettings(
        { ...current, effectiveDate: new Date(effectiveDate).toISOString() },
        "Admin User",
      );
      setSettings(saved);
      addToast("success", "Pricing settings saved");
    } catch {
      addToast("error", "Could not save pricing settings");
    } finally {
      setSaving(false);
    }
  }

  function upsertAddOn() {
    const item = addOnModal.item;
    if (!item.id) {
      setSettings((prev) => prev ? { ...prev, addOnFees: [{ ...item, id: `addon-${Date.now()}` }, ...prev.addOnFees] } : prev);
    } else {
      setSettings((prev) => prev ? { ...prev, addOnFees: prev.addOnFees.map((row) => (row.id === item.id ? item : row)) } : prev);
    }
    setAddOnModal({ open: false, item: emptyAddOn });
  }

  function upsertShipping() {
    const item = shippingModal.item;
    if (!item.id) {
      setSettings((prev) => prev ? { ...prev, shipping: { ...prev.shipping, regionalRates: [{ ...item, id: `ship-${Date.now()}` }, ...prev.shipping.regionalRates] } } : prev);
    } else {
      setSettings((prev) => prev ? {
        ...prev,
        shipping: {
          ...prev.shipping,
          regionalRates: prev.shipping.regionalRates.map((row) => (row.id === item.id ? item : row)),
        },
      } : prev);
    }
    setShippingModal({ open: false, item: emptyShipping });
  }

  return (
    <div>
      <SettingsPageHeader
        title="Pricing Settings"
        subtitle="Configure listing fees, final value fee, add-ons, shipping, currencies, and preview calculations."
        actions={<button onClick={handleSave} disabled={saving} className="rounded-lg bg-cyan-400 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-cyan-300 disabled:opacity-60">{saving ? "Saving..." : "Save & Preview"}</button>}
      />
      <SettingsSubnav />

      <div className="space-y-5">
        <SettingsForm title="Listing Fees Configuration">
          <FieldGrid>
            <label className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm">
              <input type="checkbox" checked={settings.listingFee.freeListings} onChange={(event) => setSettings((prev) => prev ? { ...prev, listingFee: { ...prev.listingFee, freeListings: event.target.checked } } : prev)} />
              Free listings
            </label>
            <FieldLabel label="Listing Fee Type">
              <Select value={settings.listingFee.type} onChange={(event) => setSettings((prev) => prev ? { ...prev, listingFee: { ...prev.listingFee, type: event.target.value as PricingSettings["listingFee"]["type"] } } : prev)}>
                <option value="fixed">Fixed Amount</option>
                <option value="per_category">Per Category</option>
                <option value="tiered">Tiered</option>
              </Select>
            </FieldLabel>
            <FieldLabel label="Base Listing Fee">
              <Input type="number" step="0.01" value={settings.listingFee.baseFee} onChange={(event) => setSettings((prev) => prev ? { ...prev, listingFee: { ...prev.listingFee, baseFee: Number(event.target.value) } } : prev)} />
            </FieldLabel>
            <FieldLabel label="Fee Applies To">
              <div className="flex gap-4 text-sm">
                {(["duration", "item_count", "category"] as const).map((entry) => (
                  <label key={entry} className="flex items-center gap-2">
                    <input type="radio" checked={settings.listingFee.appliesTo === entry} onChange={() => setSettings((prev) => prev ? { ...prev, listingFee: { ...prev.listingFee, appliesTo: entry } } : prev)} /> {entry}
                  </label>
                ))}
              </div>
            </FieldLabel>
          </FieldGrid>
          <div className="overflow-x-auto rounded-xl border border-white/10">
            <table className="min-w-full text-sm">
              <thead className="bg-white/10 text-xs uppercase text-slate-300"><tr><th className="px-3 py-2 text-left">Category</th><th className="px-3 py-2 text-left">Fee Amount</th><th className="px-3 py-2 text-left">Status</th><th className="px-3 py-2 text-left">Actions</th></tr></thead>
              <tbody>
                {settings.listingFee.categoryFees.map((row, index) => (
                  <tr key={row.id} className={index % 2 ? "bg-white/5" : ""}>
                    <td className="px-3 py-2 text-slate-200">{row.category}</td>
                    <td className="px-3 py-2 text-white">${row.feeAmount.toFixed(2)}</td>
                    <td className="px-3 py-2"><StatusBadge status={row.status} /></td>
                    <td className="px-3 py-2"><button className="rounded-md border border-rose-500/40 px-2 py-1 text-xs text-rose-200 hover:bg-rose-500/15" onClick={() => setSettings((prev) => prev ? { ...prev, listingFee: { ...prev.listingFee, categoryFees: prev.listingFee.categoryFees.filter((x) => x.id !== row.id) } } : prev)}>Delete</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SettingsForm>

        <SettingsForm title="Final Value Fee (Buyer's Premium / Closing Fee)">
          <FieldGrid>
            <FieldLabel label="FVF Rate %"><Input type="number" step="0.1" value={settings.finalValueFee.rate} onChange={(event) => setSettings((prev) => prev ? { ...prev, finalValueFee: { ...prev.finalValueFee, rate: Number(event.target.value) } } : prev)} /></FieldLabel>
            <FieldLabel label="FVF Applies To">
              <div className="flex gap-4 text-sm">
                {(["sale_price", "sale_plus_shipping", "total"] as const).map((entry) => (
                  <label key={entry} className="flex items-center gap-2"><input type="radio" checked={settings.finalValueFee.appliesTo === entry} onChange={() => setSettings((prev) => prev ? { ...prev, finalValueFee: { ...prev.finalValueFee, appliesTo: entry } } : prev)} /> {entry}</label>
                ))}
              </div>
            </FieldLabel>
            <FieldLabel label="Minimum FVF"><Input type="number" step="0.01" value={settings.finalValueFee.minFee} onChange={(event) => setSettings((prev) => prev ? { ...prev, finalValueFee: { ...prev.finalValueFee, minFee: Number(event.target.value) } } : prev)} /></FieldLabel>
            <FieldLabel label="Maximum FVF"><Input type="number" step="0.01" value={settings.finalValueFee.maxFee ?? ""} onChange={(event) => setSettings((prev) => prev ? { ...prev, finalValueFee: { ...prev.finalValueFee, maxFee: event.target.value === "" ? undefined : Number(event.target.value) } } : prev)} /></FieldLabel>
          </FieldGrid>
          <div className="overflow-x-auto rounded-xl border border-white/10">
            <table className="min-w-full text-sm">
              <thead className="bg-white/10 text-xs uppercase text-slate-300"><tr><th className="px-3 py-2 text-left">Category</th><th className="px-3 py-2 text-left">FVF %</th><th className="px-3 py-2 text-left">Status</th><th className="px-3 py-2 text-left">Actions</th></tr></thead>
              <tbody>
                {settings.finalValueFee.categoryFees.map((row, index) => (
                  <tr key={row.id} className={index % 2 ? "bg-white/5" : ""}>
                    <td className="px-3 py-2 text-slate-200">{row.category}</td>
                    <td className="px-3 py-2 text-white">{formatPercent(row.rate)}</td>
                    <td className="px-3 py-2"><StatusBadge status={row.status} /></td>
                    <td className="px-3 py-2"><button className="rounded-md border border-rose-500/40 px-2 py-1 text-xs text-rose-200 hover:bg-rose-500/15" onClick={() => setSettings((prev) => prev ? { ...prev, finalValueFee: { ...prev.finalValueFee, categoryFees: prev.finalValueFee.categoryFees.filter((x) => x.id !== row.id) } } : prev)}>Delete</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SettingsForm>

        <SettingsForm title="Optional Add-on Fees" actions={<button onClick={() => setAddOnModal({ open: true, item: emptyAddOn })} className="inline-flex items-center gap-1 rounded-lg border border-cyan-500/40 px-3 py-1.5 text-xs text-cyan-200 hover:bg-cyan-500/15"><Plus className="h-3.5 w-3.5" /> Add New Feature Fee</button>}>
          <div className="overflow-x-auto rounded-xl border border-white/10">
            <table className="min-w-full text-sm">
              <thead className="bg-white/10 text-xs uppercase text-slate-300"><tr><th className="px-3 py-2 text-left">Feature</th><th className="px-3 py-2 text-left">Type</th><th className="px-3 py-2 text-left">Amount</th><th className="px-3 py-2 text-left">Status</th><th className="px-3 py-2 text-left">Actions</th></tr></thead>
              <tbody>
                {settings.addOnFees.map((row, index) => (
                  <tr key={row.id} className={index % 2 ? "bg-white/5" : ""}>
                    <td className="px-3 py-2 text-slate-200">{row.featureName}</td>
                    <td className="px-3 py-2 capitalize text-slate-300">{row.feeType}</td>
                    <td className="px-3 py-2 text-white">{row.feeType === "fixed" ? `$${row.feeAmount.toFixed(2)}` : `${row.feeAmount}%`}</td>
                    <td className="px-3 py-2"><StatusBadge status={row.status} /></td>
                    <td className="px-3 py-2"><div className="flex gap-2"><button className="rounded-md border border-white/20 px-2 py-1 text-xs hover:bg-white/10" onClick={() => setAddOnModal({ open: true, item: row })}>Edit</button><button className="rounded-md border border-rose-500/40 px-2 py-1 text-xs text-rose-200 hover:bg-rose-500/15" onClick={() => setSettings((prev) => prev ? { ...prev, addOnFees: prev.addOnFees.filter((x) => x.id !== row.id) } : prev)}>Delete</button></div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SettingsForm>

        <SettingsForm title="Shipping Cost Configuration" actions={<button onClick={() => setShippingModal({ open: true, item: emptyShipping })} className="inline-flex items-center gap-1 rounded-lg border border-cyan-500/40 px-3 py-1.5 text-xs text-cyan-200 hover:bg-cyan-500/15"><Plus className="h-3.5 w-3.5" /> Add Regional Rate</button>}>
          <FieldGrid>
            <FieldLabel label="Flat Rate Shipping"><Input type="number" step="0.01" value={settings.shipping.flatRate} onChange={(event) => setSettings((prev) => prev ? { ...prev, shipping: { ...prev.shipping, flatRate: Number(event.target.value) } } : prev)} /></FieldLabel>
            <label className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm"><input type="checkbox" checked={settings.shipping.enableFreeThreshold} onChange={(event) => setSettings((prev) => prev ? { ...prev, shipping: { ...prev.shipping, enableFreeThreshold: event.target.checked } } : prev)} /> Free shipping threshold enabled</label>
            <FieldLabel label="Free Shipping Threshold"><Input type="number" step="0.01" value={settings.shipping.freeThreshold} onChange={(event) => setSettings((prev) => prev ? { ...prev, shipping: { ...prev.shipping, freeThreshold: Number(event.target.value) } } : prev)} /></FieldLabel>
          </FieldGrid>
          <div className="overflow-x-auto rounded-xl border border-white/10">
            <table className="min-w-full text-sm">
              <thead className="bg-white/10 text-xs uppercase text-slate-300"><tr><th className="px-3 py-2 text-left">Region</th><th className="px-3 py-2 text-left">Shipping Cost</th><th className="px-3 py-2 text-left">Status</th><th className="px-3 py-2 text-left">Actions</th></tr></thead>
              <tbody>
                {settings.shipping.regionalRates.map((row, index) => (
                  <tr key={row.id} className={index % 2 ? "bg-white/5" : ""}>
                    <td className="px-3 py-2 text-slate-200">{row.region}</td>
                    <td className="px-3 py-2 text-white">${row.shippingCost.toFixed(2)}</td>
                    <td className="px-3 py-2"><StatusBadge status={row.status} /></td>
                    <td className="px-3 py-2"><div className="flex gap-2"><button className="rounded-md border border-white/20 px-2 py-1 text-xs hover:bg-white/10" onClick={() => setShippingModal({ open: true, item: row })}>Edit</button><button className="rounded-md border border-rose-500/40 px-2 py-1 text-xs text-rose-200 hover:bg-rose-500/15" onClick={() => setSettings((prev) => prev ? { ...prev, shipping: { ...prev.shipping, regionalRates: prev.shipping.regionalRates.filter((x) => x.id !== row.id) } } : prev)}>Delete</button></div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SettingsForm>

        <SettingsForm title="Buyer Protection / Insurance Fee">
          <FieldGrid>
            <FieldLabel label="Percentage of Transaction"><Input type="number" step="0.1" value={settings.buyerProtection.percentage} onChange={(event) => setSettings((prev) => prev ? { ...prev, buyerProtection: { ...prev.buyerProtection, percentage: Number(event.target.value) } } : prev)} /></FieldLabel>
            <label className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm"><input type="checkbox" checked={settings.buyerProtection.optionalForBuyers} onChange={(event) => setSettings((prev) => prev ? { ...prev, buyerProtection: { ...prev.buyerProtection, optionalForBuyers: event.target.checked } } : prev)} /> Optional for buyers</label>
          </FieldGrid>
        </SettingsForm>

        <SettingsForm title="Promotion / Advertising Fees">
          <FieldGrid>
            <FieldLabel label="Homepage Featured Slot Cost (per day)"><Input type="number" step="0.01" value={settings.promotionFees.homepageFeaturedPerDay} onChange={(event) => setSettings((prev) => prev ? { ...prev, promotionFees: { ...prev.promotionFees, homepageFeaturedPerDay: Number(event.target.value) } } : prev)} /></FieldLabel>
            <FieldLabel label="Category Featured Cost (per day)"><Input type="number" step="0.01" value={settings.promotionFees.categoryFeaturedPerDay} onChange={(event) => setSettings((prev) => prev ? { ...prev, promotionFees: { ...prev.promotionFees, categoryFeaturedPerDay: Number(event.target.value) } } : prev)} /></FieldLabel>
            <FieldLabel label="Premium Listing Tier Cost"><Input type="number" step="0.01" value={settings.promotionFees.premiumTierCost} onChange={(event) => setSettings((prev) => prev ? { ...prev, promotionFees: { ...prev.promotionFees, premiumTierCost: Number(event.target.value) } } : prev)} /></FieldLabel>
          </FieldGrid>
        </SettingsForm>

        <SettingsForm title="Currency Settings">
          <FieldGrid>
            <FieldLabel label="Primary Currency"><Select value={settings.currency.primary} onChange={(event) => setSettings((prev) => prev ? { ...prev, currency: { ...prev.currency, primary: event.target.value } } : prev)}><option>USD</option><option>EUR</option><option>GBP</option><option>LKR</option></Select></FieldLabel>
            <FieldLabel label="Alternative Currencies (comma separated)"><Input value={settings.currency.alternatives.join(", ")} onChange={(event) => setSettings((prev) => prev ? { ...prev, currency: { ...prev.currency, alternatives: event.target.value.split(",").map((x) => x.trim()).filter(Boolean) } } : prev)} /></FieldLabel>
            <FieldLabel label="Exchange Rate Mode"><Select value={settings.currency.exchangeMode} onChange={(event) => setSettings((prev) => prev ? { ...prev, currency: { ...prev.currency, exchangeMode: event.target.value as PricingSettings["currency"]["exchangeMode"] } } : prev)}><option value="auto">Auto</option><option value="manual">Manual</option></Select></FieldLabel>
            <div className="rounded-lg border border-white/10 bg-white/5 p-3 text-sm"><p className="text-xs text-slate-400">Last updated</p><p className="text-white">{formatDate(settings.currency.lastUpdated)}</p></div>
          </FieldGrid>
        </SettingsForm>

        <SettingsForm title="Price Display Settings">
          <FieldGrid>
            <FieldLabel label="Show prices in"><Select value={settings.priceDisplay.showPricesIn} onChange={(event) => setSettings((prev) => prev ? { ...prev, priceDisplay: { ...prev.priceDisplay, showPricesIn: event.target.value as PricingSettings["priceDisplay"]["showPricesIn"] } } : prev)}><option value="single">Single currency</option><option value="all">All currencies</option></Select></FieldLabel>
            <FieldLabel label="Price Precision"><Input type="number" min={0} max={6} value={settings.priceDisplay.precision} onChange={(event) => setSettings((prev) => prev ? { ...prev, priceDisplay: { ...prev.priceDisplay, precision: Number(event.target.value) } } : prev)} /></FieldLabel>
          </FieldGrid>
        </SettingsForm>

        <SettingsForm title="Effective Date & Version History">
          <FieldGrid>
            <FieldLabel label="Effective Date"><Input type="date" value={effectiveDate} onChange={(event) => setEffectiveDate(event.target.value)} /></FieldLabel>
          </FieldGrid>
          <VersionHistoryTimeline items={settings.versionHistory} />
        </SettingsForm>

        <SettingsForm title="Price Preview / Calculator">
          <FeeCalculator pricing={settings} />
        </SettingsForm>
      </div>

      <Modal open={addOnModal.open} title={`${addOnModal.item.id ? "Edit" : "Add"} Add-on Fee`} onCloseAction={() => setAddOnModal({ open: false, item: emptyAddOn })}>
        <div className="space-y-3">
          <FieldGrid>
            <FieldLabel label="Feature Name"><Input value={addOnModal.item.featureName} onChange={(event) => setAddOnModal((prev) => ({ ...prev, item: { ...prev.item, featureName: event.target.value } }))} /></FieldLabel>
            <FieldLabel label="Fee Type"><Select value={addOnModal.item.feeType} onChange={(event) => setAddOnModal((prev) => ({ ...prev, item: { ...prev.item, feeType: event.target.value as AddOnFee["feeType"] } }))}><option value="fixed">Fixed</option><option value="percentage">Percentage</option></Select></FieldLabel>
            <FieldLabel label="Fee Amount"><Input type="number" step="0.01" value={addOnModal.item.feeAmount} onChange={(event) => setAddOnModal((prev) => ({ ...prev, item: { ...prev.item, feeAmount: Number(event.target.value) } }))} /></FieldLabel>
            <FieldLabel label="Status"><Select value={addOnModal.item.status} onChange={(event) => setAddOnModal((prev) => ({ ...prev, item: { ...prev.item, status: event.target.value as AddOnFee["status"] } }))}><option value="active">Active</option><option value="inactive">Inactive</option></Select></FieldLabel>
          </FieldGrid>
          <button className="rounded-lg bg-cyan-400 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-cyan-300" onClick={upsertAddOn}>Save Feature Fee</button>
        </div>
      </Modal>

      <Modal open={shippingModal.open} title={`${shippingModal.item.id ? "Edit" : "Add"} Regional Shipping`} onCloseAction={() => setShippingModal({ open: false, item: emptyShipping })}>
        <div className="space-y-3">
          <FieldGrid>
            <FieldLabel label="Region"><Input value={shippingModal.item.region} onChange={(event) => setShippingModal((prev) => ({ ...prev, item: { ...prev.item, region: event.target.value } }))} /></FieldLabel>
            <FieldLabel label="Shipping Cost"><Input type="number" step="0.01" value={shippingModal.item.shippingCost} onChange={(event) => setShippingModal((prev) => ({ ...prev, item: { ...prev.item, shippingCost: Number(event.target.value) } }))} /></FieldLabel>
            <FieldLabel label="Status"><Select value={shippingModal.item.status} onChange={(event) => setShippingModal((prev) => ({ ...prev, item: { ...prev.item, status: event.target.value as ShippingRate["status"] } }))}><option value="active">Active</option><option value="inactive">Inactive</option></Select></FieldLabel>
          </FieldGrid>
          <button className="rounded-lg bg-cyan-400 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-cyan-300" onClick={upsertShipping}>Save Regional Rate</button>
        </div>
      </Modal>

      <SettingsToast toasts={toasts} onDismissAction={dismiss} />
    </div>
  );
}
