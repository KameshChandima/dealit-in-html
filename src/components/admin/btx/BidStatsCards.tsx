import { Gavel, Landmark, TrendingUp, XCircle } from "lucide-react";
import { formatCurrencyLkr } from "./utils";

export function BidStatsCards({
  summary,
}: {
  summary: { totalBids: number; totalValue: number; winning: number; outbid: number; canceled: number };
}) {
  const cards = [
    { label: "Total Bids", value: summary.totalBids.toLocaleString(), icon: <Gavel className="h-4 w-4 text-cyan-300" />, tone: "border-cyan-500/25 bg-cyan-500/10" },
    { label: "Total Value", value: formatCurrencyLkr(summary.totalValue), icon: <Landmark className="h-4 w-4 text-emerald-300" />, tone: "border-emerald-500/25 bg-emerald-500/10" },
    { label: "Winning", value: summary.winning.toLocaleString(), icon: <TrendingUp className="h-4 w-4 text-emerald-300" />, tone: "border-emerald-500/25 bg-emerald-500/10" },
    { label: "Outbid", value: summary.outbid.toLocaleString(), icon: <XCircle className="h-4 w-4 text-slate-300" />, tone: "border-slate-500/25 bg-slate-500/10" },
  ];

  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => (
        <article key={card.label} className={`rounded-xl border p-4 ${card.tone}`}>
          <div className="mb-1 flex items-center justify-between text-xs uppercase tracking-wide text-slate-300">
            <span>{card.label}</span>
            {card.icon}
          </div>
          <p className="text-2xl font-semibold text-white">{card.value}</p>
        </article>
      ))}
    </div>
  );
}
