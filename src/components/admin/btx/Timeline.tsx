type TimelineEntry = {
  id: string;
  action: string;
  timestamp: string;
  actor?: string;
  details?: string;
  performedBy?: string;
};

export function Timeline({ entries, formatDateTime }: { entries: TimelineEntry[]; formatDateTime: (value: string) => string }) {
  return (
    <div className="space-y-3">
      {entries.map((entry) => (
        <article key={entry.id} className="rounded-lg border border-white/10 bg-white/[0.02] p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-semibold text-white">{entry.action}</p>
            <p className="text-xs text-slate-400">{formatDateTime(entry.timestamp)}</p>
          </div>
          <p className="mt-1 text-xs text-cyan-200">{entry.actor || entry.performedBy || "System"}</p>
          {entry.details ? <p className="mt-1 text-sm text-slate-300">{entry.details}</p> : null}
        </article>
      ))}
    </div>
  );
}
