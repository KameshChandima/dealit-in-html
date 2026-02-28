"use client";

import { useEffect, useMemo, useState } from "react";
import { Plus, Save } from "lucide-react";
import {
  fetchCommissionSettings,
  scheduleCommissionChange,
  updateCommissionSettings,
} from "@/components/admin/settings/api";
import { ConfirmDialog } from "@/components/admin/settings/ConfirmDialog";
import { Modal } from "@/components/admin/settings/Modal";
import { SettingsForm, FieldGrid, FieldLabel, Input, Select, TextArea } from "@/components/admin/settings/SettingsForm";
import { SettingsPageHeader } from "@/components/admin/settings/SettingsPageHeader";
import { SettingsSubnav } from "@/components/admin/settings/SettingsSubnav";
import { SettingsToast } from "@/components/admin/settings/SettingsToast";
import { StatusBadge } from "@/components/admin/settings/StatusBadge";
import { VersionHistoryTimeline } from "@/components/admin/settings/VersionHistoryTimeline";
import { useSettingsToasts } from "@/components/admin/settings/useSettingsToasts";
import type { CategoryCommissionOverride, CommissionSettings, SellerSpecificCommission, TierRate } from "@/components/admin/settings/types";
import { calculateCommission, formatCurrency, formatDate, formatDateTime, formatPercent } from "@/components/admin/settings/utils";
import { exportAsJson, exportAsPdf, importJsonFile } from "@/components/admin/settings/exportUtils";

const initialTier: TierRate = { id: "", tierLevel: 1, minAmount: 0, maxAmount: 0, rate: 0 };
const initialCategory: CategoryCommissionOverride = {
  id: "",
  category: "",
  overrideRate: 0,
  defaultRate: 0,
  status: "active",
  useGlobalRate: false,
};
const initialSeller: SellerSpecificCommission = {
  id: "",
  sellerName: "",
  rate: 0,
  validFrom: new Date().toISOString(),
  validTo: new Date().toISOString(),
  status: "active",
};

export default function CommissionSettingsPage() {
  const { toasts, addToast, dismiss } = useSettingsToasts();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [settings, setSettings] = useState<CommissionSettings | null>(null);
  const [testAmount, setTestAmount] = useState(1500);
  const [categoryFilter, setCategoryFilter] = useState("");
  const [sellerFilter, setSellerFilter] = useState("");
  const [tierModal, setTierModal] = useState<{ open: boolean; tier: TierRate }>({ open: false, tier: initialTier });
  const [categoryModal, setCategoryModal] = useState<{ open: boolean; row: CategoryCommissionOverride }>({ open: false, row: initialCategory });
  const [sellerModal, setSellerModal] = useState<{ open: boolean; row: SellerSpecificCommission }>({ open: false, row: initialSeller });
  const [scheduleDate, setScheduleDate] = useState("");
  const [deleteTierId, setDeleteTierId] = useState<string | null>(null);

  useEffect(() => {
    fetchCommissionSettings()
      .then(setSettings)
      .catch(() => addToast("error", "Failed to load commission settings"))
      .finally(() => setLoading(false));
  }, [addToast]);

  const filteredCategories = useMemo(() => {
    if (!settings) return [];
    const q = categoryFilter.toLowerCase();
    return settings.categoryOverrides.filter((row) => row.category.toLowerCase().includes(q));
  }, [settings, categoryFilter]);

  const filteredSellers = useMemo(() => {
    if (!settings) return [];
    const q = sellerFilter.toLowerCase();
    return settings.sellerSpecific.filter((row) => row.sellerName.toLowerCase().includes(q));
  }, [settings, sellerFilter]);

  if (loading || !settings) {
    return <div className="rounded-xl border border-white/10 bg-[#0f1729] p-5 text-slate-300">Loading commission settings...</div>;
  }

  const testCommission = calculateCommission(settings, testAmount, "Luxury Watches", "");
  const exampleRows = [200, 1200, 4200].map((amount) => ({
    amount,
    fee: calculateCommission(settings, amount, "Luxury Watches"),
  }));

  function upsertTier() {
    const tier = tierModal.tier;
    if (!tier.id) {
      setSettings((prev) => prev ? {
        ...prev,
        tieredRates: [...prev.tieredRates, { ...tier, id: `tier-${Date.now()}`, tierLevel: prev.tieredRates.length + 1 }],
      } : prev);
    } else {
      setSettings((prev) => prev ? {
        ...prev,
        tieredRates: prev.tieredRates.map((row) => (row.id === tier.id ? tier : row)),
      } : prev);
    }
    setTierModal({ open: false, tier: initialTier });
  }

  function upsertCategory() {
    const row = categoryModal.row;
    if (!row.id) {
      setSettings((prev) => prev ? {
        ...prev,
        categoryOverrides: [...prev.categoryOverrides, { ...row, id: `cat-${Date.now()}`, defaultRate: prev.globalRate }],
      } : prev);
    } else {
      setSettings((prev) => prev ? {
        ...prev,
        categoryOverrides: prev.categoryOverrides.map((x) => (x.id === row.id ? row : x)),
      } : prev);
    }
    setCategoryModal({ open: false, row: initialCategory });
  }

  function upsertSeller() {
    const row = sellerModal.row;
    if (!row.id) {
      setSettings((prev) => prev ? { ...prev, sellerSpecific: [{ ...row, id: `seller-${Date.now()}` }, ...prev.sellerSpecific] } : prev);
    } else {
      setSettings((prev) => prev ? {
        ...prev,
        sellerSpecific: prev.sellerSpecific.map((x) => (x.id === row.id ? row : x)),
      } : prev);
    }
    setSellerModal({ open: false, row: initialSeller });
  }

  async function handleSave() {
    if (!settings) return;
    const current = settings;
    setSaving(true);
    try {
      const saved = await updateCommissionSettings(current, "Admin User");
      setSettings(saved);
      addToast("success", "Commission settings saved");
    } catch {
      addToast("error", "Could not save commission settings");
    } finally {
      setSaving(false);
    }
  }

  async function handleSchedule() {
    if (!scheduleDate) return addToast("info", "Select a schedule date first");
    try {
      const next = await scheduleCommissionChange(new Date(scheduleDate).toISOString(), "Admin User");
      setSettings(next);
      addToast("success", "Commission change scheduled");
    } catch {
      addToast("error", "Unable to schedule commission change");
    }
  }

  return (
    <div>
      <SettingsPageHeader
        title="Commission Settings"
        subtitle="Configure global, tiered, category-specific, and seller-specific commission logic."
        actions={
          <div className="flex gap-2">
            <button
              className="rounded-lg border border-white/15 px-3 py-2 text-sm hover:bg-white/10"
              onClick={() => exportAsJson("commission-settings.json", settings)}
            >
              Export JSON
            </button>
            <button
              className="rounded-lg border border-white/15 px-3 py-2 text-sm hover:bg-white/10"
              onClick={() =>
                exportAsPdf("Commission Settings", [
                  `Global Rate: ${settings.globalRate}%`,
                  `Applies To: ${settings.appliesTo}`,
                  `Method: ${settings.calculationMethod}`,
                  `Effective Date: ${formatDate(settings.effectiveDate)}`,
                ])
              }
            >
              Export PDF
            </button>
            <label className="rounded-lg border border-white/15 px-3 py-2 text-sm hover:bg-white/10">
              Import
              <input
                type="file"
                accept="application/json"
                className="hidden"
                onChange={async (event) => {
                  const file = event.target.files?.[0];
                  if (!file) return;
                  try {
                    const parsed = await importJsonFile<CommissionSettings>(file);
                    setSettings(parsed);
                    addToast("success", "Imported commission settings JSON");
                  } catch {
                    addToast("error", "Invalid JSON file");
                  } finally {
                    event.currentTarget.value = "";
                  }
                }}
              />
            </label>
            <button className="rounded-lg border border-white/15 px-3 py-2 text-sm hover:bg-white/10">Preview</button>
            <button onClick={handleSave} disabled={saving} className="inline-flex items-center gap-2 rounded-lg bg-cyan-400 px-3 py-2 text-sm font-semibold text-slate-950 hover:bg-cyan-300 disabled:opacity-60"><Save className="h-4 w-4" /> Save</button>
          </div>
        }
      />
      <SettingsSubnav />

      <div className="space-y-5">
        <SettingsForm title="Commission Configuration" description="Core commission settings and test calculation tool.">
          <FieldGrid>
            <FieldLabel label="Global Commission Rate (%)">
              <Input type="number" min={0} max={100} step="0.1" value={settings.globalRate} onChange={(event) => setSettings((prev) => prev ? { ...prev, globalRate: Number(event.target.value) } : prev)} />
            </FieldLabel>
            <FieldLabel label="Commission Applies To">
              <div className="flex flex-wrap gap-4 text-sm">
                {(["buyers", "sellers", "both"] as const).map((value) => (
                  <label key={value} className="flex items-center gap-2">
                    <input type="radio" checked={settings.appliesTo === value} onChange={() => setSettings((prev) => prev ? { ...prev, appliesTo: value } : prev)} /> {value}
                  </label>
                ))}
              </div>
            </FieldLabel>
            <FieldLabel label="Commission Calculation Method">
              <Select value={settings.calculationMethod} onChange={(event) => setSettings((prev) => prev ? { ...prev, calculationMethod: event.target.value as CommissionSettings["calculationMethod"] } : prev)}>
                <option value="fixed">Fixed %</option>
                <option value="tiered">Tiered %</option>
                <option value="custom">Custom</option>
              </Select>
            </FieldLabel>
            <FieldLabel label="Test Amount">
              <Input type="number" min={0} value={testAmount} onChange={(event) => setTestAmount(Number(event.target.value))} />
              <p className="mt-2 text-xs text-cyan-200">Commission: {formatCurrency(testCommission)}</p>
            </FieldLabel>
          </FieldGrid>
          <FieldLabel label="Description / Help Text">
            <TextArea rows={3} value={settings.description} onChange={(event) => setSettings((prev) => prev ? { ...prev, description: event.target.value } : prev)} />
          </FieldLabel>
        </SettingsForm>

        {settings.calculationMethod === "tiered" && (
          <SettingsForm
            title="Tiered Commission Rates"
            actions={<button className="inline-flex items-center gap-1 rounded-lg border border-cyan-500/40 px-3 py-1.5 text-xs text-cyan-200 hover:bg-cyan-500/15" onClick={() => setTierModal({ open: true, tier: initialTier })}><Plus className="h-3.5 w-3.5" /> Add New Tier</button>}
          >
            <div className="overflow-x-auto rounded-xl border border-white/10">
              <table className="min-w-full text-sm">
                <thead className="bg-white/10 text-xs uppercase text-slate-300">
                  <tr>
                    <th className="px-3 py-2 text-left">Tier</th>
                    <th className="px-3 py-2 text-left">Min</th>
                    <th className="px-3 py-2 text-left">Max</th>
                    <th className="px-3 py-2 text-left">Commission %</th>
                    <th className="px-3 py-2 text-left">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {settings.tieredRates.map((tier, index) => (
                    <tr key={tier.id} className={index % 2 ? "bg-white/5" : ""}>
                      <td className="px-3 py-2 text-slate-200">{tier.tierLevel}</td>
                      <td className="px-3 py-2 text-slate-200">{formatCurrency(tier.minAmount)}</td>
                      <td className="px-3 py-2 text-slate-200">{formatCurrency(tier.maxAmount)}</td>
                      <td className="px-3 py-2 text-white">{formatPercent(tier.rate)}</td>
                      <td className="px-3 py-2">
                        <div className="flex gap-2">
                          <button className="rounded-md border border-white/20 px-2 py-1 text-xs hover:bg-white/10" onClick={() => setTierModal({ open: true, tier })}>Edit</button>
                          <button className="rounded-md border border-rose-500/40 px-2 py-1 text-xs text-rose-200 hover:bg-rose-500/15" onClick={() => setDeleteTierId(tier.id)}>Delete</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-lg border border-white/10 bg-white/5 p-3">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-300">Tier Preview Visualization</p>
                <div className="space-y-2">
                  {settings.tieredRates.map((tier) => (
                    <div key={tier.id}>
                      <div className="mb-1 flex justify-between text-xs text-slate-300"><span>{formatCurrency(tier.minAmount)} - {formatCurrency(tier.maxAmount)}</span><span>{tier.rate}%</span></div>
                      <div className="h-2 rounded-full bg-white/10">
                        <div className="h-2 rounded-full bg-cyan-400" style={{ width: `${Math.min(100, tier.rate * 10)}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="rounded-lg border border-white/10 bg-white/5 p-3">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-300">Example Calculations</p>
                <div className="space-y-2 text-sm">
                  {exampleRows.map((row) => (
                    <p key={row.amount} className="text-slate-200">Sale {formatCurrency(row.amount)} → Commission {formatCurrency(row.fee)}</p>
                  ))}
                </div>
              </div>
            </div>
          </SettingsForm>
        )}

        <SettingsForm title="Category-Specific Commission Rates" actions={<button onClick={() => setCategoryModal({ open: true, row: initialCategory })} className="inline-flex items-center gap-1 rounded-lg border border-cyan-500/40 px-3 py-1.5 text-xs text-cyan-200 hover:bg-cyan-500/15"><Plus className="h-3.5 w-3.5" /> Add Category Override</button>}>
          <Input placeholder="Search category..." value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)} />
          <div className="overflow-x-auto rounded-xl border border-white/10">
            <table className="min-w-full text-sm">
              <thead className="bg-white/10 text-xs uppercase text-slate-300">
                <tr><th className="px-3 py-2 text-left">Category</th><th className="px-3 py-2 text-left">Override %</th><th className="px-3 py-2 text-left">Default %</th><th className="px-3 py-2 text-left">Status</th><th className="px-3 py-2 text-left">Use Global</th><th className="px-3 py-2 text-left">Actions</th></tr>
              </thead>
              <tbody>
                {filteredCategories.map((row, index) => (
                  <tr key={row.id} className={index % 2 ? "bg-white/5" : ""}>
                    <td className="px-3 py-2 text-slate-200">{row.category}</td>
                    <td className="px-3 py-2 text-white">{formatPercent(row.overrideRate)}</td>
                    <td className="px-3 py-2 text-slate-300">{formatPercent(row.defaultRate)}</td>
                    <td className="px-3 py-2"><StatusBadge status={row.status} /></td>
                    <td className="px-3 py-2">
                      <input type="checkbox" checked={row.useGlobalRate} onChange={(event) => setSettings((prev) => prev ? { ...prev, categoryOverrides: prev.categoryOverrides.map((x) => x.id === row.id ? { ...x, useGlobalRate: event.target.checked } : x) } : prev)} />
                    </td>
                    <td className="px-3 py-2">
                      <div className="flex gap-2">
                        <button className="rounded-md border border-white/20 px-2 py-1 text-xs hover:bg-white/10" onClick={() => setCategoryModal({ open: true, row })}>Edit</button>
                        <button className="rounded-md border border-rose-500/40 px-2 py-1 text-xs text-rose-200 hover:bg-rose-500/15" onClick={() => setSettings((prev) => prev ? { ...prev, categoryOverrides: prev.categoryOverrides.filter((x) => x.id !== row.id) } : prev)}>Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SettingsForm>

        <SettingsForm title="Seller-Specific Commission Rates" actions={<button onClick={() => setSellerModal({ open: true, row: initialSeller })} className="inline-flex items-center gap-1 rounded-lg border border-cyan-500/40 px-3 py-1.5 text-xs text-cyan-200 hover:bg-cyan-500/15"><Plus className="h-3.5 w-3.5" /> Add Special Rate</button>}>
          <div className="flex flex-wrap gap-2">
            <Input placeholder="Search seller..." value={sellerFilter} onChange={(event) => setSellerFilter(event.target.value)} className="max-w-sm" />
            <button className="rounded-lg border border-white/15 px-3 py-2 text-xs hover:bg-white/10" onClick={() => setSettings((prev) => prev ? { ...prev, sellerSpecific: prev.sellerSpecific.map((row) => ({ ...row, status: "active" })) } : prev)}>Bulk Activate</button>
            <button className="rounded-lg border border-white/15 px-3 py-2 text-xs hover:bg-white/10" onClick={() => setSettings((prev) => prev ? { ...prev, sellerSpecific: prev.sellerSpecific.map((row) => ({ ...row, status: "inactive" })) } : prev)}>Bulk Deactivate</button>
          </div>
          <div className="overflow-x-auto rounded-xl border border-white/10">
            <table className="min-w-full text-sm">
              <thead className="bg-white/10 text-xs uppercase text-slate-300">
                <tr><th className="px-3 py-2 text-left">Seller</th><th className="px-3 py-2 text-left">Commission %</th><th className="px-3 py-2 text-left">Valid From</th><th className="px-3 py-2 text-left">Valid To</th><th className="px-3 py-2 text-left">Status</th><th className="px-3 py-2 text-left">Actions</th></tr>
              </thead>
              <tbody>
                {filteredSellers.map((row, index) => (
                  <tr key={row.id} className={index % 2 ? "bg-white/5" : ""}>
                    <td className="px-3 py-2 text-slate-200">{row.sellerName}</td>
                    <td className="px-3 py-2 text-white">{formatPercent(row.rate)}</td>
                    <td className="px-3 py-2 text-slate-300">{formatDate(row.validFrom)}</td>
                    <td className="px-3 py-2 text-slate-300">{formatDate(row.validTo)}</td>
                    <td className="px-3 py-2"><StatusBadge status={row.status} /></td>
                    <td className="px-3 py-2">
                      <div className="flex gap-2">
                        <button className="rounded-md border border-white/20 px-2 py-1 text-xs hover:bg-white/10" onClick={() => setSellerModal({ open: true, row })}>Edit</button>
                        <button className="rounded-md border border-rose-500/40 px-2 py-1 text-xs text-rose-200 hover:bg-rose-500/15" onClick={() => setSettings((prev) => prev ? { ...prev, sellerSpecific: prev.sellerSpecific.filter((x) => x.id !== row.id) } : prev)}>Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SettingsForm>

        <SettingsForm title="Commission Calculation Examples">
          <div className="rounded-lg border border-white/10 bg-white/5 p-3 text-sm text-slate-200">
            Sale price {formatCurrency(testAmount)} → Commission amount {formatCurrency(testCommission)}
          </div>
        </SettingsForm>

        <SettingsForm title="Effective Date & Version Control">
          <div className="grid gap-4 md:grid-cols-3">
            <div className="rounded-lg border border-white/10 bg-white/5 p-3 text-sm">
              <p className="text-xs text-slate-400">Current Version</p>
              <p className="text-white">{settings.currentVersion}</p>
            </div>
            <div className="rounded-lg border border-white/10 bg-white/5 p-3 text-sm">
              <p className="text-xs text-slate-400">Last Modified</p>
              <p className="text-white">{formatDateTime(settings.lastModifiedAt)}</p>
              <p className="text-xs text-slate-400">by {settings.lastModifiedBy}</p>
            </div>
            <div className="rounded-lg border border-white/10 bg-white/5 p-3 text-sm">
              <p className="text-xs text-slate-400">Effective Date</p>
              <p className="text-white">{formatDate(settings.effectiveDate)}</p>
            </div>
          </div>
          <div className="flex flex-wrap items-end gap-2">
            <FieldLabel label="Schedule Commission Change">
              <Input type="date" value={scheduleDate} onChange={(event) => setScheduleDate(event.target.value)} />
            </FieldLabel>
            <button className="rounded-lg border border-cyan-500/40 px-3 py-2 text-sm text-cyan-200 hover:bg-cyan-500/15" onClick={handleSchedule}>Schedule</button>
          </div>
          <VersionHistoryTimeline items={settings.versionHistory} />
        </SettingsForm>

        <SettingsForm title="Commission Audit Log">
          <div className="overflow-x-auto rounded-xl border border-white/10">
            <table className="min-w-full text-sm">
              <thead className="bg-white/10 text-xs uppercase text-slate-300">
                <tr><th className="px-3 py-2 text-left">Change Date</th><th className="px-3 py-2 text-left">Changed By</th><th className="px-3 py-2 text-left">Previous</th><th className="px-3 py-2 text-left">New</th><th className="px-3 py-2 text-left">Category</th><th className="px-3 py-2 text-left">Reason</th></tr>
              </thead>
              <tbody>
                {settings.auditLogs.map((row, index) => (
                  <tr key={row.id} className={index % 2 ? "bg-white/5" : ""}>
                    <td className="px-3 py-2 text-slate-300">{formatDateTime(row.changeDate)}</td>
                    <td className="px-3 py-2 text-slate-200">{row.changedBy}</td>
                    <td className="px-3 py-2 text-slate-300">{formatPercent(row.previousRate)}</td>
                    <td className="px-3 py-2 text-white">{formatPercent(row.newRate)}</td>
                    <td className="px-3 py-2 text-slate-300">{row.category ?? "Global"}</td>
                    <td className="px-3 py-2 text-slate-300">{row.reason}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SettingsForm>

        <div className="flex flex-wrap gap-2">
          <button className="rounded-lg border border-white/15 px-4 py-2 text-sm hover:bg-white/10">Cancel</button>
          <button className="rounded-lg border border-cyan-500/40 px-4 py-2 text-sm text-cyan-200 hover:bg-cyan-500/15">Preview Revenue Impact</button>
          <button onClick={handleSchedule} className="rounded-lg border border-amber-500/40 px-4 py-2 text-sm text-amber-200 hover:bg-amber-500/15">Schedule</button>
          <button onClick={handleSave} disabled={saving} className="rounded-lg bg-cyan-400 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-cyan-300 disabled:opacity-60">Save</button>
        </div>
      </div>

      <Modal open={tierModal.open} title={`${tierModal.tier.id ? "Edit" : "Add"} Tier`} onCloseAction={() => setTierModal({ open: false, tier: initialTier })}>
        <div className="space-y-3">
          <FieldGrid>
            <FieldLabel label="Min Amount"><Input type="number" value={tierModal.tier.minAmount} onChange={(event) => setTierModal((prev) => ({ ...prev, tier: { ...prev.tier, minAmount: Number(event.target.value) } }))} /></FieldLabel>
            <FieldLabel label="Max Amount"><Input type="number" value={tierModal.tier.maxAmount} onChange={(event) => setTierModal((prev) => ({ ...prev, tier: { ...prev.tier, maxAmount: Number(event.target.value) } }))} /></FieldLabel>
            <FieldLabel label="Commission %"><Input type="number" step="0.1" value={tierModal.tier.rate} onChange={(event) => setTierModal((prev) => ({ ...prev, tier: { ...prev.tier, rate: Number(event.target.value) } }))} /></FieldLabel>
          </FieldGrid>
          <button className="rounded-lg bg-cyan-400 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-cyan-300" onClick={upsertTier}>Save Tier</button>
        </div>
      </Modal>

      <Modal open={categoryModal.open} title={`${categoryModal.row.id ? "Edit" : "Add"} Category Override`} onCloseAction={() => setCategoryModal({ open: false, row: initialCategory })}>
        <div className="space-y-3">
          <FieldGrid>
            <FieldLabel label="Category"><Input value={categoryModal.row.category} onChange={(event) => setCategoryModal((prev) => ({ ...prev, row: { ...prev.row, category: event.target.value } }))} /></FieldLabel>
            <FieldLabel label="Override Rate %"><Input type="number" step="0.1" value={categoryModal.row.overrideRate} onChange={(event) => setCategoryModal((prev) => ({ ...prev, row: { ...prev.row, overrideRate: Number(event.target.value) } }))} /></FieldLabel>
            <FieldLabel label="Status"><Select value={categoryModal.row.status} onChange={(event) => setCategoryModal((prev) => ({ ...prev, row: { ...prev.row, status: event.target.value as CategoryCommissionOverride["status"] } }))}><option value="active">Active</option><option value="inactive">Inactive</option></Select></FieldLabel>
          </FieldGrid>
          <button className="rounded-lg bg-cyan-400 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-cyan-300" onClick={upsertCategory}>Save Override</button>
        </div>
      </Modal>

      <Modal open={sellerModal.open} title={`${sellerModal.row.id ? "Edit" : "Add"} Seller Special Rate`} onCloseAction={() => setSellerModal({ open: false, row: initialSeller })}>
        <div className="space-y-3">
          <FieldGrid>
            <FieldLabel label="Seller"><Input value={sellerModal.row.sellerName} onChange={(event) => setSellerModal((prev) => ({ ...prev, row: { ...prev.row, sellerName: event.target.value } }))} /></FieldLabel>
            <FieldLabel label="Commission %"><Input type="number" step="0.1" value={sellerModal.row.rate} onChange={(event) => setSellerModal((prev) => ({ ...prev, row: { ...prev.row, rate: Number(event.target.value) } }))} /></FieldLabel>
            <FieldLabel label="Valid From"><Input type="date" value={sellerModal.row.validFrom.slice(0, 10)} onChange={(event) => setSellerModal((prev) => ({ ...prev, row: { ...prev.row, validFrom: new Date(event.target.value).toISOString() } }))} /></FieldLabel>
            <FieldLabel label="Valid To"><Input type="date" value={sellerModal.row.validTo.slice(0, 10)} onChange={(event) => setSellerModal((prev) => ({ ...prev, row: { ...prev.row, validTo: new Date(event.target.value).toISOString() } }))} /></FieldLabel>
          </FieldGrid>
          <button className="rounded-lg bg-cyan-400 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-cyan-300" onClick={upsertSeller}>Save Special Rate</button>
        </div>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTierId)}
        title="Delete Tier"
        description="Delete this commission tier? This action cannot be undone."
        confirmLabel="Delete"
        onCloseAction={() => setDeleteTierId(null)}
        onConfirmAction={() => {
          setSettings((prev) => prev ? { ...prev, tieredRates: prev.tieredRates.filter((tier) => tier.id !== deleteTierId).map((tier, index) => ({ ...tier, tierLevel: index + 1 })) } : prev);
          setDeleteTierId(null);
        }}
      />

      <SettingsToast toasts={toasts} onDismissAction={dismiss} />
    </div>
  );
}
