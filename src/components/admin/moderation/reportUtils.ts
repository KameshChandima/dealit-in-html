import { toCsv } from "./utils";

export function generateComplianceReport(title: string, sections: string[]) {
  const content = [`# ${title}`, "", ...sections.map((s, i) => `${i + 1}. ${s}`)].join("\n");
  return { fileName: `${title.toLowerCase().replace(/\s+/g, "-")}.txt`, content };
}

export function exportRowsAsCsv(fileName: string, rows: Array<Record<string, unknown>>) {
  const blob = new Blob([toCsv(rows)], { type: "text/csv;charset=utf-8;" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(link.href);
}

export function exportReportAsPdf(title: string, lines: string[]) {
  const text = [`${title}\n`, ...lines].join("\n");
  const blob = new Blob([text], { type: "application/pdf" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = `${title.toLowerCase().replace(/\s+/g, "-")}.pdf`;
  link.click();
  URL.revokeObjectURL(link.href);
}
