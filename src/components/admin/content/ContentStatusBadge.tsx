import { statusTone } from "./utils";

type Props = { status: string };

const toneClasses: Record<string, string> = {
  green: "border-emerald-500/35 bg-emerald-500/15 text-emerald-300",
  yellow: "border-amber-500/35 bg-amber-500/15 text-amber-300",
  gray: "border-slate-500/35 bg-slate-500/15 text-slate-300",
};

export function ContentStatusBadge({ status }: Props) {
  const tone = statusTone(status);
  return <span className={`rounded-full border px-2 py-0.5 text-xs font-medium ${toneClasses[tone]}`}>{status}</span>;
}
