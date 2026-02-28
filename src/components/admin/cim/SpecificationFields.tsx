"use client";

import { Plus, Trash2 } from "lucide-react";

export function SpecificationFields({ value, onChangeAction }: { value: Array<{ key: string; value: string }>; onChangeAction: (next: Array<{ key: string; value: string }>) => void }) {
  return (
    <div className="space-y-2 rounded-xl border border-white/10 p-3">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-300">Specifications</p>
        <button type="button" onClick={() => onChangeAction([...value, { key: "", value: "" }])} className="inline-flex items-center gap-1 rounded border border-white/20 px-2 py-1 text-xs text-slate-200 hover:bg-white/10"><Plus className="h-3.5 w-3.5" /> Add</button>
      </div>
      {value.map((spec, idx) => (
        <div key={idx} className="grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
          <input value={spec.key} onChange={(e) => onChangeAction(value.map((s, i) => i === idx ? { ...s, key: e.target.value } : s))} placeholder="Key" className="rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white" />
          <input value={spec.value} onChange={(e) => onChangeAction(value.map((s, i) => i === idx ? { ...s, value: e.target.value } : s))} placeholder="Value" className="rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white" />
          <button type="button" onClick={() => onChangeAction(value.filter((_, i) => i !== idx))} className="rounded-lg border border-rose-500/30 px-3 py-2 text-rose-200 hover:bg-rose-500/10"><Trash2 className="h-4 w-4" /></button>
        </div>
      ))}
    </div>
  );
}
