"use client";

import { ChangeEvent } from "react";
import Image from "next/image";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";

type Props = {
  primaryImage: string;
  additionalImages: string[];
  onPrimaryChangeAction: (value: string) => void;
  onAdditionalChangeAction: (value: string[]) => void;
  error?: string;
};

const BLUR_DATA_URL =
  "data:image/gif;base64,R0lGODlhAQABAAAAACwAAAAAAQABAAA=";

function readFiles(files: FileList | null) {
  if (!files || files.length === 0) return Promise.resolve<string[]>([]);
  return Promise.all(Array.from(files).map((file) => new Promise<string>((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve(typeof reader.result === "string" ? reader.result : "");
    reader.readAsDataURL(file);
  })));
}

export function ImageUploadField({ primaryImage, additionalImages, onPrimaryChangeAction, onAdditionalChangeAction, error }: Props) {
  async function onPrimaryFile(event: ChangeEvent<HTMLInputElement>) {
    const [url] = await readFiles(event.target.files);
    if (url) onPrimaryChangeAction(url);
    event.target.value = "";
  }

  async function onAdditionalFile(event: ChangeEvent<HTMLInputElement>) {
    const urls = await readFiles(event.target.files);
    onAdditionalChangeAction([...additionalImages, ...urls].slice(0, 10));
    event.target.value = "";
  }

  function move(index: number, direction: -1 | 1) {
    const next = [...additionalImages];
    const target = index + direction;
    if (target < 0 || target >= next.length) return;
    const tmp = next[index];
    next[index] = next[target];
    next[target] = tmp;
    onAdditionalChangeAction(next);
  }

  return (
    <div className="space-y-3 rounded-xl border border-white/10 p-3">
      <div>
        <p className="text-sm text-slate-300">Primary Image *</p>
        <div className="mt-2 flex items-center gap-3">
          <div className="h-20 w-28 overflow-hidden rounded-lg border border-white/20 bg-black/20">
            {primaryImage ? (
              <Image
                src={primaryImage}
                alt="Primary"
                width={112}
                height={80}
                className="h-full w-full object-cover"
                priority={false}
                loading="lazy"
                placeholder="blur"
                blurDataURL={BLUR_DATA_URL}
              />
            ) : <div className="grid h-full w-full place-items-center text-xs text-slate-500">No image</div>}
          </div>
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-white/20 px-3 py-2 text-sm text-slate-200 hover:bg-white/10">
            <Plus className="h-4 w-4" /> Upload
            <input type="file" accept="image/*" className="hidden" onChange={onPrimaryFile} />
          </label>
        </div>
      </div>

      <div>
        <p className="text-sm text-slate-300">Additional Images (max 10)</p>
        <label className="mt-2 inline-flex cursor-pointer items-center gap-2 rounded-lg border border-white/20 px-3 py-2 text-sm text-slate-200 hover:bg-white/10">
          <Plus className="h-4 w-4" /> Add Images
          <input type="file" accept="image/*" multiple className="hidden" onChange={onAdditionalFile} />
        </label>

        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          {additionalImages.map((img, idx) => (
            <div key={`${img}-${idx}`} className="flex items-center gap-2 rounded-lg border border-white/10 p-2">
              <Image
                src={img}
                alt={`Additional ${idx + 1}`}
                width={80}
                height={56}
                className="h-14 w-20 rounded-md object-cover"
                priority={false}
                loading="lazy"
              />
              <div className="flex gap-1">
                <button type="button" onClick={() => move(idx, -1)} className="rounded border border-white/20 p-1 text-slate-300 hover:bg-white/10"><ArrowUp className="h-3.5 w-3.5" /></button>
                <button type="button" onClick={() => move(idx, 1)} className="rounded border border-white/20 p-1 text-slate-300 hover:bg-white/10"><ArrowDown className="h-3.5 w-3.5" /></button>
                <button type="button" onClick={() => onAdditionalChangeAction(additionalImages.filter((_, i) => i !== idx))} className="rounded border border-rose-500/30 p-1 text-rose-200 hover:bg-rose-500/10"><Trash2 className="h-3.5 w-3.5" /></button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {error ? <p className="text-xs text-rose-300">{error}</p> : null}
    </div>
  );
}
