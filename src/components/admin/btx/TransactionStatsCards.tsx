import { CircleDashed, CircleX, Coins, CreditCard, ReceiptText } from "lucide-react";
import { formatCurrencyLkr } from "./utils";

export function TransactionStatsCards({
  summary,
}: {
  summary: { totalTransactions: number; totalAmount: number; completed: number; pending: number; failed: number; refunded: number };
}) {
  const cards = [
    { label: "Transactions", value: summary.totalTransactions.toLocaleString(), icon: <ReceiptText className="h-4 w-4 text-cyan-300" />, tone: "border-cyan-500/25 bg-cyan-500/10" },
    { label: "Total Amount", value: formatCurrencyLkr(summary.totalAmount), icon: <Coins className="h-4 w-4 text-emerald-300" />, tone: "border-emerald-500/25 bg-emerald-500/10" },
    { label: "Completed", value: summary.completed.toLocaleString(), icon: <CreditCard className="h-4 w-4 text-emerald-300" />, tone: "border-emerald-500/25 bg-emerald-500/10" },
    { label: "Pending", value: summary.pending.toLocaleString(), icon: <CircleDashed className="h-4 w-4 text-amber-300" />, tone: "border-amber-500/25 bg-amber-500/10" },
    { label: "Failed", value: summary.failed.toLocaleString(), icon: <CircleX className="h-4 w-4 text-rose-300" />, tone: "border-rose-500/25 bg-rose-500/10" },
  ];

  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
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
