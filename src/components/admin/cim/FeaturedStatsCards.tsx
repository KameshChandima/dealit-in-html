import { Gem, Shield, Star } from "lucide-react";

export function FeaturedStatsCards({ summary }: { summary: { total: number; bronze: number; silver: number; gold: number } }) {
  const cards = [
    { label: "Total Featured", value: summary.total, icon: <Star className="h-4 w-4 text-cyan-300" />, tone: "border-cyan-500/25 bg-cyan-500/10" },
    { label: "Bronze", value: summary.bronze, icon: <Shield className="h-4 w-4 text-amber-300" />, tone: "border-amber-500/25 bg-amber-500/10" },
    { label: "Silver", value: summary.silver, icon: <Shield className="h-4 w-4 text-slate-200" />, tone: "border-slate-500/25 bg-slate-500/10" },
    { label: "Gold", value: summary.gold, icon: <Gem className="h-4 w-4 text-yellow-300" />, tone: "border-yellow-500/25 bg-yellow-500/10" },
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
