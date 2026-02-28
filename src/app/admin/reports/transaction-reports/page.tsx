"use client";

import { useCallback, useMemo, useState } from "react";
import useSWR from "swr";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { fetchTransactionReportData } from "@/components/admin/reports/api";
import { ReportPageHeader } from "@/components/admin/reports/ReportPageHeader";
import { ReportsSubnav } from "@/components/admin/reports/ReportsSubnav";
import { DateRangeSelector } from "@/components/admin/reports/DateRangeSelector";
import { ReportParameterForm } from "@/components/admin/reports/ReportParameterForm";
import { ChartCard } from "@/components/admin/reports/ChartCard";
import { ExportDropdown } from "@/components/admin/reports/ExportDropdown";
import { ReportToast } from "@/components/admin/reports/ReportToast";
import { useReportToasts } from "@/components/admin/reports/useReportToasts";
import { axisStyle, chartPalette, CustomTooltip } from "@/components/admin/reports/chartConfig";
import { emailReport, exportAsCsv, exportAsExcel, exportAsPdf } from "@/components/admin/reports/exportUtils";
import { buildRangePreset, formatCurrency, formatDateTime, formatPercent } from "@/components/admin/reports/utils";
import { Input, Select } from "@/components/admin/settings/SettingsForm";

function getDefaultRange() {
  return { preset: "Last 30 Days", ...buildRangePreset("Last 30 Days") };
}

export default function TransactionReportsPage() {
  const { toasts, addToast, dismiss } = useReportToasts();
  const [filters, setFilters] = useState(() => ({
    range: getDefaultRange(),
    paymentMethod: "All",
    status: "All",
    category: "All",
    minAmount: "0",
    maxAmount: "20000",
  }));

  const { data, isLoading, mutate } = useSWR(["report-transactions", filters], fetchTransactionReportData);

  const summary = useMemo(() => {
    if (!data) return null;
    const totalCount = data.trends.reduce((sum, x) => sum + x.value, 0);
    const totalValue = data.trends.reduce((sum, x) => sum + (x.value2 ?? 0), 0);
    const completedCount = Math.round(totalCount * 0.83);
    const failedCount = Math.round(totalCount * 0.08);
    const refundedCount = data.refunds.length;
    const refundedAmount = data.refunds.reduce((sum, x) => sum + x.amount, 0);
    return {
      totalCount,
      totalValue,
      completedCount,
      failedCount,
      refundedCount,
      refundedAmount,
      avgValue: totalCount ? totalValue / totalCount : 0,
      refundRate: totalCount ? (refundedCount / totalCount) * 100 : 0,
    };
  }, [data]);

  const runGenerate = useCallback(async () => {
    await mutate();
    addToast("success", "Transaction report regenerated");
  }, [mutate, addToast]);

  if (isLoading || !data || !summary) {
    return <div className="rounded-xl border border-white/10 bg-[#0f1729] p-5 text-slate-300">Loading transaction reports...</div>;
  }

  return (
    <div>
      <ReportPageHeader title="Transaction Reports" subtitle="Analyze transaction volume, value, payment methods, refunds, and transaction issues." actions={<button className="rounded-lg bg-cyan-400 px-3 py-2 text-sm font-semibold text-slate-950 hover:bg-cyan-300" onClick={runGenerate}>Generate Report</button>} />
      <ReportsSubnav />

      <ReportParameterForm title="Report Parameters" actions={<ExportDropdown label="Export" options={[
        { label: "PDF", onClick: () => exportAsPdf("Transaction Report", [`Transactions: ${summary.totalCount}`, `Value: ${formatCurrency(summary.totalValue)}`]) },
        { label: "Excel", onClick: () => exportAsExcel("transactions.xls", data.highValueTransactions as unknown as Array<Record<string, unknown>>) },
        { label: "CSV", onClick: () => exportAsCsv("transactions.csv", data.highValueTransactions as unknown as Array<Record<string, unknown>>) },
        { label: "Email", onClick: async () => addToast("info", await emailReport("Transaction", ["finance@dealit.io"])) },
      ]} />}> 
        <div className="grid gap-3 md:grid-cols-6">
          <DateRangeSelector value={filters.range} onChangeAction={(range) => setFilters((prev) => ({ ...prev, range }))} />
          <label className="text-xs text-slate-300">Payment Method<Select value={filters.paymentMethod} onChange={(event) => setFilters((prev) => ({ ...prev, paymentMethod: event.target.value }))}><option>All</option><option>Credit Card</option><option>Debit Card</option><option>PayPal</option><option>Bank Transfer</option></Select></label>
          <label className="text-xs text-slate-300">Status<Select value={filters.status} onChange={(event) => setFilters((prev) => ({ ...prev, status: event.target.value }))}><option>All</option><option>Completed</option><option>Pending</option><option>Failed</option><option>Refunded</option></Select></label>
          <label className="text-xs text-slate-300">Category<Select value={filters.category} onChange={(event) => setFilters((prev) => ({ ...prev, category: event.target.value }))}><option>All</option><option>Watches</option><option>Electronics</option><option>Collectibles</option></Select></label>
          <label className="text-xs text-slate-300">Min Amount<Input type="number" value={filters.minAmount} onChange={(event) => setFilters((prev) => ({ ...prev, minAmount: event.target.value }))} /></label>
          <label className="text-xs text-slate-300">Max Amount<Input type="number" value={filters.maxAmount} onChange={(event) => setFilters((prev) => ({ ...prev, maxAmount: event.target.value }))} /></label>
        </div>
      </ReportParameterForm>

      <section className="mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6">
        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-3"><p className="text-xs text-slate-400">Total Transactions</p><p className="text-white">{summary.totalCount.toLocaleString()}</p></article>
        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-3"><p className="text-xs text-slate-400">Total Value</p><p className="text-cyan-200">{formatCurrency(summary.totalValue)}</p></article>
        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-3"><p className="text-xs text-slate-400">Completed</p><p className="text-white">{summary.completedCount}</p></article>
        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-3"><p className="text-xs text-slate-400">Failed</p><p className="text-amber-200">{summary.failedCount}</p></article>
        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-3"><p className="text-xs text-slate-400">Refunded</p><p className="text-white">{summary.refundedCount} ({formatCurrency(summary.refundedAmount)})</p></article>
        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-3"><p className="text-xs text-slate-400">Avg Value</p><p className="text-white">{formatCurrency(summary.avgValue)}</p></article>
      </section>

      <section className="mb-4 grid gap-4 lg:grid-cols-2">
        <ChartCard title="Daily Transaction Count">
          <ResponsiveContainer width="100%" height="100%"><LineChart data={data.trends}><CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" /><XAxis dataKey="label" style={axisStyle} /><YAxis style={axisStyle} /><Tooltip content={<CustomTooltip />} /><Line dataKey="value" stroke={chartPalette[0]} /></LineChart></ResponsiveContainer>
        </ChartCard>
        <ChartCard title="Daily Transaction Value">
          <ResponsiveContainer width="100%" height="100%"><AreaChart data={data.trends}><CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" /><XAxis dataKey="label" style={axisStyle} /><YAxis style={axisStyle} /><Tooltip content={<CustomTooltip />} /><Area dataKey="value2" stroke={chartPalette[1]} fill="rgba(14,165,233,0.24)" /></AreaChart></ResponsiveContainer>
        </ChartCard>
      </section>

      <section className="mb-4 grid gap-4 lg:grid-cols-2">
        <ChartCard title="Transaction Status Breakdown">
          <ResponsiveContainer width="100%" height="100%"><PieChart><Tooltip content={<CustomTooltip />} /><Pie data={[{ label: "Completed", value: summary.completedCount }, { label: "Failed", value: summary.failedCount }, { label: "Refunded", value: summary.refundedCount }, { label: "Pending", value: Math.max(0, summary.totalCount - summary.completedCount - summary.failedCount - summary.refundedCount) }]} dataKey="value" nameKey="label" innerRadius={55} outerRadius={100}>{[0,1,2,3].map((i) => <Cell key={i} fill={chartPalette[i]} />)}</Pie></PieChart></ResponsiveContainer>
        </ChartCard>
        <ChartCard title="Transactions by Payment Method">
          <ResponsiveContainer width="100%" height="100%"><BarChart data={data.paymentMethods}><CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" /><XAxis dataKey="label" style={axisStyle} /><YAxis style={axisStyle} /><Tooltip content={<CustomTooltip />} /><Bar dataKey="value" fill={chartPalette[2]} /></BarChart></ResponsiveContainer>
        </ChartCard>
      </section>

      <section className="mb-4 rounded-xl border border-white/10 bg-[#0f1729] p-4">
        <p className="mb-3 text-sm font-semibold text-white">Payment Method Analysis</p>
        <div className="overflow-x-auto rounded-xl border border-white/10"><table className="min-w-full text-sm"><thead className="bg-white/10 text-xs uppercase tracking-wide text-slate-300"><tr><th className="px-3 py-2 text-left">Payment Method</th><th className="px-3 py-2 text-left">Count %</th><th className="px-3 py-2 text-left">Value</th><th className="px-3 py-2 text-left">Avg Value</th><th className="px-3 py-2 text-left">Failed Rate</th></tr></thead><tbody>{data.paymentMethods.map((row, idx) => <tr key={row.label} className={idx % 2 ? "bg-white/5" : ""}><td className="px-3 py-2 text-slate-200">{row.label}</td><td className="px-3 py-2 text-slate-300">{formatPercent(row.value)}</td><td className="px-3 py-2 text-slate-300">{formatCurrency(summary.totalValue * (row.value / 100))}</td><td className="px-3 py-2 text-slate-300">{formatCurrency(summary.avgValue * (1 + idx * 0.15))}</td><td className="px-3 py-2 text-slate-300">{formatPercent(1.5 + idx * 0.7)}</td></tr>)}</tbody></table></div>
      </section>

      <section className="mb-4 rounded-xl border border-white/10 bg-[#0f1729] p-4">
        <p className="mb-3 text-sm font-semibold text-white">Refund Analysis</p>
        <p className="mb-2 text-sm text-slate-300">Refund rate: <span className="text-white">{formatPercent(summary.refundRate)}</span> • Avg processing time: <span className="text-white">3.8 days</span></p>
        <div className="overflow-x-auto rounded-xl border border-white/10"><table className="min-w-full text-sm"><thead className="bg-white/10 text-xs uppercase tracking-wide text-slate-300"><tr><th className="px-3 py-2 text-left">Refund ID</th><th className="px-3 py-2 text-left">Reason</th><th className="px-3 py-2 text-left">Amount</th><th className="px-3 py-2 text-left">Date</th><th className="px-3 py-2 text-left">Status</th></tr></thead><tbody>{data.refunds.map((row, idx) => <tr key={row.refundId} className={idx % 2 ? "bg-white/5" : ""}><td className="px-3 py-2 text-slate-200">{row.refundId}</td><td className="px-3 py-2 text-slate-300">{row.reason}</td><td className="px-3 py-2 text-slate-300">{formatCurrency(row.amount)}</td><td className="px-3 py-2 text-slate-300">{formatDateTime(row.date)}</td><td className="px-3 py-2 text-slate-300">{row.status}</td></tr>)}</tbody></table></div>
      </section>

      <section className="mb-4 rounded-xl border border-white/10 bg-[#0f1729] p-4">
        <p className="mb-3 text-sm font-semibold text-white">High Value Transactions</p>
        <div className="overflow-x-auto rounded-xl border border-white/10"><table className="min-w-full text-sm"><thead className="bg-white/10 text-xs uppercase tracking-wide text-slate-300"><tr><th className="px-3 py-2 text-left">Transaction ID</th><th className="px-3 py-2 text-left">Buyer</th><th className="px-3 py-2 text-left">Seller</th><th className="px-3 py-2 text-left">Amount</th><th className="px-3 py-2 text-left">Date</th><th className="px-3 py-2 text-left">Status</th></tr></thead><tbody>{data.highValueTransactions.map((row, idx) => <tr key={row.transactionId} className={idx % 2 ? "bg-white/5" : ""}><td className="px-3 py-2 text-slate-200">{row.transactionId}</td><td className="px-3 py-2 text-slate-300">{row.buyer}</td><td className="px-3 py-2 text-slate-300">{row.seller}</td><td className="px-3 py-2 text-slate-300">{formatCurrency(row.amount)}</td><td className="px-3 py-2 text-slate-300">{formatDateTime(row.date)}</td><td className="px-3 py-2 text-slate-300">{row.status}</td></tr>)}</tbody></table></div>
      </section>

      <section className="rounded-xl border border-white/10 bg-[#0f1729] p-4">
        <p className="mb-3 text-sm font-semibold text-white">Transaction Issues</p>
        <div className="overflow-x-auto rounded-xl border border-white/10"><table className="min-w-full text-sm"><thead className="bg-white/10 text-xs uppercase tracking-wide text-slate-300"><tr><th className="px-3 py-2 text-left">Transaction</th><th className="px-3 py-2 text-left">Status</th><th className="px-3 py-2 text-left">Issue</th><th className="px-3 py-2 text-left">Date</th><th className="px-3 py-2 text-left">Resolution</th></tr></thead><tbody>{data.issues.map((row, idx) => <tr key={row.transaction} className={idx % 2 ? "bg-white/5" : ""}><td className="px-3 py-2 text-slate-200">{row.transaction}</td><td className="px-3 py-2 text-slate-300">{row.status}</td><td className="px-3 py-2 text-slate-300">{row.issue}</td><td className="px-3 py-2 text-slate-300">{formatDateTime(row.date)}</td><td className="px-3 py-2 text-slate-300">{row.resolution}</td></tr>)}</tbody></table></div>
      </section>

      <ReportToast toasts={toasts} onDismiss={dismiss} />
    </div>
  );
}
