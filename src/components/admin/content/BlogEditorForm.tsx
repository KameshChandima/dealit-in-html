"use client";

import { useState } from "react";
import { Input, Select, TextArea } from "@/components/admin/settings/SettingsForm";
import { RichTextEditor } from "./RichTextEditor";
import type { BlogPost } from "./types";
import { slugify } from "./utils";

export function BlogEditorForm({
  initial,
  onSubmitAction,
  onCancelAction,
  onDeleteAction,
}: {
  initial: BlogPost;
  onSubmitAction: (value: BlogPost) => Promise<void>;
  onCancelAction: () => void;
  onDeleteAction?: () => Promise<void>;
}) {
  const [value, setValue] = useState(initial);
  const [saving, setSaving] = useState(false);

  return (
    <div className="space-y-4">
      <div className="grid gap-3 md:grid-cols-2">
        <label className="text-sm text-slate-200">Title
          <Input value={value.title} onChange={(event) => setValue((prev) => ({ ...prev, title: event.target.value, slug: prev.slug || slugify(event.target.value) }))} />
        </label>
        <label className="text-sm text-slate-200">Slug
          <Input value={value.slug} onChange={(event) => setValue((prev) => ({ ...prev, slug: slugify(event.target.value) }))} />
        </label>
        <label className="text-sm text-slate-200">Category
          <Input value={value.category} onChange={(event) => setValue((prev) => ({ ...prev, category: event.target.value }))} />
        </label>
        <label className="text-sm text-slate-200">Author
          <Input value={value.author} onChange={(event) => setValue((prev) => ({ ...prev, author: event.target.value }))} />
        </label>
      </div>

      <label className="text-sm text-slate-200">Excerpt
        <TextArea rows={3} value={value.excerpt} onChange={(event) => setValue((prev) => ({ ...prev, excerpt: event.target.value }))} />
      </label>

      <RichTextEditor value={value.body} onChangeAction={(body) => setValue((prev) => ({ ...prev, body }))} minRows={10} />

      <div className="grid gap-3 md:grid-cols-2">
        <label className="text-sm text-slate-200">Tags (comma separated)
          <Input value={value.tags.join(", ")} onChange={(event) => setValue((prev) => ({ ...prev, tags: event.target.value.split(",").map((x) => x.trim()).filter(Boolean) }))} />
        </label>
        <label className="text-sm text-slate-200">Status
          <Select value={value.status} onChange={(event) => setValue((prev) => ({ ...prev, status: event.target.value as BlogPost["status"] }))}><option>Draft</option><option>Published</option><option>Scheduled</option></Select>
        </label>
      </div>

      <div className="flex gap-2">
        <button type="button" onClick={async () => { setSaving(true); try { await onSubmitAction(value); } finally { setSaving(false); } }} className="rounded-lg bg-cyan-400 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-cyan-300">{saving ? "Saving..." : "Save"}</button>
        <button type="button" onClick={onCancelAction} className="rounded-lg border border-white/15 px-4 py-2 text-sm hover:bg-white/10">Cancel</button>
        {onDeleteAction && <button type="button" onClick={() => void onDeleteAction()} className="rounded-lg border border-rose-500/40 px-4 py-2 text-sm text-rose-200 hover:bg-rose-500/15">Delete</button>}
      </div>
    </div>
  );
}
