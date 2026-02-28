"use client";

import { useState } from "react";
import type { ReportType } from "./types";
import { Input, Select } from "@/components/admin/settings/SettingsForm";

type BuilderState = {
  reportType: ReportType;
  metrics: string[];
  from: string;
  to: string;
  category: string;
  status: string;
  groupBy: string;
  sortBy: string;
  chartType: string;
  format: "PDF" | "Excel" | "CSV" | "HTML";
  frequency: "One-time" | "Daily" | "Weekly" | "Monthly";
  deliveryAt: string;
  recipients: string;
  name: string;
};

const defaultState: BuilderState = {
  reportType: "UserActivity",
  metrics: ["count"],
  from: new Date(Date.now() - 30 * 86400000).toISOString().slice(0, 10),
  to: new Date().toISOString().slice(0, 10),
  category: "All",
  status: "All",
  groupBy: "date",
  sortBy: "value_desc",
  chartType: "line",
  format: "PDF",
  frequency: "One-time",
  deliveryAt: new Date().toISOString().slice(0, 16),
  recipients: "admin@dealit.io",
  name: "",
};

const metricsByType: Record<ReportType, string[]> = {
  UserActivity: ["registrations", "DAU", "MAU", "retention", "churn", "sessions"],
  AuctionPerformance: ["created", "completed", "completion_rate", "avg_bids", "avg_price"],
  Transaction: ["count", "value", "avg_value", "failed_rate", "refund_rate"],
  Fraud: ["alerts", "risk_score", "false_positive", "loss", "resolution_rate"],
  Custom: ["kpi_1", "kpi_2", "kpi_3", "kpi_4"],
};

export function ReportBuilder({
  onGenerateAction,
  onSaveTemplateAction,
}: {
  onGenerateAction: (payload: BuilderState, schedule: boolean) => Promise<void>;
  onSaveTemplateAction: (payload: BuilderState) => Promise<void>;
}) {
  const [state, setState] = useState<BuilderState>(defaultState);

  const availableMetrics = metricsByType[state.reportType];

  return (
    <div className="space-y-4 rounded-xl border border-white/10 bg-[#0f1729] p-4">
      <h2 className="text-sm font-semibold text-white">Custom Report Builder</h2>

      <div className="grid gap-3 md:grid-cols-2">
        <label className="text-sm text-slate-200">Step 1: Report Type
          <Select value={state.reportType} onChange={(event) => setState((prev) => ({ ...prev, reportType: event.target.value as ReportType, metrics: [] }))}>
            <option value="UserActivity">User</option>
            <option value="AuctionPerformance">Auction</option>
            <option value="Transaction">Transaction</option>
            <option value="Fraud">Fraud</option>
            <option value="Custom">Custom</option>
          </Select>
        </label>
        <label className="text-sm text-slate-200">Template Name
          <Input value={state.name} onChange={(event) => setState((prev) => ({ ...prev, name: event.target.value }))} placeholder="Weekly Revenue Overview" />
        </label>
      </div>

      <div>
        <p className="mb-2 text-sm text-slate-200">Step 2: Select Metrics</p>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {availableMetrics.map((metric) => (
            <label key={metric} className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-2 py-1.5 text-sm text-slate-300">
              <input
                type="checkbox"
                checked={state.metrics.includes(metric)}
                onChange={(event) =>
                  setState((prev) => ({
                    ...prev,
                    metrics: event.target.checked
                      ? [...prev.metrics, metric]
                      : prev.metrics.filter((item) => item !== metric),
                  }))
                }
              />
              {metric}
            </label>
          ))}
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        <label className="text-sm text-slate-200">Step 3: From
          <Input type="date" value={state.from} onChange={(event) => setState((prev) => ({ ...prev, from: event.target.value }))} />
        </label>
        <label className="text-sm text-slate-200">To
          <Input type="date" value={state.to} onChange={(event) => setState((prev) => ({ ...prev, to: event.target.value }))} />
        </label>
        <label className="text-sm text-slate-200">Category/Status
          <div className="grid grid-cols-2 gap-2">
            <Input value={state.category} onChange={(event) => setState((prev) => ({ ...prev, category: event.target.value }))} />
            <Input value={state.status} onChange={(event) => setState((prev) => ({ ...prev, status: event.target.value }))} />
          </div>
        </label>
      </div>

      <div className="grid gap-3 md:grid-cols-4">
        <label className="text-sm text-slate-200">Step 4: Group by
          <Select value={state.groupBy} onChange={(event) => setState((prev) => ({ ...prev, groupBy: event.target.value }))}><option value="date">Date</option><option value="category">Category</option><option value="userType">User Type</option></Select>
        </label>
        <label className="text-sm text-slate-200">Sort by
          <Select value={state.sortBy} onChange={(event) => setState((prev) => ({ ...prev, sortBy: event.target.value }))}><option value="value_desc">Value desc</option><option value="value_asc">Value asc</option><option value="name_asc">Name asc</option></Select>
        </label>
        <label className="text-sm text-slate-200">Chart type
          <Select value={state.chartType} onChange={(event) => setState((prev) => ({ ...prev, chartType: event.target.value }))}><option value="line">Line</option><option value="bar">Bar</option><option value="area">Area</option><option value="pie">Pie</option></Select>
        </label>
        <label className="text-sm text-slate-200">Format
          <Select value={state.format} onChange={(event) => setState((prev) => ({ ...prev, format: event.target.value as BuilderState["format"] }))}><option value="PDF">PDF</option><option value="Excel">Excel</option><option value="CSV">CSV</option><option value="HTML">HTML</option></Select>
        </label>
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        <label className="text-sm text-slate-200">Step 5: Frequency
          <Select value={state.frequency} onChange={(event) => setState((prev) => ({ ...prev, frequency: event.target.value as BuilderState["frequency"] }))}><option>One-time</option><option>Daily</option><option>Weekly</option><option>Monthly</option></Select>
        </label>
        <label className="text-sm text-slate-200">Delivery date/time
          <Input type="datetime-local" value={state.deliveryAt} onChange={(event) => setState((prev) => ({ ...prev, deliveryAt: event.target.value }))} />
        </label>
        <label className="text-sm text-slate-200">Email recipients
          <Input value={state.recipients} onChange={(event) => setState((prev) => ({ ...prev, recipients: event.target.value }))} />
        </label>
      </div>

      <div className="flex flex-wrap gap-2">
        <button type="button" className="rounded-lg border border-cyan-500/40 px-3 py-2 text-sm text-cyan-200 hover:bg-cyan-500/15" onClick={() => void onGenerateAction(state, false)}>Generate Now</button>
        <button type="button" className="rounded-lg border border-amber-500/40 px-3 py-2 text-sm text-amber-200 hover:bg-amber-500/15" onClick={() => void onGenerateAction(state, true)}>Schedule Report</button>
        <button type="button" className="rounded-lg border border-white/15 px-3 py-2 text-sm hover:bg-white/10" onClick={() => void onSaveTemplateAction(state)}>Save as Template</button>
      </div>
    </div>
  );
}
