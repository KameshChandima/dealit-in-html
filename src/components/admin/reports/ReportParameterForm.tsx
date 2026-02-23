import { ReactNode } from "react";

export function ReportParameterForm({ title, children, actions }: { title: string; children: ReactNode; actions?: ReactNode }) {
  return (
    <section className="mb-4 rounded-xl border border-white/10 bg-[#0f1729] p-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold text-white">{title}</h2>
        {actions}
      </div>
      {children}
    </section>
  );
}
