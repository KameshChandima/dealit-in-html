import { daysRemaining } from "./utils";

export function DeadlineIndicator({ deadline }: { deadline: string }) {
  const days = daysRemaining(deadline);
  const tone = days < 0 ? "bg-rose-500/20 text-rose-200" : days < 5 ? "bg-orange-500/20 text-orange-200" : "bg-emerald-500/20 text-emerald-200";
  return <span className={`inline-flex rounded-full px-2 py-0.5 text-xs ${tone}`}>{days < 0 ? `${Math.abs(days)}d overdue` : `${days}d left`}</span>;
}
