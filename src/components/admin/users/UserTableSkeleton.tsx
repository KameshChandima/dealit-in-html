export function UserTableSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#0c1426] p-4">
      <div className="mb-4 grid grid-cols-4 gap-3">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="h-10 animate-pulse rounded-lg bg-white/10" />
        ))}
      </div>
      <div className="space-y-2">
        {Array.from({ length: 9 }).map((_, index) => (
          <div key={index} className="h-12 animate-pulse rounded-lg bg-white/[0.06]" />
        ))}
      </div>
    </div>
  );
}
