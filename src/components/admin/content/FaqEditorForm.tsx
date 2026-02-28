"use client";

import { useState } from "react";
import { Input, Select } from "@/components/admin/settings/SettingsForm";
import { RichTextEditor } from "./RichTextEditor";
import type { FAQ } from "./types";

export function FaqEditorForm({
  initial,
  categories,
  onSubmitAction,
  onCancelAction,
  onDeleteAction,
}: {
  initial: FAQ;
  categories: string[];
  onSubmitAction: (value: FAQ) => Promise<void>;
  onCancelAction: () => void;
  onDeleteAction?: () => Promise<void>;
}) {
  const [value, setValue] = useState(initial);
  const [saving, setSaving] = useState(false);

  return (
    <div className="space-y-4">
      <div className="grid gap-3 md:grid-cols-2">
        <label className="text-sm text-slate-200">Question
          <Input value={value.question} onChange={(event) => setValue((prev) => ({ ...prev, question: event.target.value }))} required />
        </label>
        <label className="text-sm text-slate-200">Category
          <Select value={value.category} onChange={(event) => setValue((prev) => ({ ...prev, category: event.target.value }))}>
            {categories.map((category) => <option key={category} value={category}>{category}</option>)}
          </Select>
        </label>
      </div>
      <RichTextEditor value={value.answer} onChangeAction={(answer) => setValue((prev) => ({ ...prev, answer }))} minRows={8} />
      <div className="grid gap-3 md:grid-cols-2">
        <label className="text-sm text-slate-200">Status
          <div className="mt-2 flex gap-4">
            {(["Draft", "Published"] as const).map((status) => <label key={status} className="flex items-center gap-2 text-sm"><input type="radio" checked={value.status === status} onChange={() => setValue((prev) => ({ ...prev, status }))} /> {status}</label>)}
          </div>
        </label>
        <label className="text-sm text-slate-200">Display Order
          <Input type="number" value={value.order} onChange={(event) => setValue((prev) => ({ ...prev, order: Number(event.target.value) }))} />
        </label>
        <label className="text-sm text-slate-200">Related FAQs (IDs, comma separated)
          <Input value={value.relatedFaqIds.join(", ")} onChange={(event) => setValue((prev) => ({ ...prev, relatedFaqIds: event.target.value.split(",").map((x) => x.trim()).filter(Boolean) }))} />
        </label>
        <label className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 p-2 text-sm"><input type="checkbox" checked={value.allowComments} onChange={(event) => setValue((prev) => ({ ...prev, allowComments: event.target.checked }))} /> Allow comments</label>
        <label className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 p-2 text-sm"><input type="checkbox" checked={value.featured} onChange={(event) => setValue((prev) => ({ ...prev, featured: event.target.checked }))} /> Featured FAQ</label>
      </div>

      <div className="rounded-lg border border-white/10 bg-white/5 p-3 text-sm text-slate-300">
        <p>Views: {value.viewCount}</p>
        <p>Helpful votes: {value.helpfulVotes}</p>
        <p>Unhelpful votes: {value.unhelpfulVotes}</p>
      </div>

      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={async () => { setSaving(true); try { await onSubmitAction(value); } finally { setSaving(false); } }} className="rounded-lg bg-cyan-400 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-cyan-300">{saving ? "Saving..." : "Save"}</button>
        <button type="button" onClick={() => setValue((prev) => ({ ...prev, status: "Draft" }))} className="rounded-lg border border-white/15 px-4 py-2 text-sm hover:bg-white/10">Save as Draft</button>
        <button type="button" onClick={onCancelAction} className="rounded-lg border border-white/15 px-4 py-2 text-sm hover:bg-white/10">Cancel</button>
        {onDeleteAction && <button type="button" onClick={() => void onDeleteAction()} className="rounded-lg border border-rose-500/40 px-4 py-2 text-sm text-rose-200 hover:bg-rose-500/15">Delete</button>}
      </div>
    </div>
  );
}
