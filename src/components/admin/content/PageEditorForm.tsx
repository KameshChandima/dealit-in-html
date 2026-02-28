"use client";

import { useEffect, useMemo, useState } from "react";
import { Input, Select, TextArea } from "@/components/admin/settings/SettingsForm";
import type { Page } from "./types";
import { CharacterCounter } from "./CharacterCounter";
import { RichTextEditor } from "./RichTextEditor";
import { SeoScoreIndicator } from "./SeoScoreIndicator";
import { slugify } from "./utils";

type Props = {
  initial: Page;
  parentOptions: Array<{ id: string; title: string }>;
  onSubmitAction: (value: Page) => Promise<void>;
  onDeleteAction?: () => Promise<void>;
  onCancelAction: () => void;
};

export function PageEditorForm({ initial, parentOptions, onSubmitAction, onDeleteAction, onCancelAction }: Props) {
  const [value, setValue] = useState<Page>(initial);
  const [saving, setSaving] = useState(false);
  const [autosaveAt, setAutosaveAt] = useState<string>("");
  const [slugTouched, setSlugTouched] = useState(Boolean(initial.slug));

  useEffect(() => {
    if (slugTouched) return;
    setValue((prev) => ({ ...prev, slug: slugify(prev.title) }));
  }, [value.title, slugTouched]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setAutosaveAt(new Date().toLocaleTimeString());
    }, 30_000);
    return () => window.clearInterval(timer);
  }, []);

  const slugPreview = useMemo(() => `https://dealit.example/${value.slug || "your-page-slug"}`, [value.slug]);

  async function submit() {
    setSaving(true);
    try {
      await onSubmitAction(value);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-3 md:grid-cols-2">
        <label className="text-sm text-slate-200">Page Title
          <Input value={value.title} onChange={(event) => setValue((prev) => ({ ...prev, title: event.target.value }))} required />
        </label>
        <label className="text-sm text-slate-200">URL Slug
          <Input value={value.slug} onChange={(event) => { setSlugTouched(true); setValue((prev) => ({ ...prev, slug: slugify(event.target.value) })); }} required />
          <p className="mt-1 text-xs text-slate-400">{slugPreview}</p>
        </label>
        <label className="text-sm text-slate-200">Page Type
          <Select value={value.pageType} onChange={(event) => setValue((prev) => ({ ...prev, pageType: event.target.value as Page["pageType"] }))}>
            <option value="Custom">Custom</option><option value="About">About</option><option value="Terms & Conditions">Terms & Conditions</option><option value="Privacy Policy">Privacy Policy</option><option value="Contact">Contact</option><option value="Help">Help</option><option value="Other">Other</option>
          </Select>
        </label>
        <label className="text-sm text-slate-200">Timezone
          <Input value={value.timezone} onChange={(event) => setValue((prev) => ({ ...prev, timezone: event.target.value }))} />
        </label>
      </div>

      <RichTextEditor value={value.content} onChangeAction={(content) => setValue((prev) => ({ ...prev, content }))} />
      <p className="text-xs text-slate-400">Auto-save indicator: {autosaveAt ? `saved at ${autosaveAt}` : "waiting..."}</p>

      <div className="grid gap-3 md:grid-cols-2">
        <label className="text-sm text-slate-200">Meta Title
          <Input value={value.metadata.metaTitle} onChange={(event) => setValue((prev) => ({ ...prev, metadata: { ...prev.metadata, metaTitle: event.target.value } }))} maxLength={60} />
          <CharacterCounter current={value.metadata.metaTitle.length} max={60} />
        </label>
        <label className="text-sm text-slate-200">Meta Description
          <TextArea value={value.metadata.metaDescription} onChange={(event) => setValue((prev) => ({ ...prev, metadata: { ...prev.metadata, metaDescription: event.target.value } }))} maxLength={160} rows={3} />
          <CharacterCounter current={value.metadata.metaDescription.length} max={160} />
        </label>
        <label className="text-sm text-slate-200">Meta Keywords
          <Input value={value.metadata.metaKeywords.join(", ")} onChange={(event) => setValue((prev) => ({ ...prev, metadata: { ...prev.metadata, metaKeywords: event.target.value.split(",").map((x) => x.trim()).filter(Boolean) } }))} />
        </label>
        <SeoScoreIndicator title={value.title} metaTitle={value.metadata.metaTitle} metaDescription={value.metadata.metaDescription} keywords={value.metadata.metaKeywords} content={value.content} />
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <label className="text-sm text-slate-200">Status
          <div className="mt-2 flex gap-4 text-sm">
            {(["Draft", "Published", "Scheduled"] as const).map((status) => (
              <label key={status} className="flex items-center gap-2"><input type="radio" checked={value.status === status} onChange={() => setValue((prev) => ({ ...prev, status }))} /> {status}</label>
            ))}
          </div>
        </label>
        {value.status === "Scheduled" && (
          <label className="text-sm text-slate-200">Publish Date/Time
            <Input type="datetime-local" value={value.scheduledPublishDate ? value.scheduledPublishDate.slice(0, 16) : ""} onChange={(event) => setValue((prev) => ({ ...prev, scheduledPublishDate: event.target.value ? new Date(event.target.value).toISOString() : undefined }))} />
          </label>
        )}
        <label className="text-sm text-slate-200">Unpublish Date/Time
          <Input type="datetime-local" value={value.scheduledUnpublishDate ? value.scheduledUnpublishDate.slice(0, 16) : ""} onChange={(event) => setValue((prev) => ({ ...prev, scheduledUnpublishDate: event.target.value ? new Date(event.target.value).toISOString() : undefined }))} />
        </label>
        <label className="text-sm text-slate-200">Parent Page
          <Select value={value.parentPageId ?? ""} onChange={(event) => setValue((prev) => ({ ...prev, parentPageId: event.target.value || undefined }))}>
            <option value="">None</option>
            {parentOptions.map((option) => <option key={option.id} value={option.id}>{option.title}</option>)}
          </Select>
        </label>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <label className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 p-2 text-sm"><input type="checkbox" checked={value.showInMenu} onChange={(event) => setValue((prev) => ({ ...prev, showInMenu: event.target.checked }))} /> Show in Menu</label>
        <label className="text-sm text-slate-200">Menu Order
          <Input type="number" value={value.menuOrder} onChange={(event) => setValue((prev) => ({ ...prev, menuOrder: Number(event.target.value) }))} />
        </label>
        <label className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 p-2 text-sm"><input type="checkbox" checked={value.allowComments} onChange={(event) => setValue((prev) => ({ ...prev, allowComments: event.target.checked }))} /> Allow comments</label>
        <label className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 p-2 text-sm"><input type="checkbox" checked={value.showAuthorInfo} onChange={(event) => setValue((prev) => ({ ...prev, showAuthorInfo: event.target.checked }))} /> Show author info</label>
      </div>

      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={submit} disabled={saving} className="rounded-lg bg-cyan-400 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-cyan-300 disabled:opacity-60">{saving ? "Saving..." : "Save"}</button>
        <button type="button" onClick={() => setValue((prev) => ({ ...prev, status: "Draft" }))} className="rounded-lg border border-white/15 px-4 py-2 text-sm hover:bg-white/10">Save as Draft</button>
        <button type="button" onClick={() => setValue((prev) => ({ ...prev, status: "Scheduled" }))} className="rounded-lg border border-amber-500/40 px-4 py-2 text-sm text-amber-200 hover:bg-amber-500/15">Schedule</button>
        <button type="button" onClick={onCancelAction} className="rounded-lg border border-white/15 px-4 py-2 text-sm hover:bg-white/10">Cancel</button>
        {onDeleteAction && <button type="button" onClick={() => void onDeleteAction()} className="rounded-lg border border-rose-500/40 px-4 py-2 text-sm text-rose-200 hover:bg-rose-500/15">Delete</button>}
      </div>
    </div>
  );
}
