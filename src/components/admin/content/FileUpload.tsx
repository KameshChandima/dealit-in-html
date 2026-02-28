"use client";

import { useRef, useState } from "react";

type UploadItem = {
  id: string;
  name: string;
  url: string;
  progress: number;
};

export function FileUpload({
  label,
  accept,
  multiple = true,
  onUploadedAction,
}: {
  label: string;
  accept?: string;
  multiple?: boolean;
  onUploadedAction: (files: File[]) => void;
}) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [items, setItems] = useState<UploadItem[]>([]);

  function processFiles(fileList: FileList | null) {
    if (!fileList || !fileList.length) return;
    const files = Array.from(fileList);
    const next = files.map((file) => ({ id: `${file.name}-${Date.now()}`, name: file.name, url: URL.createObjectURL(file), progress: 0 }));
    setItems((prev) => [...next, ...prev]);
    onUploadedAction(files);
    next.forEach((item, index) => {
      let progress = 0;
      const timer = window.setInterval(() => {
        progress += 20;
        setItems((prev) => prev.map((row) => (row.id === item.id ? { ...row, progress: Math.min(100, progress) } : row)));
        if (progress >= 100) window.clearInterval(timer);
      }, 120 + index * 10);
    });
  }

  return (
    <div className="rounded-xl border border-dashed border-cyan-500/40 bg-cyan-500/5 p-4 text-sm">
      <p className="font-medium text-cyan-100">{label}</p>
      <p className="mt-1 text-xs text-slate-300">Drag and drop files, or click to browse. Supported: images, videos, docs.</p>
      <div
        role="button"
        tabIndex={0}
        className="mt-3 grid cursor-pointer place-items-center rounded-lg border border-white/15 bg-[#0f1729] p-6 text-slate-300 hover:bg-white/5"
        onClick={() => inputRef.current?.click()}
        onDrop={(event) => {
          event.preventDefault();
          processFiles(event.dataTransfer.files);
        }}
        onDragOver={(event) => event.preventDefault()}
      >
        Click to upload or drop files here
      </div>
      <input ref={inputRef} type="file" accept={accept} multiple={multiple} className="hidden" onChange={(event) => processFiles(event.target.files)} />

      {items.length > 0 && (
        <div className="mt-3 space-y-2">
          {items.map((item) => (
            <div key={item.id} className="rounded-lg border border-white/10 bg-white/5 p-2">
              <div className="mb-1 flex items-center justify-between text-xs text-slate-300"><span>{item.name}</span><span>{item.progress}%</span></div>
              <div className="h-2 rounded-full bg-white/10"><div className="h-2 rounded-full bg-cyan-400" style={{ width: `${item.progress}%` }} /></div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
