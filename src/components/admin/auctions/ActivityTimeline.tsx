import type { AuctionActivity } from "./types";
import { formatDateTime } from "./utils";

export function ActivityTimeline({ activities }: { activities: AuctionActivity[] }) {
  return (
    <div className="space-y-3">
      {activities.map((item) => (
        <article key={item.id} className="rounded-lg border border-white/10 bg-white/[0.02] p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-medium text-white">{item.action}</p>
            <p className="text-xs text-slate-400">{formatDateTime(item.timestamp)}</p>
          </div>
          <p className="mt-1 text-xs text-cyan-200">By: {item.performedBy}</p>
          <p className="mt-1 text-sm text-slate-300">{item.details}</p>
        </article>
      ))}
    </div>
  );
}
