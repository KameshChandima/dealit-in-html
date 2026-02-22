import type { AuctionBidHistory } from "./types";
import { formatCurrencyLkr, formatDateTime } from "./utils";

export function BidHistoryTable({ bids }: { bids: AuctionBidHistory[] }) {
  return (
    <div className="overflow-auto rounded-xl border border-white/10">
      <table className="w-full min-w-[680px] text-left text-sm">
        <thead className="bg-white/[0.03] text-xs uppercase tracking-wide text-slate-400">
          <tr>
            <th className="px-3 py-2">Bid #</th>
            <th className="px-3 py-2">Bidder Name</th>
            <th className="px-3 py-2">Bid Amount</th>
            <th className="px-3 py-2">Bid Time</th>
            <th className="px-3 py-2">Status</th>
          </tr>
        </thead>
        <tbody>
          {bids.map((bid, index) => (
            <tr key={bid.id} className="border-t border-white/5">
              <td className="px-3 py-2 text-slate-300">{index + 1}</td>
              <td className="px-3 py-2 text-white">{bid.bidderName}</td>
              <td className="px-3 py-2 text-slate-300">{formatCurrencyLkr(bid.amount)}</td>
              <td className="px-3 py-2 text-slate-300">{formatDateTime(bid.timestamp)}</td>
              <td className="px-3 py-2">
                <span className={`rounded-full px-2 py-0.5 text-xs ${bid.status === "winning" ? "bg-emerald-500/15 text-emerald-200" : "bg-slate-500/20 text-slate-200"}`}>
                  {bid.status === "winning" ? "Winning" : "Outbid"}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
