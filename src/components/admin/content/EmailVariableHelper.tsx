"use client";

export function EmailVariableHelper({
  variables,
  onInsertAction,
}: {
  variables: string[];
  onInsertAction: (value: string) => void;
}) {
  return (
    <aside className="rounded-xl border border-white/10 bg-[#0f1729] p-3">
      <p className="text-sm font-medium text-white">Template Variables</p>
      <p className="mt-1 text-xs text-slate-400">Click to insert variable into subject or body.</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {variables.map((variable) => (
          <button key={variable} type="button" onClick={() => onInsertAction(variable)} className="rounded-md border border-cyan-500/40 px-2 py-1 text-xs text-cyan-200 hover:bg-cyan-500/15">
            {variable}
          </button>
        ))}
      </div>
    </aside>
  );
}
