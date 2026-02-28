"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import type { MediaFile } from "./types";
import { formatDate, formatFileSize } from "./utils";

type Props = {
  files: MediaFile[];
  selectedIds: string[];
  onToggleSelectAction: (id: string) => void;
  onDeleteAction: (id: string) => void;
  onEditAction: (file: MediaFile) => void;
};

export function MediaLibrary({ files, selectedIds, onToggleSelectAction, onDeleteAction, onEditAction }: Props) {
  const [view, setView] = useState<"grid" | "list">("grid");

  const allSelected = useMemo(() => files.length > 0 && files.every((file) => selectedIds.includes(file.id)), [files, selectedIds]);

  if (view === "list") {
    return (
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <button type="button" className="rounded-md border border-white/15 px-2 py-1 text-xs hover:bg-white/10" onClick={() => setView("grid")}>Grid view</button>
          <label className="text-xs text-slate-300"><input type="checkbox" checked={allSelected} onChange={() => files.forEach((file) => onToggleSelectAction(file.id))} /> Select all</label>
        </div>
        <div className="overflow-x-auto rounded-xl border border-white/10">
          <table className="min-w-full text-sm">
            <thead className="bg-white/10 text-xs uppercase text-slate-300"><tr><th className="px-3 py-2 text-left">Select</th><th className="px-3 py-2 text-left">Name</th><th className="px-3 py-2 text-left">Type</th><th className="px-3 py-2 text-left">Size</th><th className="px-3 py-2 text-left">Uploaded</th><th className="px-3 py-2 text-left">Actions</th></tr></thead>
            <tbody>
              {files.map((file, index) => (
                <tr key={file.id} className={index % 2 ? "bg-white/5" : ""}><td className="px-3 py-2"><input type="checkbox" checked={selectedIds.includes(file.id)} onChange={() => onToggleSelectAction(file.id)} /></td><td className="px-3 py-2 text-slate-200">{file.name}</td><td className="px-3 py-2 text-slate-300">{file.type}</td><td className="px-3 py-2 text-slate-300">{formatFileSize(file.size)}</td><td className="px-3 py-2 text-slate-300">{formatDate(file.uploadDate)}</td><td className="px-3 py-2"><div className="flex gap-2"><button className="rounded-md border border-white/20 px-2 py-1 text-xs hover:bg-white/10" onClick={() => onEditAction(file)}>Edit</button><button className="rounded-md border border-rose-500/40 px-2 py-1 text-xs text-rose-200 hover:bg-rose-500/15" onClick={() => onDeleteAction(file.id)}>Delete</button></div></td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <button type="button" className="rounded-md border border-white/15 px-2 py-1 text-xs hover:bg-white/10" onClick={() => setView("list")}>List view</button>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {files.map((file) => (
          <article key={file.id} className="group rounded-xl border border-white/10 bg-[#0f1729] p-2">
            <div className="relative overflow-hidden rounded-lg bg-white/5">
              {file.type === "Image" ? (
                <Image
                  src={file.url}
                  alt={file.name}
                  width={480}
                  height={112}
                  className="h-28 w-full object-cover"
                  priority={false}
                  loading="lazy"
                />
              ) : <div className="grid h-28 place-items-center text-xs text-slate-300">{file.type}</div>}
              <div className="absolute inset-0 hidden items-center justify-center gap-1 bg-black/60 group-hover:flex">
                <button type="button" className="rounded-md border border-white/20 px-2 py-1 text-xs text-white hover:bg-white/10" onClick={() => onEditAction(file)}>View</button>
                <button type="button" className="rounded-md border border-rose-500/40 px-2 py-1 text-xs text-rose-200 hover:bg-rose-500/15" onClick={() => onDeleteAction(file.id)}>Delete</button>
              </div>
            </div>
            <label className="mt-2 flex items-center gap-2 text-xs text-slate-300"><input type="checkbox" checked={selectedIds.includes(file.id)} onChange={() => onToggleSelectAction(file.id)} /> {file.name}</label>
            <p className="text-[11px] text-slate-400">{formatFileSize(file.size)} • {formatDate(file.uploadDate)}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
