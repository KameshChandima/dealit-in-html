import type { Report, ReportType } from "./types";

export function buildReportName(type: ReportType, period: string) {
  const stamp = new Date().toISOString().slice(0, 10);
  return `${type} Report (${period}) - ${stamp}`;
}

export function generateReportPayload(type: ReportType, period: string, generatedBy: string): Report {
  const now = new Date().toISOString();
  return {
    id: `gen-${Date.now()}`,
    name: buildReportName(type, period),
    type,
    parameters: { period },
    generatedDate: now,
    generatedBy,
    status: "Processing",
    format: "PDF",
    data: [{ metric: "sample", value: 100 }],
  };
}

export async function simulateReportGeneration(report: Report) {
  await new Promise((resolve) => setTimeout(resolve, 650));
  return {
    ...report,
    status: "Ready" as const,
    data: [
      { metric: "Total", value: 1200 },
      { metric: "Growth", value: 9.2 },
    ],
  };
}
