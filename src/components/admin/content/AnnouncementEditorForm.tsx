"use client";

import { useState } from "react";
import { Input, Select, TextArea } from "@/components/admin/settings/SettingsForm";
import { RichTextEditor } from "./RichTextEditor";
import type { Announcement } from "./types";

const locations = ["Homepage", "Header Banner", "Footer Banner", "User Dashboard", "Auction Pages", "Search Results", "All Pages"];

export function AnnouncementEditorForm({
  initial,
  onSubmitAction,
  onCancelAction,
  onDeleteAction,
}: {
  initial: Announcement;
  onSubmitAction: (value: Announcement) => Promise<void>;
  onCancelAction: () => void;
  onDeleteAction?: () => Promise<void>;
}) {
  const [value, setValue] = useState(initial);
  const [saving, setSaving] = useState(false);

  return (
    <div className="space-y-4">
      <div className="grid gap-3 md:grid-cols-2">
        <label className="text-sm text-slate-200">Title
          <Input maxLength={200} value={value.title} onChange={(event) => setValue((prev) => ({ ...prev, title: event.target.value }))} />
        </label>
        <label className="text-sm text-slate-200">Type
          <div className="mt-2 flex flex-wrap gap-3 text-sm">
            {(["Alert", "Notice", "Promotion", "Information"] as const).map((type) => <label key={type} className="flex items-center gap-2"><input type="radio" checked={value.type === type} onChange={() => setValue((prev) => ({ ...prev, type }))} />{type}</label>)}
          </div>
        </label>
        <label className="text-sm text-slate-200">Priority
          <Select value={value.priority} onChange={(event) => setValue((prev) => ({ ...prev, priority: event.target.value as Announcement["priority"] }))}><option>Low</option><option>Medium</option><option>High</option><option>Critical</option></Select>
        </label>
      </div>

      <RichTextEditor value={value.content} onChangeAction={(content) => setValue((prev) => ({ ...prev, content }))} minRows={8} />

      <div className="rounded-lg border border-white/10 bg-white/5 p-3">
        <p className="mb-2 text-sm text-slate-200">Display Location</p>
        <div className="grid gap-2 sm:grid-cols-2">
          {locations.map((loc) => (
            <label key={loc} className="flex items-center gap-2 text-sm text-slate-300"><input type="checkbox" checked={value.displayLocation.includes(loc)} onChange={(event) => setValue((prev) => ({ ...prev, displayLocation: event.target.checked ? [...prev.displayLocation, loc] : prev.displayLocation.filter((x) => x !== loc) }))} /> {loc}</label>
          ))}
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <label className="text-sm text-slate-200">Display to
          <div className="mt-2 flex flex-wrap gap-3 text-sm">{(["All Users", "Registered Users Only", "New Users Only"] as const).map((x) => <label key={x} className="flex items-center gap-2"><input type="radio" checked={value.displayTo === x} onChange={() => setValue((prev) => ({ ...prev, displayTo: x }))} />{x}</label>)}</div>
        </label>
        <label className="text-sm text-slate-200">Restrict by country (comma separated)
          <Input value={value.countries.join(", ")} onChange={(event) => setValue((prev) => ({ ...prev, countries: event.target.value.split(",").map((x) => x.trim()).filter(Boolean) }))} />
        </label>
        <label className="text-sm text-slate-200">Status
          <div className="mt-2 flex flex-wrap gap-3 text-sm">{(["Draft", "Active", "Scheduled"] as const).map((x) => <label key={x} className="flex items-center gap-2"><input type="radio" checked={value.status === x} onChange={() => setValue((prev) => ({ ...prev, status: x }))} />{x}</label>)}</div>
        </label>
        <label className="text-sm text-slate-200">Start Date/Time
          <Input type="datetime-local" value={value.startDate.slice(0, 16)} onChange={(event) => setValue((prev) => ({ ...prev, startDate: new Date(event.target.value).toISOString() }))} />
        </label>
        <label className="text-sm text-slate-200">End Date/Time
          <Input type="datetime-local" value={value.endDate ? value.endDate.slice(0, 16) : ""} onChange={(event) => setValue((prev) => ({ ...prev, endDate: event.target.value ? new Date(event.target.value).toISOString() : undefined }))} />
        </label>
        <label className="text-sm text-slate-200">Timezone
          <Input value={value.timezone} onChange={(event) => setValue((prev) => ({ ...prev, timezone: event.target.value }))} />
        </label>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <label className="text-sm text-slate-200">Background color
          <Input type="color" value={value.backgroundColor} onChange={(event) => setValue((prev) => ({ ...prev, backgroundColor: event.target.value }))} />
        </label>
        <label className="text-sm text-slate-200">Text color
          <Input type="color" value={value.textColor} onChange={(event) => setValue((prev) => ({ ...prev, textColor: event.target.value }))} />
        </label>
        <label className="text-sm text-slate-200">Icon/Emoji
          <Input value={value.icon} onChange={(event) => setValue((prev) => ({ ...prev, icon: event.target.value }))} />
        </label>
        <label className="text-sm text-slate-200">Display Style
          <div className="mt-2 flex flex-wrap gap-3 text-sm">{(["Banner", "Modal", "Pop-up", "Inline"] as const).map((x) => <label key={x} className="flex items-center gap-2"><input type="radio" checked={value.displayStyle === x} onChange={() => setValue((prev) => ({ ...prev, displayStyle: x }))} />{x}</label>)}</div>
        </label>
      </div>

      <div className="rounded-lg border border-white/10 bg-white/5 p-3">
        <label className="flex items-center gap-2 text-sm text-slate-200"><input type="checkbox" checked={value.ctaEnabled} onChange={(event) => setValue((prev) => ({ ...prev, ctaEnabled: event.target.checked }))} /> Enable call-to-action button</label>
        {value.ctaEnabled && (
          <div className="mt-2 grid gap-2 md:grid-cols-3">
            <Input placeholder="Button text" value={value.ctaText ?? ""} onChange={(event) => setValue((prev) => ({ ...prev, ctaText: event.target.value }))} />
            <Input placeholder="Button link" value={value.ctaLink ?? ""} onChange={(event) => setValue((prev) => ({ ...prev, ctaLink: event.target.value }))} />
            <Input type="color" value={value.ctaColor ?? "#0ea5e9"} onChange={(event) => setValue((prev) => ({ ...prev, ctaColor: event.target.value }))} />
          </div>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={async () => { setSaving(true); try { await onSubmitAction(value); } finally { setSaving(false); } }} className="rounded-lg bg-cyan-400 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-cyan-300">{saving ? "Saving..." : "Save"}</button>
        <button type="button" onClick={() => setValue((prev) => ({ ...prev, status: "Draft" }))} className="rounded-lg border border-white/15 px-4 py-2 text-sm hover:bg-white/10">Save as Draft</button>
        <button type="button" onClick={() => setValue((prev) => ({ ...prev, status: "Scheduled" }))} className="rounded-lg border border-amber-500/40 px-4 py-2 text-sm text-amber-200 hover:bg-amber-500/15">Schedule</button>
        <button type="button" onClick={onCancelAction} className="rounded-lg border border-white/15 px-4 py-2 text-sm hover:bg-white/10">Cancel</button>
        {onDeleteAction && <button type="button" onClick={() => void onDeleteAction()} className="rounded-lg border border-rose-500/40 px-4 py-2 text-sm text-rose-200 hover:bg-rose-500/15">Delete</button>}
      </div>

      <TextArea readOnly rows={2} value={`${value.icon} Preview: ${value.title || "Announcement"}`} className="border-transparent bg-transparent text-sm" />
    </div>
  );
}
