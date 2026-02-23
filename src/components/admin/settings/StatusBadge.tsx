import type { Status } from "./types";

type Props = {
  status: Status | "enabled" | "disabled" | "success" | "failed";
};

const styles: Record<Props["status"], string> = {
  active: "border-emerald-500/35 bg-emerald-500/15 text-emerald-300",
  inactive: "border-slate-500/35 bg-slate-500/15 text-slate-300",
  enabled: "border-emerald-500/35 bg-emerald-500/15 text-emerald-300",
  disabled: "border-rose-500/35 bg-rose-500/15 text-rose-300",
  success: "border-cyan-500/35 bg-cyan-500/15 text-cyan-300",
  failed: "border-rose-500/35 bg-rose-500/15 text-rose-300",
};

export function StatusBadge({ status }: Props) {
  return <span className={`rounded-full border px-2 py-0.5 text-xs font-medium capitalize ${styles[status]}`}>{status}</span>;
}
