export function ComplianceChecklist({ items }: { items: Array<{ id: string; label: string; done: boolean; overdue?: boolean }> }) {
  return (
    <div className="space-y-2">
      {items.map((item) => (
        <label key={item.id} className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-sm ${item.overdue ? "border-rose-500/30 bg-rose-500/10" : "border-white/10 bg-white/5"}`}>
          <input type="checkbox" checked={item.done} readOnly />
          <span className={item.done ? "text-slate-300 line-through" : "text-slate-200"}>{item.label}</span>
          {item.overdue && <span className="ml-auto text-xs text-rose-200">Overdue</span>}
        </label>
      ))}
    </div>
  );
}
