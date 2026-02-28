"use client";

import Image from "next/image";
import { useState } from "react";
import { Input, Select, TextArea } from "@/components/admin/settings/SettingsForm";
import type { Banner } from "./types";
import { FileUpload } from "./FileUpload";
import { calculateCtr } from "./utils";

const BLUR_DATA_URL =
  "data:image/gif;base64,R0lGODlhAQABAAAAACwAAAAAAQABAAA=";

export function BannerEditorForm({
  initial,
  onSubmitAction,
  onCancelAction,
  onDeleteAction,
}: {
  initial: Banner;
  onSubmitAction: (value: Banner) => Promise<void>;
  onCancelAction: () => void;
  onDeleteAction?: () => Promise<void>;
}) {
  const [value, setValue] = useState(initial);
  const [saving, setSaving] = useState(false);
  const ctr = calculateCtr(value.clicks, value.views);

  return (
    <div className="space-y-4">
      <div className="grid gap-3 md:grid-cols-2">
        <label className="text-sm text-slate-200">Banner Title
          <Input value={value.title} onChange={(event) => setValue((prev) => ({ ...prev, title: event.target.value }))} required />
        </label>
        <label className="text-sm text-slate-200">Alt Text
          <Input value={value.altText} onChange={(event) => setValue((prev) => ({ ...prev, altText: event.target.value }))} required />
        </label>
      </div>

      <label className="text-sm text-slate-200">Description
        <TextArea value={value.description ?? ""} onChange={(event) => setValue((prev) => ({ ...prev, description: event.target.value }))} rows={3} />
      </label>

      <FileUpload label="Banner Image Upload" accept="image/*" multiple={false} onUploadedAction={(files) => { if (!files[0]) return; setValue((prev) => ({ ...prev, imageUrl: URL.createObjectURL(files[0]) })); }} />
      {value.imageUrl && (
        <Image
          src={value.imageUrl}
          alt={value.altText || value.title}
          width={1200}
          height={176}
          className="h-44 w-full rounded-lg object-cover"
          priority={false}
          loading="lazy"
          placeholder="blur"
          blurDataURL={BLUR_DATA_URL}
        />
      )}

      <div className="grid gap-3 md:grid-cols-2">
        <label className="text-sm text-slate-200">Banner Type
          <div className="mt-2 flex flex-wrap gap-3 text-sm">{(["Image Banner", "HTML Banner", "Video Banner"] as const).map((x) => <label key={x} className="flex items-center gap-2"><input type="radio" checked={value.bannerType === x} onChange={() => setValue((prev) => ({ ...prev, bannerType: x }))} />{x}</label>)}</div>
        </label>
        <label className="text-sm text-slate-200">Display Location
          <Select value={value.displayLocation} onChange={(event) => setValue((prev) => ({ ...prev, displayLocation: event.target.value as Banner["displayLocation"] }))}>
            <option>Homepage Hero</option><option>Homepage Sidebar</option><option>Category Pages</option><option>Search Results</option><option>Auction Detail Page</option><option>Custom Page</option>
          </Select>
        </label>
        <label className="text-sm text-slate-200">Display Size
          <Select value={value.displaySize} onChange={(event) => setValue((prev) => ({ ...prev, displaySize: event.target.value as Banner["displaySize"] }))}><option>Full Width</option><option>Half Width</option><option>Small Sidebar</option></Select>
        </label>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <label className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 p-2 text-sm"><input type="checkbox" checked={value.clickable} onChange={(event) => setValue((prev) => ({ ...prev, clickable: event.target.checked }))} /> Clickable Banner</label>
        <label className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 p-2 text-sm"><input type="checkbox" checked={value.openInNewTab} onChange={(event) => setValue((prev) => ({ ...prev, openInNewTab: event.target.checked }))} /> Open in New Tab</label>
        {value.clickable && <label className="text-sm text-slate-200">Destination URL<Input value={value.link ?? ""} onChange={(event) => setValue((prev) => ({ ...prev, link: event.target.value }))} /></label>}
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <label className="text-sm text-slate-200">Status
          <div className="mt-2 flex flex-wrap gap-3 text-sm">{(["Draft", "Active", "Inactive", "Scheduled"] as const).map((x) => <label key={x} className="flex items-center gap-2"><input type="radio" checked={value.status === x} onChange={() => setValue((prev) => ({ ...prev, status: x }))} />{x}</label>)}</div>
        </label>
        <label className="text-sm text-slate-200">Start Date/Time
          <Input type="datetime-local" value={value.startDate.slice(0, 16)} onChange={(event) => setValue((prev) => ({ ...prev, startDate: new Date(event.target.value).toISOString() }))} />
        </label>
        <label className="text-sm text-slate-200">End Date/Time
          <Input type="datetime-local" value={value.endDate ? value.endDate.slice(0, 16) : ""} onChange={(event) => setValue((prev) => ({ ...prev, endDate: event.target.value ? new Date(event.target.value).toISOString() : undefined }))} />
        </label>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <label className="text-sm text-slate-200">Target Display
          <div className="mt-2 flex flex-wrap gap-3 text-sm">{(["All Users", "Specific User Groups", "Geographic Location"] as const).map((x) => <label key={x} className="flex items-center gap-2"><input type="radio" checked={value.targetDisplay === x} onChange={() => setValue((prev) => ({ ...prev, targetDisplay: x }))} />{x}</label>)}</div>
        </label>
        <label className="text-sm text-slate-200">User Groups (comma separated)
          <Input value={value.userGroups.join(", ")} onChange={(event) => setValue((prev) => ({ ...prev, userGroups: event.target.value.split(",").map((x) => x.trim()).filter(Boolean) }))} />
        </label>
        <label className="text-sm text-slate-200">Countries (comma separated)
          <Input value={value.countries.join(", ")} onChange={(event) => setValue((prev) => ({ ...prev, countries: event.target.value.split(",").map((x) => x.trim()).filter(Boolean) }))} />
        </label>
        <div className="rounded-lg border border-white/10 bg-white/5 p-2 text-sm text-slate-200">
          <p>Device Types</p>
          <div className="mt-1 flex gap-2 text-xs">{(["Desktop", "Tablet", "Mobile"] as const).map((x) => <label key={x} className="flex items-center gap-1"><input type="checkbox" checked={value.deviceTypes.includes(x)} onChange={(event) => setValue((prev) => ({ ...prev, deviceTypes: event.target.checked ? [...prev.deviceTypes, x] : prev.deviceTypes.filter((y) => y !== x) }))} />{x}</label>)}</div>
        </div>
      </div>

      <div className="rounded-lg border border-white/10 bg-white/5 p-3 text-sm text-slate-300">
        <p>Views: {value.views}</p>
        <p>Clicks: {value.clicks}</p>
        <p>CTR: {ctr.toFixed(2)}%</p>
      </div>

      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={async () => { setSaving(true); try { await onSubmitAction(value); } finally { setSaving(false); } }} className="rounded-lg bg-cyan-400 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-cyan-300">{saving ? "Saving..." : "Save"}</button>
        <button type="button" onClick={() => setValue((prev) => ({ ...prev, status: "Draft" }))} className="rounded-lg border border-white/15 px-4 py-2 text-sm hover:bg-white/10">Save as Draft</button>
        <button type="button" onClick={() => setValue((prev) => ({ ...prev, status: "Scheduled" }))} className="rounded-lg border border-amber-500/40 px-4 py-2 text-sm text-amber-200 hover:bg-amber-500/15">Schedule</button>
        <button type="button" onClick={onCancelAction} className="rounded-lg border border-white/15 px-4 py-2 text-sm hover:bg-white/10">Cancel</button>
        {onDeleteAction && <button type="button" onClick={() => void onDeleteAction()} className="rounded-lg border border-rose-500/40 px-4 py-2 text-sm text-rose-200 hover:bg-rose-500/15">Delete</button>}
      </div>
    </div>
  );
}
