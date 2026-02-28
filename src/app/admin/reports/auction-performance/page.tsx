"use client";

import { useCallback, useMemo, useState } from "react";
import useSWR from "swr";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { fetchAuctionPerformanceReportData } from "@/components/admin/reports/api";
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

export default function AuctionPerformancePage() {
  const { toasts, addToast, dismiss } = useReportToasts();
  const [filters, setFilters] = useState(() => ({
    range: getDefaultRange(),
    categories: "All",
    status: "All",
    minPrice: "0",
    maxPrice: "10000",
  }));

  const { data, isLoading, mutate } = useSWR(["report-auction-performance", filters], fetchAuctionPerformanceReportData);

  const summary = useMemo(() => {
    if (!data) return null;
    const totalCreated = data.creationCompletionTrend.reduce((sum, x) => sum + x.value, 0);
    const totalCompleted = data.creationCompletionTrend.reduce((sum, x) => sum + (x.value2 ?? 0), 0);
    const completionRate = totalCreated ? (totalCompleted / totalCreated) * 100 : 0;
    return { totalCreated, totalCompleted, completionRate };
  }, [data]);

  const runGenerate = useCallback(async () => {
    await mutate();
    addToast("success", "Auction performance report regenerated");
  }, [mutate, addToast]);

  if (isLoading || !data || !summary) {
    return <div className="rounded-xl border border-white/10 bg-[#0f1729] p-5 text-slate-300">Loading auction performance report...</div>;
  }

  return (
    <div>
      <ReportPageHeader title="Auction Performance Reports" subtitle="Track auction creation, completion, duration, pricing, bids, and issue patterns." actions={<button className="rounded-lg bg-cyan-400 px-3 py-2 text-sm font-semibold text-slate-950 hover:bg-cyan-300" onClick={runGenerate}>Generate Report</button>} />
      <ReportsSubnav />

      <ReportParameterForm title="Report Parameters" actions={<ExportDropdown label="Export" options={[
        { label: "PDF", onClick: () => exportAsPdf("Auction Performance", [`Created: ${summary.totalCreated}`, `Completed: ${summary.totalCompleted}`, `Completion: ${formatPercent(summary.completionRate)}`]) },
        { label: "Excel", onClick: () => exportAsExcel("auction-performance.xls", data.topAuctions as unknown as Array<Record<string, unknown>>) },
        { label: "CSV", onClick: () => exportAsCsv("auction-performance.csv", data.topAuctions as unknown as Array<Record<string, unknown>>) },
        { label: "Email", onClick: async () => addToast("info", await emailReport("Auction Performance", ["ops@dealit.io"])) },
      ]} />}> 
        <div className="grid gap-3 md:grid-cols-5">
          <DateRangeSelector value={filters.range} onChangeAction={(range) => setFilters((prev) => ({ ...prev, range }))} />
          <label className="text-xs text-slate-300">Category<Select value={filters.categories} onChange={(event) => setFilters((prev) => ({ ...prev, categories: event.target.value }))}><option>All</option><option>Watches</option><option>Electronics</option><option>Collectibles</option><option>Art</option></Select></label>
          <label className="text-xs text-slate-300">Status<Select value={filters.status} onChange={(event) => setFilters((prev) => ({ ...prev, status: event.target.value }))}><option>All</option><option>Active</option><option>Completed</option><option>Canceled</option></Select></label>
          <label className="text-xs text-slate-300">Min Price<Input type="number" value={filters.minPrice} onChange={(event) => setFilters((prev) => ({ ...prev, minPrice: event.target.value }))} /></label>
          <label className="text-xs text-slate-300">Max Price<Input type="number" value={filters.maxPrice} onChange={(event) => setFilters((prev) => ({ ...prev, maxPrice: event.target.value }))} /></label>
        </div>
      </ReportParameterForm>

      <section className="mb-4 grid gap-3 md:grid-cols-3">
        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-3"><p className="text-xs text-slate-400">Auctions Created</p><p className="text-lg font-semibold text-white">{summary.totalCreated.toLocaleString()}</p></article>
        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-3"><p className="text-xs text-slate-400">Auctions Completed</p><p className="text-lg font-semibold text-white">{summary.totalCompleted.toLocaleString()}</p></article>
        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-3"><p className="text-xs text-slate-400">Completion Rate</p><p className="text-lg font-semibold text-cyan-200">{formatPercent(summary.completionRate)}</p></article>
      </section>

      <section className="mb-4 grid gap-4 lg:grid-cols-2">
        <ChartCard title="Daily Created vs Completed">
          <ResponsiveContainer width="100%" height="100%"><LineChart data={data.creationCompletionTrend}><CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" /><XAxis dataKey="label" style={axisStyle} /><YAxis style={axisStyle} /><Tooltip content={<CustomTooltip />} /><Line dataKey="value" stroke={chartPalette[0]} name="Created" /><Line dataKey="value2" stroke={chartPalette[2]} name="Completed" /></LineChart></ResponsiveContainer>
        </ChartCard>
        <ChartCard title="Auctions by Category">
          <ResponsiveContainer width="100%" height="100%"><BarChart data={data.byCategory}><CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" /><XAxis dataKey="label" style={axisStyle} /><YAxis style={axisStyle} /><Tooltip content={<CustomTooltip />} /><Bar dataKey="value" fill={chartPalette[1]} /></BarChart></ResponsiveContainer>
        </ChartCard>
      </section>

      <section className="mb-4 grid gap-4 lg:grid-cols-2">
        <ChartCard title="Duration vs Completion (Scatter)">
          <ResponsiveContainer width="100%" height="100%"><ScatterChart><CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" /><XAxis type="number" dataKey="count" name="Count" style={axisStyle} /><YAxis type="number" dataKey="avgBids" name="Avg Bids" style={axisStyle} /><Tooltip content={<CustomTooltip />} /><Scatter data={data.durationRanges} fill={chartPalette[3]} /></ScatterChart></ResponsiveContainer>
        </ChartCard>
        <ChartCard title="Duration Distribution (Histogram)">
          <ResponsiveContainer width="100%" height="100%"><BarChart data={data.durationRanges}><CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" /><XAxis dataKey="range" style={axisStyle} /><YAxis style={axisStyle} /><Tooltip content={<CustomTooltip />} /><Bar dataKey="count" fill={chartPalette[4]} /></BarChart></ResponsiveContainer>
        </ChartCard>
      </section>

      <section className="mb-4 rounded-xl border border-white/10 bg-[#0f1729] p-4">
        <p className="mb-3 text-sm font-semibold text-white">Duration Range Table</p>
        <div className="overflow-x-auto rounded-xl border border-white/10">
          <table className="min-w-full text-sm"><thead className="bg-white/10 text-xs uppercase tracking-wide text-slate-300"><tr><th className="px-3 py-2 text-left">Duration Range</th><th className="px-3 py-2 text-left">Count</th><th className="px-3 py-2 text-left">Avg Bids</th><th className="px-3 py-2 text-left">Avg Final Price</th></tr></thead><tbody>{data.durationRanges.map((row, idx) => <tr key={row.range} className={idx % 2 ? "bg-white/5" : ""}><td className="px-3 py-2 text-slate-200">{row.range}</td><td className="px-3 py-2 text-slate-300">{row.count}</td><td className="px-3 py-2 text-slate-300">{row.avgBids}</td><td className="px-3 py-2 text-slate-300">{formatCurrency(row.avgFinalPrice)}</td></tr>)}</tbody></table>
        </div>
      </section>

      <section className="mb-4 rounded-xl border border-white/10 bg-[#0f1729] p-4">
        <p className="mb-3 text-sm font-semibold text-white">Top Performing Auctions</p>
        <div className="overflow-x-auto rounded-xl border border-white/10"><table className="min-w-full text-sm"><thead className="bg-white/10 text-xs uppercase tracking-wide text-slate-300"><tr><th className="px-3 py-2 text-left">Auction Title</th><th className="px-3 py-2 text-left">Category</th><th className="px-3 py-2 text-left">Bids</th><th className="px-3 py-2 text-left">Final Price</th><th className="px-3 py-2 text-left">Views</th></tr></thead><tbody>{data.topAuctions.map((row, idx) => <tr key={row.auctionTitle} className={idx % 2 ? "bg-white/5" : ""}><td className="px-3 py-2 text-slate-200">{row.auctionTitle}</td><td className="px-3 py-2 text-slate-300">{row.category}</td><td className="px-3 py-2 text-slate-300">{row.bids}</td><td className="px-3 py-2 text-slate-300">{formatCurrency(row.finalPrice)}</td><td className="px-3 py-2 text-slate-300">{row.views}</td></tr>)}</tbody></table></div>
      </section>

      <section className="rounded-xl border border-white/10 bg-[#0f1729] p-4">
        <p className="mb-3 text-sm font-semibold text-white">Auction Issues</p>
        <div className="overflow-x-auto rounded-xl border border-white/10"><table className="min-w-full text-sm"><thead className="bg-white/10 text-xs uppercase tracking-wide text-slate-300"><tr><th className="px-3 py-2 text-left">Auction</th><th className="px-3 py-2 text-left">Reason</th><th className="px-3 py-2 text-left">Date</th><th className="px-3 py-2 text-left">Impact</th></tr></thead><tbody>{data.issues.map((row, idx) => <tr key={row.auction} className={idx % 2 ? "bg-white/5" : ""}><td className="px-3 py-2 text-slate-200">{row.auction}</td><td className="px-3 py-2 text-slate-300">{row.reason}</td><td className="px-3 py-2 text-slate-300">{formatDateTime(row.date)}</td><td className="px-3 py-2 text-slate-300">{row.impact}</td></tr>)}</tbody></table></div>
        <div className="mt-3 flex justify-end gap-2 text-xs text-slate-300"><button className="rounded-md border border-white/15 px-3 py-1 hover:bg-white/10">Previous</button><button className="rounded-md border border-white/15 px-3 py-1 hover:bg-white/10">Next</button></div>
      </section>

      <ReportToast toasts={toasts} onDismiss={dismiss} />
    </div>
  );
}
