import type { AmountBreakdown as AmountBreakdownType } from "./types";
import { formatCurrencyLkr } from "./utils";

export function AmountBreakdown({ breakdown }: { breakdown: AmountBreakdownType }) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
      <h3 className="mb-3 text-sm font-semibold text-white">Amount Breakdown</h3>
      <div className="space-y-2 text-sm">
        <Row label="Item price" value={breakdown.itemPrice} />
        <Row label="Shipping" value={breakdown.shippingCost} />
        <Row label="Tax" value={breakdown.tax} />
        <Row label="Buyer's premium" value={breakdown.buyersPremium} />
        <div className="mt-2 border-t border-white/10 pt-2">
          <Row label="Total" value={breakdown.total} bold />
        </div>
      </div>
    </div>
  );
}

function Row({ label, value, bold = false }: { label: string; value: number; bold?: boolean }) {
  return (
    <p className="flex items-center justify-between">
      <span className="text-slate-400">{label}</span>
      <span className={bold ? "font-semibold text-white" : "text-slate-200"}>{formatCurrencyLkr(value)}</span>
    </p>
  );
}
