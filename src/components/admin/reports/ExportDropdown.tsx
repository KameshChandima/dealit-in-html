"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";

type Option = {
  label: string;
  onClick: () => void;
};

export function ExportDropdown({ label = "Export", options }: { label?: string; options: Option[] }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <button type="button" className="inline-flex items-center gap-2 rounded-lg border border-white/15 px-3 py-2 text-sm hover:bg-white/10" onClick={() => setOpen((x) => !x)}>
        {label} <ChevronDown className="h-4 w-4" />
      </button>
      {open && (
        <div className="absolute right-0 z-30 mt-2 w-44 rounded-lg border border-white/15 bg-[#0f1729] p-1 shadow-lg">
          {options.map((option) => (
            <button key={option.label} type="button" className="block w-full rounded-md px-3 py-2 text-left text-sm text-slate-200 hover:bg-white/10" onClick={() => { option.onClick(); setOpen(false); }}>
              {option.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
