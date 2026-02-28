"use client";

import { useMemo, useState } from "react";
import useSWR from "swr";
import {
  deleteScheduledReport,
  fetchScheduledReports,
  fetchScheduledRuns,
  runScheduledReportNow,
  updateScheduledReport,
} from "@/components/admin/reports/api";
import { Modal } from "@/components/admin/settings/Modal";
import { Input, Select } from "@/components/admin/settings/SettingsForm";
import { ReportPageHeader } from "@/components/admin/reports/ReportPageHeader";
import { ReportsSubnav } from "@/components/admin/reports/ReportsSubnav";
import { ReportToast } from "@/components/admin/reports/ReportToast";
import { useReportToasts } from "@/components/admin/reports/useReportToasts";
import { StatusBadge } from "@/components/admin/reports/StatusBadge";
import { formatDateTime } from "@/components/admin/reports/utils";

export default function ScheduledReportsPage() {
  const { toasts, addToast, dismiss } = useReportToasts();
  const [filters, setFilters] = useState({ search: "", status: "All", category: "All", page: 1 });
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [editFrequency, setEditFrequency] = useState<"One-time" | "Daily" | "Weekly" | "Monthly">("Daily");
  const [editNextRun, setEditNextRun] = useState(new Date().toISOString().slice(0, 16));
  const [editRecipients, setEditRecipients] = useState("admin@dealit.io");

  const { data, mutate } = useSWR(["scheduled-reports", filters], () =>
    fetchScheduledReports(filters, {
      page: filters.page,
      limit: 10,
      sortBy: "nextRun",
      sortDirection: "asc",
    }),
  );

  const { data: runs, mutate: mutateRuns } = useSWR(
    selectedId ? ["scheduled-runs", selectedId] : null,
    () => fetchScheduledRuns(selectedId ?? ""),
  );

  const selectedReport = useMemo(() => data?.rows.find((row) => row.id === selectedId) ?? null, [data, selectedId]);

  function openEdit(id: string) {
    const report = data?.rows.find((row) => row.id === id);
    if (!report) return;
    setSelectedId(id);
    setEditFrequency(report.frequency);
    setEditNextRun(report.nextRun.slice(0, 16));
    setEditRecipients(report.emailRecipients.join(", "));
  }

  if (!data) {
    return <div className="rounded-xl border border-white/10 bg-[#0f1729] p-5 text-slate-300">Loading scheduled reports...</div>;
  }

  return (
    <div>
      <ReportPageHeader
        title="Scheduled Reports"
        subtitle="Manage recurring report delivery, run reports on-demand, and inspect historical runs."
      />
      <ReportsSubnav />

      <section className="mb-4 rounded-xl border border-white/10 bg-[#0f1729] p-4">
        <div className="grid gap-3 md:grid-cols-4">
          <label className="text-xs text-slate-300">
            Search
            <Input
              value={filters.search}
              onChange={(event) => setFilters((prev) => ({ ...prev, search: event.target.value, page: 1 }))}
              placeholder="Name or report type"
            />
          </label>
          <label className="text-xs text-slate-300">
            Status
            <Select value={filters.status} onChange={(event) => setFilters((prev) => ({ ...prev, status: event.target.value, page: 1 }))}>
              <option>All</option>
              <option>Active</option>
              <option>Paused</option>
            </Select>
          </label>
          <label className="text-xs text-slate-300">
            Type
            <Select value={filters.category} onChange={(event) => setFilters((prev) => ({ ...prev, category: event.target.value, page: 1 }))}>
              <option>All</option>
              <option>UserActivity</option>
              <option>AuctionPerformance</option>
              <option>Transaction</option>
              <option>Fraud</option>
              <option>Custom</option>
            </Select>
          </label>
          <div className="flex items-end">
            <button
              type="button"
              className="w-full rounded-lg border border-white/15 px-3 py-2 text-sm hover:bg-white/10"
              onClick={() => setFilters({ search: "", status: "All", category: "All", page: 1 })}
            >
              Reset
            </button>
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-white/10 bg-[#0f1729] p-4">
        <div className="overflow-x-auto rounded-xl border border-white/10">
          <table className="min-w-full text-sm">
            <thead className="bg-white/10 text-xs uppercase tracking-wide text-slate-300">
              <tr>
                <th className="px-3 py-2 text-left">Report Name</th>
                <th className="px-3 py-2 text-left">Type</th>
                <th className="px-3 py-2 text-left">Frequency</th>
                <th className="px-3 py-2 text-left">Next Run</th>
                <th className="px-3 py-2 text-left">Email Recipients</th>
                <th className="px-3 py-2 text-left">Status</th>
                <th className="px-3 py-2 text-left">Last Run</th>
                <th className="px-3 py-2 text-left">Actions</th>
              </tr>
            </thead>
            <tbody>
              {data.rows.map((row, index) => (
                <tr key={row.id} className={index % 2 ? "bg-white/5" : ""}>
                  <td className="px-3 py-2 text-slate-200">{row.name}</td>
                  <td className="px-3 py-2 text-slate-300">{row.type}</td>
                  <td className="px-3 py-2 text-slate-300">{row.frequency}</td>
                  <td className="px-3 py-2 text-slate-300">{formatDateTime(row.nextRun)}</td>
                  <td className="px-3 py-2 text-slate-300">{row.emailRecipients.join(", ")}</td>
                  <td className="px-3 py-2"><StatusBadge status={row.status} /></td>
                  <td className="px-3 py-2 text-slate-300">{row.lastRunDate ? formatDateTime(row.lastRunDate) : "-"}</td>
                  <td className="px-3 py-2">
                    <div className="flex flex-wrap gap-1">
                      <button className="rounded-md border border-white/20 px-2 py-1 text-xs hover:bg-white/10" onClick={() => openEdit(row.id)}>
                        View Details
                      </button>
                      <button className="rounded-md border border-white/20 px-2 py-1 text-xs hover:bg-white/10" onClick={() => openEdit(row.id)}>
                        Edit
                      </button>
                      <button
                        className="rounded-md border border-cyan-500/40 px-2 py-1 text-xs text-cyan-200 hover:bg-cyan-500/15"
                        onClick={async () => {
                          await runScheduledReportNow(row.id);
                          await mutateRuns();
                          addToast("success", `${row.name} executed`);
                        }}
                      >
                        Run Now
                      </button>
                      <button
                        className="rounded-md border border-amber-500/40 px-2 py-1 text-xs text-amber-200 hover:bg-amber-500/15"
                        onClick={async () => {
                          await updateScheduledReport(row.id, { status: row.status === "Active" ? "Paused" : "Active" });
                          await mutate();
                          addToast("success", `${row.name} status updated`);
                        }}
                      >
                        {row.status === "Active" ? "Pause" : "Resume"}
                      </button>
                      <button
                        className="rounded-md border border-rose-500/40 px-2 py-1 text-xs text-rose-200 hover:bg-rose-500/15"
                        onClick={async () => {
                          await deleteScheduledReport(row.id);
                          await mutate();
                          addToast("success", "Scheduled report deleted");
                        }}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-3 flex items-center justify-between text-xs text-slate-300">
          <span>
            Showing page {data.page} of {data.totalPages} ({data.total} total)
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              className="rounded-md border border-white/15 px-3 py-1 hover:bg-white/10 disabled:opacity-40"
              disabled={data.page <= 1}
              onClick={() => setFilters((prev) => ({ ...prev, page: prev.page - 1 }))}
            >
              Previous
            </button>
            <button
              type="button"
              className="rounded-md border border-white/15 px-3 py-1 hover:bg-white/10 disabled:opacity-40"
              disabled={data.page >= data.totalPages}
              onClick={() => setFilters((prev) => ({ ...prev, page: prev.page + 1 }))}
            >
              Next
            </button>
          </div>
        </div>
      </section>

      <Modal open={Boolean(selectedId)} title="Edit Scheduled Report" onCloseAction={() => setSelectedId(null)}>
        {selectedReport ? (
          <div className="space-y-3">
            <div className="rounded-lg border border-white/10 bg-white/5 p-3 text-sm text-slate-300">
              <p>
                <span className="text-slate-400">Report:</span> {selectedReport.name}
              </p>
              <p>
                <span className="text-slate-400">Type:</span> {selectedReport.type}
              </p>
            </div>

            <label className="text-sm text-slate-200">
              Frequency
              <Select value={editFrequency} onChange={(event) => setEditFrequency(event.target.value as typeof editFrequency)}>
                <option>One-time</option>
                <option>Daily</option>
                <option>Weekly</option>
                <option>Monthly</option>
              </Select>
            </label>
            <label className="text-sm text-slate-200">
              Run Time
              <Input type="datetime-local" value={editNextRun} onChange={(event) => setEditNextRun(event.target.value)} />
            </label>
            <label className="text-sm text-slate-200">
              Timezone
              <Select defaultValue="UTC">
                <option value="UTC">UTC</option>
                <option value="America/New_York">America/New_York</option>
                <option value="America/Chicago">America/Chicago</option>
                <option value="America/Los_Angeles">America/Los_Angeles</option>
              </Select>
            </label>
            <label className="text-sm text-slate-200">
              Email Recipients
              <Input value={editRecipients} onChange={(event) => setEditRecipients(event.target.value)} />
            </label>

            <button
              type="button"
              className="rounded-lg bg-cyan-400 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-cyan-300"
              onClick={async () => {
                await updateScheduledReport(selectedReport.id, {
                  frequency: editFrequency,
                  nextRun: new Date(editNextRun).toISOString(),
                  emailRecipients: editRecipients
                    .split(",")
                    .map((x) => x.trim())
                    .filter(Boolean),
                });
                await mutate();
                setSelectedId(null);
                addToast("success", "Schedule updated");
              }}
            >
              Save
            </button>

            <div>
              <p className="mb-2 text-sm font-semibold text-white">Previous Runs</p>
              <div className="max-h-48 overflow-y-auto rounded-lg border border-white/10">
                <table className="min-w-full text-xs">
                  <thead className="bg-white/10 text-slate-300">
                    <tr>
                      <th className="px-2 py-2 text-left">Run At</th>
                      <th className="px-2 py-2 text-left">Status</th>
                      <th className="px-2 py-2 text-left">Output</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(runs ?? []).map((run, index) => (
                      <tr key={run.id} className={index % 2 ? "bg-white/5" : ""}>
                        <td className="px-2 py-2 text-slate-300">{formatDateTime(run.runAt)}</td>
                        <td className="px-2 py-2 text-slate-300">{run.status}</td>
                        <td className="px-2 py-2 text-cyan-200">{run.outputFile ?? "-"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        ) : null}
      </Modal>

      <ReportToast toasts={toasts} onDismiss={dismiss} />
    </div>
  );
}
