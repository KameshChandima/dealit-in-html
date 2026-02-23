import { severityClass } from "./utils";

export function SeverityBadge({ severity }: { severity: string }) {
  return <span className={`rounded-full border px-2 py-0.5 text-xs font-medium ${severityClass(severity)}`}>{severity}</span>;
}
