export function ViolationBadge({ type }: { type: string }) {
  const cls = type === "Ban" ? "border-rose-500/40 bg-rose-500/15 text-rose-200" : type === "Suspension" ? "border-orange-500/40 bg-orange-500/15 text-orange-200" : "border-amber-500/40 bg-amber-500/15 text-amber-200";
  return <span className={`inline-flex rounded-full border px-2 py-0.5 text-xs ${cls}`}>{type}</span>;
}
