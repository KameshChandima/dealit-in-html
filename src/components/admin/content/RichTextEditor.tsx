"use client";

import { useMemo } from "react";

type Props = {
  value: string;
  onChangeAction: (value: string) => void;
  placeholder?: string;
  minRows?: number;
};

export function RichTextEditor({ value, onChangeAction, placeholder = "Write content...", minRows = 12 }: Props) {
  const toolbar = useMemo(() => ["Bold", "Italic", "Underline", "H1", "H2", "List", "Link", "Image"], []);

  return (
    <div className="rounded-xl border border-white/10 bg-[#0f1729]">
      <div className="flex flex-wrap gap-2 border-b border-white/10 p-2">
        {toolbar.map((item) => (
          <button key={item} type="button" className="rounded-md border border-white/15 px-2 py-1 text-xs text-slate-300 hover:bg-white/10">{item}</button>
        ))}
        <button type="button" className="ml-auto rounded-md border border-cyan-500/40 px-2 py-1 text-xs text-cyan-200 hover:bg-cyan-500/15">Insert Media</button>
        <button type="button" className="rounded-md border border-white/15 px-2 py-1 text-xs text-slate-300 hover:bg-white/10">Full Screen</button>
      </div>
      <textarea
        value={value}
        onChange={(event) => onChangeAction(event.target.value)}
        placeholder={placeholder}
        rows={minRows}
        className="w-full rounded-b-xl bg-transparent px-3 py-3 text-sm text-slate-100 outline-none"
      />
    </div>
  );
}
