import { AlertTriangle } from "lucide-react";

export function AlertBanner({ title, description, tone = "critical" }: { title: string; description: string; tone?: "critical" | "warning" | "info" }) {
  const classes =
    tone === "critical"
      ? "border-rose-500/40 bg-rose-500/10 text-rose-200"
      : tone === "warning"
        ? "border-amber-500/40 bg-amber-500/10 text-amber-200"
        : "border-cyan-500/40 bg-cyan-500/10 text-cyan-200";

  return (
    <div className={`mb-4 rounded-xl border px-4 py-3 ${classes}`}>
      <div className="flex items-start gap-2">
        <AlertTriangle className="mt-0.5 h-4 w-4" />
        <div>
          <p className="text-sm font-semibold">{title}</p>
          <p className="text-xs opacity-90">{description}</p>
        </div>
      </div>
    </div>
  );
}
