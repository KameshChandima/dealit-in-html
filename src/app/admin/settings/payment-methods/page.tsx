"use client";

import { useEffect, useState } from "react";
import { Pencil } from "lucide-react";
import {
  fetchPaymentSettings,
  retryFailedWebhooks,
  testWebhook,
  updatePaymentMethod,
  updatePaymentSettings,
} from "@/components/admin/settings/api";
import { Modal } from "@/components/admin/settings/Modal";
import { SettingsForm, FieldGrid, FieldLabel, Input, Select } from "@/components/admin/settings/SettingsForm";
import { SettingsPageHeader } from "@/components/admin/settings/SettingsPageHeader";
import { SettingsSubnav } from "@/components/admin/settings/SettingsSubnav";
import { SettingsToast } from "@/components/admin/settings/SettingsToast";
import { StatusBadge } from "@/components/admin/settings/StatusBadge";
import { useSettingsToasts } from "@/components/admin/settings/useSettingsToasts";
import type { PaymentMethod, PaymentSettings } from "@/components/admin/settings/types";
import { formatCurrency, formatDateTime } from "@/components/admin/settings/utils";

const emptyMethod: PaymentMethod = {
  id: "",
  name: "",
  enabled: true,
  processingFee: 0,
  fixedFee: 0,
  minAmount: 0,
  maxAmount: 0,
  settlementDays: 1,
  currencies: ["USD"],
  regions: ["US"],
  requiredFields: [],
};

export default function PaymentMethodsPage() {
  const { toasts, addToast, dismiss } = useSettingsToasts();
  const [loading, setLoading] = useState(true);
  const [settings, setSettings] = useState<PaymentSettings | null>(null);
  const [methodModal, setMethodModal] = useState<{ open: boolean; method: PaymentMethod }>({ open: false, method: emptyMethod });

  useEffect(() => {
    fetchPaymentSettings()
      .then(setSettings)
      .catch(() => addToast("error", "Failed to load payment settings"))
      .finally(() => setLoading(false));
  }, [addToast]);

  if (loading || !settings) {
    return <div className="rounded-xl border border-white/10 bg-[#0f1729] p-5 text-slate-300">Loading payment settings...</div>;
  }

  async function saveMethod() {
    try {
      const methods = await updatePaymentMethod(methodModal.method);
      setSettings((prev) => prev ? { ...prev, methods } : prev);
      setMethodModal({ open: false, method: emptyMethod });
      addToast("success", "Payment method saved");
    } catch {
      addToast("error", "Failed to save payment method");
    }
  }

  async function saveSettings() {
    if (!settings) return;
    const current = settings;
    try {
      const saved = await updatePaymentSettings(current);
      setSettings(saved);
      addToast("success", "Payment settings saved");
    } catch {
      addToast("error", "Unable to save payment settings");
    }
  }

  return (
    <div>
      <SettingsPageHeader title="Payment Methods Settings" subtitle="Configure methods, gateways, webhooks, fraud, settlement, declines, and refunds." actions={<button onClick={saveSettings} className="rounded-lg bg-cyan-400 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-cyan-300">Save</button>} />
      <SettingsSubnav />

      <div className="space-y-5">
        <SettingsForm title="Active Payment Methods">
          <div className="overflow-x-auto rounded-xl border border-white/10">
            <table className="min-w-full text-sm">
              <thead className="bg-white/10 text-xs uppercase text-slate-300"><tr><th className="px-3 py-2 text-left">Method</th><th className="px-3 py-2 text-left">Status</th><th className="px-3 py-2 text-left">Processing Fee</th><th className="px-3 py-2 text-left">Min</th><th className="px-3 py-2 text-left">Max</th><th className="px-3 py-2 text-left">Settlement</th><th className="px-3 py-2 text-left">Actions</th></tr></thead>
              <tbody>
                {settings.methods.map((row, index) => (
                  <tr key={row.id} className={index % 2 ? "bg-white/5" : ""}>
                    <td className="px-3 py-2 text-slate-200">{row.name}</td>
                    <td className="px-3 py-2"><StatusBadge status={row.enabled ? "enabled" : "disabled"} /></td>
                    <td className="px-3 py-2 text-slate-300">{row.processingFee.toFixed(2)}%</td>
                    <td className="px-3 py-2 text-slate-300">{formatCurrency(row.minAmount)}</td>
                    <td className="px-3 py-2 text-slate-300">{formatCurrency(row.maxAmount)}</td>
                    <td className="px-3 py-2 text-slate-300">{row.settlementDays} days</td>
                    <td className="px-3 py-2">
                      <div className="flex gap-2">
                        <button className="rounded-md border border-white/20 px-2 py-1 text-xs hover:bg-white/10" onClick={() => setMethodModal({ open: true, method: row })}><Pencil className="inline h-3 w-3" /> Edit</button>
                        <label className="flex items-center gap-2 rounded-md border border-white/15 px-2 py-1 text-xs">
                          <input type="checkbox" checked={row.enabled} onChange={(event) => setSettings((prev) => prev ? { ...prev, methods: prev.methods.map((x) => x.id === row.id ? { ...x, enabled: event.target.checked } : x) } : prev)} />
                          {row.enabled ? "Disable" : "Enable"}
                        </label>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SettingsForm>

        <SettingsForm title="Payment Gateway Integration">
          <div className="grid gap-3 md:grid-cols-3">
            {settings.gateways.map((gateway) => (
              <article key={gateway.id} className="rounded-lg border border-white/10 bg-white/5 p-3">
                <p className="font-medium text-white">{gateway.name}</p>
                <p className="mt-1 text-xs text-slate-400">{gateway.accountInfo}</p>
                <div className="mt-2 flex items-center gap-2">
                  <StatusBadge status={gateway.status === "connected" ? "success" : "inactive"} />
                  <span className="text-xs uppercase text-slate-400">{gateway.mode}</span>
                </div>
                <div className="mt-3 flex gap-2">
                  <button className="rounded-md border border-white/20 px-2 py-1 text-xs hover:bg-white/10">Configure</button>
                  <button className="rounded-md border border-rose-500/40 px-2 py-1 text-xs text-rose-200 hover:bg-rose-500/15">Disconnect</button>
                </div>
              </article>
            ))}
          </div>
        </SettingsForm>

        <SettingsForm title="Webhook Configuration">
          <FieldGrid>
            <FieldLabel label="Webhook URL"><Input value={settings.webhookUrl} readOnly /></FieldLabel>
            <div className="flex items-end gap-2">
              <button className="rounded-lg border border-cyan-500/40 px-3 py-2 text-sm text-cyan-200 hover:bg-cyan-500/15" onClick={async () => { await testWebhook(); setSettings(await fetchPaymentSettings()); addToast("success", "Webhook test event sent"); }}>Test webhook</button>
              <button className="rounded-lg border border-amber-500/40 px-3 py-2 text-sm text-amber-200 hover:bg-amber-500/15" onClick={async () => { await retryFailedWebhooks(); setSettings(await fetchPaymentSettings()); addToast("success", "Retried failed webhooks"); }}>Retry failed webhooks</button>
            </div>
          </FieldGrid>
          <div className="overflow-x-auto rounded-xl border border-white/10">
            <table className="min-w-full text-sm">
              <thead className="bg-white/10 text-xs uppercase text-slate-300"><tr><th className="px-3 py-2 text-left">Event</th><th className="px-3 py-2 text-left">Status</th><th className="px-3 py-2 text-left">Created</th></tr></thead>
              <tbody>
                {settings.webhookLogs.map((row, index) => (
                  <tr key={row.id} className={index % 2 ? "bg-white/5" : ""}>
                    <td className="px-3 py-2 text-slate-200">{row.event}</td>
                    <td className="px-3 py-2"><StatusBadge status={row.status} /></td>
                    <td className="px-3 py-2 text-slate-300">{formatDateTime(row.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SettingsForm>

        <SettingsForm title="Payment Processing Settings">
          <FieldGrid>
            <label className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 p-3 text-sm"><input type="checkbox" checked={settings.processing.autoCapture} onChange={(event) => setSettings((prev) => prev ? { ...prev, processing: { ...prev.processing, autoCapture: event.target.checked } } : prev)} /> Auto-capture payments</label>
            <label className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 p-3 text-sm"><input type="checkbox" checked={settings.processing.require3DS} onChange={(event) => setSettings((prev) => prev ? { ...prev, processing: { ...prev.processing, require3DS: event.target.checked } } : prev)} /> 3D Secure required</label>
            <label className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 p-3 text-sm"><input type="checkbox" checked={settings.processing.requireAvs} onChange={(event) => setSettings((prev) => prev ? { ...prev, processing: { ...prev.processing, requireAvs: event.target.checked } } : prev)} /> AVS check required</label>
            <label className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 p-3 text-sm"><input type="checkbox" checked={settings.processing.requireCvv} onChange={(event) => setSettings((prev) => prev ? { ...prev, processing: { ...prev.processing, requireCvv: event.target.checked } } : prev)} /> CVV check required</label>
          </FieldGrid>
        </SettingsForm>

        <SettingsForm title="Fraud Protection Settings">
          <FieldGrid>
            <label className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 p-3 text-sm"><input type="checkbox" checked={settings.fraudProtection.enabled} onChange={(event) => setSettings((prev) => prev ? { ...prev, fraudProtection: { ...prev.fraudProtection, enabled: event.target.checked } } : prev)} /> Enable fraud detection</label>
            <FieldLabel label="Velocity checks count"><Input type="number" value={settings.fraudProtection.velocityCount} onChange={(event) => setSettings((prev) => prev ? { ...prev, fraudProtection: { ...prev.fraudProtection, velocityCount: Number(event.target.value) } } : prev)} /></FieldLabel>
            <FieldLabel label="Velocity window (minutes)"><Input type="number" value={settings.fraudProtection.velocityWindowMinutes} onChange={(event) => setSettings((prev) => prev ? { ...prev, fraudProtection: { ...prev.fraudProtection, velocityWindowMinutes: Number(event.target.value) } } : prev)} /></FieldLabel>
            <FieldLabel label="Allowed countries (comma separated)"><Input value={settings.fraudProtection.allowedCountries.join(", ")} onChange={(event) => setSettings((prev) => prev ? { ...prev, fraudProtection: { ...prev.fraudProtection, allowedCountries: event.target.value.split(",").map((x) => x.trim()).filter(Boolean) } } : prev)} /></FieldLabel>
            <FieldLabel label="Max amount without review"><Input type="number" step="0.01" value={settings.fraudProtection.maxWithoutReview} onChange={(event) => setSettings((prev) => prev ? { ...prev, fraudProtection: { ...prev.fraudProtection, maxWithoutReview: Number(event.target.value) } } : prev)} /></FieldLabel>
          </FieldGrid>
        </SettingsForm>

        <SettingsForm title="Settlement & Payout Settings">
          <FieldGrid>
            <FieldLabel label="Settlement schedule"><Select value={settings.settlement.schedule} onChange={(event) => setSettings((prev) => prev ? { ...prev, settlement: { ...prev.settlement, schedule: event.target.value as PaymentSettings["settlement"]["schedule"] } } : prev)}><option value="daily">Daily</option><option value="weekly">Weekly</option><option value="monthly">Monthly</option></Select></FieldLabel>
            <FieldLabel label="Settlement cutoff time"><Input type="time" value={settings.settlement.cutoffTime} onChange={(event) => setSettings((prev) => prev ? { ...prev, settlement: { ...prev.settlement, cutoffTime: event.target.value } } : prev)} /></FieldLabel>
            <FieldLabel label="Minimum payout amount"><Input type="number" step="0.01" value={settings.settlement.minPayout} onChange={(event) => setSettings((prev) => prev ? { ...prev, settlement: { ...prev.settlement, minPayout: Number(event.target.value) } } : prev)} /></FieldLabel>
            <FieldLabel label="Payout methods"><Input value={settings.settlement.payoutMethods.join(", ")} onChange={(event) => setSettings((prev) => prev ? { ...prev, settlement: { ...prev.settlement, payoutMethods: event.target.value.split(",").map((x) => x.trim()).filter(Boolean) } } : prev)} /></FieldLabel>
            <label className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 p-3 text-sm"><input type="checkbox" checked={settings.settlement.sellerAutomatic} onChange={(event) => setSettings((prev) => prev ? { ...prev, settlement: { ...prev.settlement, sellerAutomatic: event.target.checked } } : prev)} /> Automatic seller payout</label>
            <label className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 p-3 text-sm"><input type="checkbox" checked={settings.settlement.sellerManualApproval} onChange={(event) => setSettings((prev) => prev ? { ...prev, settlement: { ...prev.settlement, sellerManualApproval: event.target.checked } } : prev)} /> Manual payout approval</label>
            <FieldLabel label="Hold period (days)"><Input type="number" value={settings.settlement.holdPeriodDays} onChange={(event) => setSettings((prev) => prev ? { ...prev, settlement: { ...prev.settlement, holdPeriodDays: Number(event.target.value) } } : prev)} /></FieldLabel>
          </FieldGrid>
        </SettingsForm>

        <SettingsForm title="Payment Decline Handling">
          <FieldGrid>
            <label className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 p-3 text-sm"><input type="checkbox" checked={settings.declines.autoRetry} onChange={(event) => setSettings((prev) => prev ? { ...prev, declines: { ...prev.declines, autoRetry: event.target.checked } } : prev)} /> Auto-retry failed payments</label>
            <FieldLabel label="Retry attempts"><Input type="number" value={settings.declines.retryAttempts} onChange={(event) => setSettings((prev) => prev ? { ...prev, declines: { ...prev.declines, retryAttempts: Number(event.target.value) } } : prev)} /></FieldLabel>
            <FieldLabel label="Retry interval (hours)"><Input type="number" value={settings.declines.retryIntervalHours} onChange={(event) => setSettings((prev) => prev ? { ...prev, declines: { ...prev.declines, retryIntervalHours: Number(event.target.value) } } : prev)} /></FieldLabel>
            <label className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 p-3 text-sm"><input type="checkbox" checked={settings.declines.notifyUsers} onChange={(event) => setSettings((prev) => prev ? { ...prev, declines: { ...prev.declines, notifyUsers: event.target.checked } } : prev)} /> Send retry notifications</label>
          </FieldGrid>
        </SettingsForm>

        <SettingsForm title="Refund Settings">
          <FieldGrid>
            <label className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 p-3 text-sm"><input type="checkbox" checked={settings.refunds.allowRefunds} onChange={(event) => setSettings((prev) => prev ? { ...prev, refunds: { ...prev.refunds, allowRefunds: event.target.checked } } : prev)} /> Allow refunds</label>
            <FieldLabel label="Full refund deadline (days)"><Input type="number" value={settings.refunds.fullRefundDeadlineDays} onChange={(event) => setSettings((prev) => prev ? { ...prev, refunds: { ...prev.refunds, fullRefundDeadlineDays: Number(event.target.value) } } : prev)} /></FieldLabel>
            <label className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 p-3 text-sm"><input type="checkbox" checked={settings.refunds.allowPartial} onChange={(event) => setSettings((prev) => prev ? { ...prev, refunds: { ...prev.refunds, allowPartial: event.target.checked } } : prev)} /> Partial refund allowed</label>
            <FieldLabel label="Refund processing time (days)"><Input type="number" value={settings.refunds.processingDays} onChange={(event) => setSettings((prev) => prev ? { ...prev, refunds: { ...prev.refunds, processingDays: Number(event.target.value) } } : prev)} /></FieldLabel>
            <label className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 p-3 text-sm"><input type="checkbox" checked={settings.refunds.refundToOriginal} onChange={(event) => setSettings((prev) => prev ? { ...prev, refunds: { ...prev.refunds, refundToOriginal: event.target.checked } } : prev)} /> Refund to original payment method</label>
          </FieldGrid>
        </SettingsForm>
      </div>

      <Modal open={methodModal.open} title="Payment Method Configuration" onCloseAction={() => setMethodModal({ open: false, method: emptyMethod })}>
        <div className="space-y-3">
          <FieldGrid>
            <FieldLabel label="Payment Method Name"><Input value={methodModal.method.name} onChange={(event) => setMethodModal((prev) => ({ ...prev, method: { ...prev.method, name: event.target.value } }))} /></FieldLabel>
            <label className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 p-3 text-sm"><input type="checkbox" checked={methodModal.method.enabled} onChange={(event) => setMethodModal((prev) => ({ ...prev, method: { ...prev.method, enabled: event.target.checked } }))} /> Enabled</label>
            <FieldLabel label="Processing Fee %"><Input type="number" step="0.01" value={methodModal.method.processingFee} onChange={(event) => setMethodModal((prev) => ({ ...prev, method: { ...prev.method, processingFee: Number(event.target.value) } }))} /></FieldLabel>
            <FieldLabel label="Fixed Fee"><Input type="number" step="0.01" value={methodModal.method.fixedFee ?? ""} onChange={(event) => setMethodModal((prev) => ({ ...prev, method: { ...prev.method, fixedFee: Number(event.target.value) } }))} /></FieldLabel>
            <FieldLabel label="Minimum Transaction"><Input type="number" step="0.01" value={methodModal.method.minAmount} onChange={(event) => setMethodModal((prev) => ({ ...prev, method: { ...prev.method, minAmount: Number(event.target.value) } }))} /></FieldLabel>
            <FieldLabel label="Maximum Transaction"><Input type="number" step="0.01" value={methodModal.method.maxAmount} onChange={(event) => setMethodModal((prev) => ({ ...prev, method: { ...prev.method, maxAmount: Number(event.target.value) } }))} /></FieldLabel>
            <FieldLabel label="Settlement Time (days)"><Input type="number" value={methodModal.method.settlementDays} onChange={(event) => setMethodModal((prev) => ({ ...prev, method: { ...prev.method, settlementDays: Number(event.target.value) } }))} /></FieldLabel>
            <FieldLabel label="Currency support"><Input value={methodModal.method.currencies.join(", ")} onChange={(event) => setMethodModal((prev) => ({ ...prev, method: { ...prev.method, currencies: event.target.value.split(",").map((x) => x.trim()).filter(Boolean) } }))} /></FieldLabel>
            <FieldLabel label="Supported regions/countries"><Input value={methodModal.method.regions.join(", ")} onChange={(event) => setMethodModal((prev) => ({ ...prev, method: { ...prev.method, regions: event.target.value.split(",").map((x) => x.trim()).filter(Boolean) } }))} /></FieldLabel>
            <FieldLabel label="Required fields"><Input value={methodModal.method.requiredFields.join(", ")} onChange={(event) => setMethodModal((prev) => ({ ...prev, method: { ...prev.method, requiredFields: event.target.value.split(",").map((x) => x.trim()).filter(Boolean) } }))} /></FieldLabel>
          </FieldGrid>
          <button className="rounded-lg bg-cyan-400 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-cyan-300" onClick={saveMethod}>Save Payment Method</button>
        </div>
      </Modal>

      <SettingsToast toasts={toasts} onDismissAction={dismiss} />
    </div>
  );
}
