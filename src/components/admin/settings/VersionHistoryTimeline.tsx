import type { SettingVersion } from "./types";
import { formatDateTime } from "./utils";

type Props = {
  items: SettingVersion[];
};

export function VersionHistoryTimeline({ items }: Props) {
  return (
    <ol className="space-y-3">
      {items.map((item) => (
        <li key={`${item.version}-${item.effectiveDate}`} className="flex gap-3">
          <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-cyan-300" />
          <div className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm">
            <p className="font-medium text-white">{item.version} • {formatDateTime(item.effectiveDate)}</p>
            <p className="text-xs text-slate-400">By {item.changedBy}</p>
            <p className="mt-1 text-xs text-slate-300">{item.previousValues}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
