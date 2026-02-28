"use client";

import { useMemo } from "react";
import useSWR from "swr";
import { ReportBuilder } from "@/components/admin/reports/ReportBuilder";
import { ReportPageHeader } from "@/components/admin/reports/ReportPageHeader";
import { ReportsSubnav } from "@/components/admin/reports/ReportsSubnav";
import { ReportToast } from "@/components/admin/reports/ReportToast";
import { useReportToasts } from "@/components/admin/reports/useReportToasts";
import {
  fetchCustomReportTemplates,
  fetchRecentReports,
  generateReport,
  saveCustomReportTemplate,
} from "@/components/admin/reports/api";
import { exportAsCsv, exportAsExcel, exportAsPdf } from "@/components/admin/reports/exportUtils";
import { formatDateTime } from "@/components/admin/reports/utils";
import { generateReportPayload, simulateReportGeneration } from "@/components/admin/reports/reportGenerator";
import type { ReportType } from "@/components/admin/reports/types";

export default function CustomReportsPage() {
  const { toasts, addToast, dismiss } = useReportToasts();
  const { data: templates, mutate: mutateTemplates } = useSWR("custom-report-templates", fetchCustomReportTemplates);
  const { data: recent, mutate: mutateRecent } = useSWR("custom-recent-reports", fetchRecentReports);

  const customReports = useMemo(() => (recent ?? []).filter((row) => row.type === "Custom").slice(0, 12), [recent]);

  async function handleGenerate(
    payload: {
      reportType: ReportType;
      from: string;
      to: string;
      category: string;
      status: string;
      format: "PDF" | "Excel" | "CSV" | "HTML";
      frequency: "One-time" | "Daily" | "Weekly" | "Monthly";
      recipients: string;
      name: string;
    },
    schedule: boolean,
  ) {
    const report = generateReportPayload(payload.reportType, `${payload.from} to ${payload.to}`, "Admin User");
    const finalized = await simulateReportGeneration({
      ...report,
      type: "Custom",
      name: payload.name.trim() || report.name,
      format: payload.format,
      parameters: {
        ...report.parameters,
        from: payload.from,
        to: payload.to,
        category: payload.category,
        status: payload.status,
        frequency: payload.frequency,
        recipients: payload.recipients,
      },
    });
    await generateReport(finalized);
    await mutateRecent();
    addToast("success", schedule ? "Report scheduled/generation queued" : "Custom report generated");
  }

  async function handleSaveTemplate(payload: {
    name: string;
    reportType: ReportType;
    metrics: string[];
  }) {
    await saveCustomReportTemplate({
      id: "",
      name: payload.name.trim() || `Template ${new Date().toLocaleDateString()}`,
      reportType: payload.reportType,
      metrics: payload.metrics,
      createdDate: new Date().toISOString(),
      lastUsed: new Date().toISOString(),
    });
    await mutateTemplates();
    addToast("success", "Template saved");
  }

  if (!templates || !recent) {
    return <div className="rounded-xl border border-white/10 bg-[#0f1729] p-5 text-slate-300">Loading custom reports...</div>;
  }

  return (
    <div>
      <ReportPageHeader
        title="Custom Reports"
        subtitle="Build ad-hoc reports, save reusable templates, and export generated outputs."
      />
      <ReportsSubnav />

      <ReportBuilder onGenerateAction={handleGenerate} onSaveTemplateAction={handleSaveTemplate} />

      <section className="mt-5 rounded-xl border border-white/10 bg-[#0f1729] p-4">
        <p className="mb-3 text-sm font-semibold text-white">Saved Templates</p>
        <div className="overflow-x-auto rounded-xl border border-white/10">
          <table className="min-w-full text-sm">
            <thead className="bg-white/10 text-xs uppercase tracking-wide text-slate-300">
              <tr>
                <th className="px-3 py-2 text-left">Template Name</th>
                <th className="px-3 py-2 text-left">Report Type</th>
                <th className="px-3 py-2 text-left">Created Date</th>
                <th className="px-3 py-2 text-left">Last Used</th>
                <th className="px-3 py-2 text-left">Actions</th>
              </tr>
            </thead>
            <tbody>
              {templates.map((row, index) => (
                <tr key={row.id} className={index % 2 ? "bg-white/5" : ""}>
                  <td className="px-3 py-2 text-slate-200">{row.name}</td>
                  <td className="px-3 py-2 text-slate-300">{row.reportType}</td>
                  <td className="px-3 py-2 text-slate-300">{formatDateTime(row.createdDate)}</td>
                  <td className="px-3 py-2 text-slate-300">{formatDateTime(row.lastUsed)}</td>
                  <td className="px-3 py-2">
                    <div className="flex flex-wrap gap-1">
                      <button
                        className="rounded-md border border-cyan-500/40 px-2 py-1 text-xs text-cyan-200 hover:bg-cyan-500/15"
                        onClick={() => addToast("info", `Template ${row.name} selected in builder`)}
                      >
                        Use Template
                      </button>
                      <button className="rounded-md border border-white/20 px-2 py-1 text-xs hover:bg-white/10">Edit</button>
                      <button className="rounded-md border border-white/20 px-2 py-1 text-xs hover:bg-white/10">Duplicate</button>
                      <button className="rounded-md border border-rose-500/40 px-2 py-1 text-xs text-rose-200 hover:bg-rose-500/15">Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-5 rounded-xl border border-white/10 bg-[#0f1729] p-4">
        <p className="mb-3 text-sm font-semibold text-white">Recently Generated Custom Reports</p>
        <div className="overflow-x-auto rounded-xl border border-white/10">
          <table className="min-w-full text-sm">
            <thead className="bg-white/10 text-xs uppercase tracking-wide text-slate-300">
              <tr>
                <th className="px-3 py-2 text-left">Name</th>
                <th className="px-3 py-2 text-left">Generated</th>
                <th className="px-3 py-2 text-left">By</th>
                <th className="px-3 py-2 text-left">Status</th>
                <th className="px-3 py-2 text-left">Actions</th>
              </tr>
            </thead>
            <tbody>
              {customReports.map((row, index) => (
                <tr key={row.id} className={index % 2 ? "bg-white/5" : ""}>
                  <td className="px-3 py-2 text-slate-200">{row.name}</td>
                  <td className="px-3 py-2 text-slate-300">{formatDateTime(row.generatedDate)}</td>
                  <td className="px-3 py-2 text-slate-300">{row.generatedBy}</td>
                  <td className="px-3 py-2 text-slate-300">{row.status}</td>
                  <td className="px-3 py-2">
                    <div className="flex flex-wrap gap-1">
                      <button
                        className="rounded-md border border-white/20 px-2 py-1 text-xs hover:bg-white/10"
                        onClick={() => exportAsCsv(`${row.name}.csv`, row.data as Array<Record<string, unknown>>)}
                      >
                        Download CSV
                      </button>
                      <button
                        className="rounded-md border border-white/20 px-2 py-1 text-xs hover:bg-white/10"
                        onClick={() => exportAsExcel(`${row.name}.xls`, row.data as Array<Record<string, unknown>>)}
                      >
                        Download Excel
                      </button>
                      <button
                        className="rounded-md border border-white/20 px-2 py-1 text-xs hover:bg-white/10"
                        onClick={() => exportAsPdf(row.name, row.data.map((entry) => JSON.stringify(entry)))}
                      >
                        Download PDF
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <ReportToast toasts={toasts} onDismiss={dismiss} />
    </div>
  );
}
