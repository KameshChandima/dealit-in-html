import { ReactNode } from "react";

export function ChartCard({ title, children, actions }: { title: string; children: ReactNode; actions?: ReactNode }) {
  return (
    <section className="rounded-xl border border-white/10 bg-[#0f1729] p-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <p className="text-sm font-semibold text-white">{title}</p>
        {actions}
      </div>
      <div className="h-64 w-full">{children}</div>
    </section>
  );
}
