import { CheckCircle2, CircleSlash, Clock3, Gavel, ListChecks } from "lucide-react";

type Summary = {
  total: number;
  active: number;
  pending: number;
  completed: number;
  canceled: number;
  draft: number;
};

export function AuctionStatsCards({ summary }: { summary: Summary }) {
  const cards = [
    { label: "Total", value: summary.total, icon: <ListChecks className="h-4 w-4 text-cyan-300" />, tone: "border-cyan-500/25 bg-cyan-500/10" },
    { label: "Active", value: summary.active, icon: <Gavel className="h-4 w-4 text-emerald-300" />, tone: "border-emerald-500/25 bg-emerald-500/10" },
    { label: "Pending", value: summary.pending, icon: <Clock3 className="h-4 w-4 text-amber-300" />, tone: "border-amber-500/25 bg-amber-500/10" },
    { label: "Completed", value: summary.completed, icon: <CheckCircle2 className="h-4 w-4 text-sky-300" />, tone: "border-sky-500/25 bg-sky-500/10" },
    { label: "Canceled", value: summary.canceled, icon: <CircleSlash className="h-4 w-4 text-rose-300" />, tone: "border-rose-500/25 bg-rose-500/10" },
  ];

  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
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
