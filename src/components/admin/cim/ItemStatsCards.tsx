import { Archive, Box, EyeOff, ShieldCheck } from "lucide-react";

export function ItemStatsCards({ summary }: { summary: { total: number; active: number; inactive: number; archived: number } }) {
  const cards = [
    { label: "Total Items", value: summary.total, icon: <Box className="h-4 w-4 text-cyan-300" />, tone: "border-cyan-500/25 bg-cyan-500/10" },
    { label: "Active", value: summary.active, icon: <ShieldCheck className="h-4 w-4 text-emerald-300" />, tone: "border-emerald-500/25 bg-emerald-500/10" },
    { label: "Inactive", value: summary.inactive, icon: <EyeOff className="h-4 w-4 text-slate-300" />, tone: "border-slate-500/25 bg-slate-500/10" },
    { label: "Archived", value: summary.archived, icon: <Archive className="h-4 w-4 text-rose-300" />, tone: "border-rose-500/25 bg-rose-500/10" },
  ];

  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => (
        <article key={card.label} className={`rounded-xl border p-4 ${card.tone}`}>
          <div className="mb-1 flex items-center justify-between text-xs uppercase tracking-wide text-slate-300">
            <span>{card.label}</span>
            {card.icon}
          </div>
          <p className="text-2xl font-semibold text-white">{card.value.toLocaleString()}</p>
        </article>
      ))}
    </div>
  );
}
