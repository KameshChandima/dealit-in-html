"use client";

import { useState } from "react";

type Device = "desktop" | "tablet" | "mobile";

export function PreviewPanel({ title, html, liveHref }: { title: string; html: string; liveHref?: string }) {
  const [device, setDevice] = useState<Device>("desktop");

  return (
    <div className="rounded-xl border border-white/10 bg-[#0f1729] p-3">
      <div className="mb-3 flex items-center justify-between gap-2">
        <p className="text-sm font-medium text-white">Preview</p>
        <div className="flex gap-1">
          {(["desktop", "tablet", "mobile"] as Device[]).map((entry) => (
            <button key={entry} type="button" onClick={() => setDevice(entry)} className={`rounded-md px-2 py-1 text-xs ${device === entry ? "bg-cyan-500/20 text-cyan-100" : "text-slate-300 hover:bg-white/10"}`}>
              {entry}
            </button>
          ))}
        </div>
      </div>
      <div className={`mx-auto overflow-hidden rounded-lg border border-white/10 bg-white p-3 text-slate-900 ${device === "desktop" ? "max-w-full" : device === "tablet" ? "max-w-md" : "max-w-xs"}`}>
        <h3 className="mb-2 text-lg font-semibold">{title}</h3>
        <div className="prose prose-sm max-w-none" dangerouslySetInnerHTML={{ __html: html }} />
      </div>
      {liveHref && (
        <a href={liveHref} target="_blank" rel="noreferrer" className="mt-3 inline-block rounded-md border border-cyan-500/40 px-3 py-1.5 text-xs text-cyan-200 hover:bg-cyan-500/15">
          View Live
        </a>
      )}
    </div>
  );
}
