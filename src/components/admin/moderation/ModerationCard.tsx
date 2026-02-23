import { ReactNode } from "react";

export function ModerationCard({ title, value, hint, action, tone = "default" }: { title: string; value: string; hint?: string; action?: ReactNode; tone?: "default" | "alert" | "success" }) {
  const border = tone === "alert" ? "border-rose-500/35" : tone === "success" ? "border-emerald-500/35" : "border-white/10";
  return (
    <article className={`rounded-xl ${border} bg-[#0f1729] p-4`}>
      <p className="text-xs text-slate-400">{title}</p>
      <p className="mt-1 text-xl font-semibold text-white">{value}</p>
      {hint && <p className="mt-1 text-xs text-slate-300">{hint}</p>}
      {action && <div className="mt-3">{action}</div>}
    </article>
  );
}
