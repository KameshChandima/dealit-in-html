"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import useSWR from "swr";
import { generateReport, fetchReportsOverview, deleteReport } from "@/components/admin/reports/api";
import { ReportPageHeader } from "@/components/admin/reports/ReportPageHeader";
import { ReportsSubnav } from "@/components/admin/reports/ReportsSubnav";
import { ExportDropdown } from "@/components/admin/reports/ExportDropdown";
import { ReportToast } from "@/components/admin/reports/ReportToast";
import { useReportToasts } from "@/components/admin/reports/useReportToasts";
import { StatusBadge } from "@/components/admin/reports/StatusBadge";
import { generateReportPayload, simulateReportGeneration } from "@/components/admin/reports/reportGenerator";
import { exportAsCsv, exportAsExcel, exportAsPdf } from "@/components/admin/reports/exportUtils";
import { formatDateTime, formatCurrency } from "@/components/admin/reports/utils";
import { Select } from "@/components/admin/settings/SettingsForm";

export default function ReportsOverviewPage() {
  const { toasts, addToast, dismiss } = useReportToasts();
  const [period, setPeriod] = useState("Last 30 Days");

  const { data, isLoading, mutate } = useSWR("reports-overview", fetchReportsOverview);

  const quickCards = useMemo(() => {
    if (!data) return [];
    const valueOf = (name: string) => data.metrics.find((m) => m.name === name)?.value ?? 0;
    return [
      { key: "User Activity Report", stats: `Logins ${valueOf("Total logins").toLocaleString()} • New ${valueOf("New users").toLocaleString()} • Active ${valueOf("Active users").toLocaleString()}`, type: "UserActivity" as const },
      { key: "Auction Performance Report", stats: `Completed ${valueOf("Auctions completed").toLocaleString()} • Completion 87.4%`, type: "AuctionPerformance" as const },
      { key: "Transaction Report", stats: `Revenue ${formatCurrency(valueOf("Transaction revenue"))} • Tx 14,280`, type: "Transaction" as const },
      { key: "Fraud Detection Report", stats: `Suspicious ${valueOf("Suspicious activities")} • False positives 12`, type: "Fraud" as const },
    ];
  }, [data]);

  async function runGenerate(type: "UserActivity" | "AuctionPerformance" | "Transaction" | "Fraud" | "Custom") {
    const payload = generateReportPayload(type, period, "Admin User");
    const ready = await simulateReportGeneration(payload);
    await generateReport(ready);
    addToast("success", `${ready.name} generated`);
    await mutate();
  }

  if (isLoading || !data) return <div className="rounded-xl border border-white/10 bg-[#0f1729] p-5 text-slate-300">Loading reports overview...</div>;

  return (
    <div>
      <ReportPageHeader
        title="Reports Overview"
        subtitle="Generate, monitor, and export operational reports across the auction platform."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Select value={period} onChange={(event) => setPeriod(event.target.value)} className="min-w-40">
              <option>Today</option><option>Last 7 Days</option><option>Last 30 Days</option><option>Last 90 Days</option><option>Custom</option>
            </Select>
            <ExportDropdown
              label="Export All Reports"
              options={[
                { label: "CSV", onClick: () => exportAsCsv("reports-overview.csv", data.recentReports as unknown as Array<Record<string, unknown>>) },
                { label: "Excel", onClick: () => exportAsExcel("reports-overview.xls", data.recentReports as unknown as Array<Record<string, unknown>>) },
                { label: "PDF", onClick: () => exportAsPdf("Reports Overview", data.recentReports.map((r) => `${r.name} • ${r.status} • ${formatDateTime(r.generatedDate)}`)) },
              ]}
            />
            <button className="rounded-lg bg-cyan-400 px-3 py-2 text-sm font-semibold text-slate-950 hover:bg-cyan-300" onClick={() => void runGenerate("Custom")}>Generate New Report</button>
          </div>
        }
      />
      <ReportsSubnav />

      <section className="mb-5 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        {quickCards.map((card) => (
          <article key={card.key} className="rounded-xl border border-white/10 bg-[#0f1729] p-4">
            <p className="text-sm font-semibold text-white">{card.key}</p>
            <p className="mt-2 text-xs text-slate-300">{card.stats}</p>
            <button className="mt-3 rounded-md border border-cyan-500/40 px-3 py-1.5 text-xs text-cyan-200 hover:bg-cyan-500/15" onClick={() => void runGenerate(card.type)}>
              Generate
            </button>
          </article>
        ))}
      </section>

      <section className="mb-5 rounded-xl border border-white/10 bg-[#0f1729] p-4">
        <div className="mb-3 flex items-center justify-between">
          <p className="text-sm font-semibold text-white">Recent Reports</p>
          <Link href="/admin/reports/scheduled-reports" className="text-xs text-cyan-200 hover:text-cyan-100">Go to Scheduled Reports</Link>
        </div>
        <div className="overflow-x-auto rounded-xl border border-white/10">
          <table className="min-w-full text-sm">
            <thead className="bg-white/10 text-xs uppercase tracking-wide text-slate-300"><tr><th className="px-3 py-2 text-left">Report Name</th><th className="px-3 py-2 text-left">Type</th><th className="px-3 py-2 text-left">Generated Date</th><th className="px-3 py-2 text-left">Generated By</th><th className="px-3 py-2 text-left">Status</th><th className="px-3 py-2 text-left">Download</th><th className="px-3 py-2 text-left">Delete</th></tr></thead>
            <tbody>
              {data.recentReports.slice(0, 15).map((report, index) => (
                <tr key={report.id} className={index % 2 ? "bg-white/5" : ""}>
                  <td className="px-3 py-2 text-slate-200">{report.name}</td>
                  <td className="px-3 py-2 text-slate-300">{report.type}</td>
                  <td className="px-3 py-2 text-slate-300">{formatDateTime(report.generatedDate)}</td>
                  <td className="px-3 py-2 text-slate-300">{report.generatedBy}</td>
                  <td className="px-3 py-2"><StatusBadge status={report.status} /></td>
                  <td className="px-3 py-2"><button className="rounded-md border border-white/20 px-2 py-1 text-xs hover:bg-white/10">Download</button></td>
                  <td className="px-3 py-2"><button className="rounded-md border border-rose-500/40 px-2 py-1 text-xs text-rose-200 hover:bg-rose-500/15" onClick={async () => { await deleteReport(report.id); addToast("success", "Report deleted"); await mutate(); }}>Delete</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mb-5 rounded-xl border border-white/10 bg-[#0f1729] p-4">
        <p className="mb-3 text-sm font-semibold text-white">Popular Report Templates</p>
        <div className="grid gap-2 md:grid-cols-2 xl:grid-cols-4">
          {data.templates.map((template) => (
            <button key={template.id} className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-left text-sm text-slate-200 hover:bg-white/10">
              {template.name}
              <p className="mt-1 text-xs text-slate-400">{template.reportType} • Last used {formatDateTime(template.lastUsed)}</p>
            </button>
          ))}
        </div>
      </section>

      <section className="grid gap-2 rounded-xl border border-white/10 bg-[#0f1729] p-4 sm:grid-cols-2 lg:grid-cols-4">
        <Link href="/admin/reports/user-activity" className="rounded-lg border border-white/10 px-3 py-2 text-sm text-slate-200 hover:bg-white/5">User Activity Reports</Link>
        <Link href="/admin/reports/auction-performance" className="rounded-lg border border-white/10 px-3 py-2 text-sm text-slate-200 hover:bg-white/5">Auction Performance Reports</Link>
        <Link href="/admin/reports/transaction-reports" className="rounded-lg border border-white/10 px-3 py-2 text-sm text-slate-200 hover:bg-white/5">Transaction Reports</Link>
        <Link href="/admin/reports/fraud-detection" className="rounded-lg border border-white/10 px-3 py-2 text-sm text-slate-200 hover:bg-white/5">Fraud Detection</Link>
        <Link href="/admin/reports/custom-reports" className="rounded-lg border border-white/10 px-3 py-2 text-sm text-slate-200 hover:bg-white/5">Custom Reports</Link>
        <Link href="/admin/reports/scheduled-reports" className="rounded-lg border border-white/10 px-3 py-2 text-sm text-slate-200 hover:bg-white/5">Scheduled Reports</Link>
        <Link href="/admin/monitoring/activity-logs" className="rounded-lg border border-white/10 px-3 py-2 text-sm text-slate-200 hover:bg-white/5">Activity Logs</Link>
        <Link href="/admin/monitoring/error-logs" className="rounded-lg border border-white/10 px-3 py-2 text-sm text-slate-200 hover:bg-white/5">Error Logs</Link>
        <Link href="/admin/monitoring/audit-trail" className="rounded-lg border border-white/10 px-3 py-2 text-sm text-slate-200 hover:bg-white/5">Audit Trail</Link>
      </section>

      <ReportToast toasts={toasts} onDismiss={dismiss} />
    </div>
  );
}
