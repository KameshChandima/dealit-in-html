import { FolderTree, Layers, ToggleLeft, ToggleRight } from "lucide-react";

export function CategoryStatsCards({
  summary,
}: {
  summary: { total: number; active: number; inactive: number; withParent: number; rootCategories: number };
}) {
  const cards = [
    { label: "Total", value: summary.total, icon: <Layers className="h-4 w-4 text-cyan-300" />, tone: "border-cyan-500/25 bg-cyan-500/10" },
    { label: "Active", value: summary.active, icon: <ToggleRight className="h-4 w-4 text-emerald-300" />, tone: "border-emerald-500/25 bg-emerald-500/10" },
    { label: "Inactive", value: summary.inactive, icon: <ToggleLeft className="h-4 w-4 text-slate-300" />, tone: "border-slate-500/25 bg-slate-500/10" },
    { label: "Subcategories", value: summary.withParent, icon: <FolderTree className="h-4 w-4 text-violet-300" />, tone: "border-violet-500/25 bg-violet-500/10" },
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
