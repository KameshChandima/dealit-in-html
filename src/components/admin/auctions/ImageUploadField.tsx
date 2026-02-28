"use client";

import { ChangeEvent } from "react";
import Image from "next/image";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";

type ImageUploadFieldProps = {
  primaryImage: string;
  additionalImages: string[];
  onChangePrimaryAction: (url: string) => void;
  onChangeAdditionalAction: (images: string[]) => void;
  error?: string;
};

const BLUR_DATA_URL =
  "data:image/gif;base64,R0lGODlhAQABAAAAACwAAAAAAQABAAA=";

function readFilesAsDataUrls(files: FileList | null) {
  if (!files || files.length === 0) return Promise.resolve<string[]>([]);
  return Promise.all(
    Array.from(files).map(
      (file) =>
        new Promise<string>((resolve) => {
          const reader = new FileReader();
          reader.onload = () => resolve(typeof reader.result === "string" ? reader.result : "");
          reader.readAsDataURL(file);
        }),
    ),
  );
}

export function ImageUploadField({
  primaryImage,
  additionalImages,
  onChangePrimaryAction,
  onChangeAdditionalAction,
  error,
}: ImageUploadFieldProps) {
  async function onPrimaryFile(event: ChangeEvent<HTMLInputElement>) {
    const [url] = await readFilesAsDataUrls(event.target.files);
    if (url) onChangePrimaryAction(url);
    event.target.value = "";
  }

  async function onAdditionalFiles(event: ChangeEvent<HTMLInputElement>) {
    const urls = await readFilesAsDataUrls(event.target.files);
    if (urls.length === 0) return;
    onChangeAdditionalAction([...additionalImages, ...urls].slice(0, 5));
    event.target.value = "";
  }

  function move(index: number, dir: -1 | 1) {
    const next = [...additionalImages];
    const target = index + dir;
    if (target < 0 || target >= next.length) return;
    const tmp = next[index];
    next[index] = next[target];
    next[target] = tmp;
    onChangeAdditionalAction(next);
  }

  function remove(index: number) {
    onChangeAdditionalAction(additionalImages.filter((_, idx) => idx !== index));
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
            ) : (
              <div className="grid h-full w-full place-items-center text-xs text-slate-500">No image</div>
            )}
          </div>
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-white/20 px-3 py-2 text-sm text-slate-200 hover:bg-white/10">
            <Plus className="h-4 w-4" /> Upload
            <input type="file" accept="image/*" onChange={onPrimaryFile} className="hidden" />
          </label>
        </div>
      </div>

      <div>
        <p className="text-sm text-slate-300">Additional Images (max 5)</p>
        <label className="mt-2 inline-flex cursor-pointer items-center gap-2 rounded-lg border border-white/20 px-3 py-2 text-sm text-slate-200 hover:bg-white/10">
          <Plus className="h-4 w-4" /> Add Images
          <input type="file" accept="image/*" multiple onChange={onAdditionalFiles} className="hidden" />
        </label>

        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {additionalImages.map((image, index) => (
            <div key={`${image}-${index}`} className="flex items-center gap-2 rounded-lg border border-white/10 p-2">
              <Image
                src={image}
                alt={`Additional ${index + 1}`}
                width={80}
                height={56}
                className="h-14 w-20 rounded-md object-cover"
                priority={false}
                loading="lazy"
              />
              <div className="flex gap-1">
                <button
                  type="button"
                  onClick={() => move(index, -1)}
                  className="rounded-md border border-white/20 p-1 text-slate-300 hover:bg-white/10"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => move(index, 1)}
                  className="rounded-md border border-white/20 p-1 text-slate-300 hover:bg-white/10"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => remove(index)}
                  className="rounded-md border border-rose-500/30 p-1 text-rose-200 hover:bg-rose-500/10"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {error ? <p className="text-xs text-rose-300">{error}</p> : null}
    </div>
  );
}
