export function AuctionTableSkeleton() {
  return (
    <div className="rounded-2xl border border-white/10 bg-[#0c1426] p-4">
      <div className="mb-3 grid grid-cols-5 gap-2">
        {Array.from({ length: 5 }).map((_, idx) => (
          <div key={idx} className="h-9 animate-pulse rounded bg-white/10" />
        ))}
      </div>
      <div className="space-y-2">
        {Array.from({ length: 10 }).map((_, idx) => (
          <div key={idx} className="h-11 animate-pulse rounded bg-white/[0.07]" />
        ))}
      </div>
    </div>
  );
}
