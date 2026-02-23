import { convertToCsv } from "./utils";

export function downloadBlob(filename: string, content: BlobPart, type: string) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

export function exportAsCsv(filename: string, rows: Array<Record<string, unknown>>) {
  const csv = convertToCsv(rows);
  downloadBlob(filename, csv, "text/csv;charset=utf-8");
}

export function exportAsExcel(filename: string, rows: Array<Record<string, unknown>>) {
  const csv = convertToCsv(rows);
  downloadBlob(filename, csv, "application/vnd.ms-excel");
}

export function exportAsPdf(title: string, lines: string[]) {
  const popup = window.open("", "_blank", "width=980,height=760");
  if (!popup) return;
  popup.document.write(`
    <html>
      <head>
        <title>${title}</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 24px; color: #0f172a; }
          h1 { margin-bottom: 14px; }
          p { margin: 0 0 8px; }
        </style>
      </head>
      <body>
        <h1>${title}</h1>
        ${lines.map((line) => `<p>${line}</p>`).join("")}
      </body>
    </html>
  `);
  popup.document.close();
  popup.focus();
  popup.print();
}

export async function emailReport(reportName: string, recipients: string[]) {
  await new Promise((resolve) => setTimeout(resolve, 350));
  return `Report ${reportName} queued for email delivery to ${recipients.join(", ")}`;
}
