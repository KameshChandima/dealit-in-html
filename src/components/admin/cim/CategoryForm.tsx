"use client";

import { ChangeEvent, FormEvent, useMemo, useState } from "react";
import { Loader2 } from "lucide-react";
import type { Category, CategoryFormValues, ItemCondition } from "./types";
import { slugify, validateCategoryForm } from "./utils";

type Props = {
  title: string;
  categories: Category[];
  initialValues: CategoryFormValues;
  submitLabel: string;
  onSubmitAction: (values: CategoryFormValues, mode: "save" | "publish" | "addMore") => Promise<void>;
  onCancelAction: () => void;
  onDeleteAction?: () => Promise<void>;
  onPreviewAction?: (values: CategoryFormValues) => void;
};

const allConditions: ItemCondition[] = ["new", "like_new", "used", "refurbished"];

export function CategoryForm({ title, categories, initialValues, submitLabel, onSubmitAction, onCancelAction, onDeleteAction, onPreviewAction }: Props) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState<Partial<Record<keyof CategoryFormValues, string>>>({});
  const [loading, setLoading] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const dirty = useMemo(() => JSON.stringify(values) !== JSON.stringify(initialValues), [values, initialValues]);

  function setField<K extends keyof CategoryFormValues>(key: K, value: CategoryFormValues[K]) {
    setValues((prev) => ({ ...prev, [key]: value }));
  }

  function onNameChange(event: ChangeEvent<HTMLInputElement>) {
    const name = event.target.value;
    setValues((prev) => ({ ...prev, name, slug: prev.slug ? prev.slug : slugify(name) }));
  }

  async function submit(mode: "save" | "publish" | "addMore") {
    const next = validateCategoryForm(values);
    setErrors(next);
    if (Object.keys(next).length) return;
    setLoading(true);
    try {
      await onSubmitAction(values, mode);
    } finally {
      setLoading(false);
    }
  }

  function onFormSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void submit("save");
  }

  async function handleDelete() {
    if (!onDeleteAction) return;
    setDeleting(true);
    try {
      await onDeleteAction();
    } finally {
      setDeleting(false);
    }
  }

  return (
    <form onSubmit={onFormSubmit} className="space-y-5 rounded-2xl border border-white/10 bg-[#0c1426] p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-white">{title}</h1>
          <p className="mt-1 text-sm text-slate-400">Configure hierarchy, rules, and category settings.</p>
        </div>
        <div className="flex gap-2">
          {onPreviewAction ? <button type="button" onClick={() => onPreviewAction(values)} className="rounded-lg border border-cyan-500/35 bg-cyan-500/10 px-3 py-2 text-sm text-cyan-200">Preview</button> : null}
          <button type="button" onClick={() => { setValues(initialValues); setErrors({}); }} className="rounded-lg border border-white/20 px-3 py-2 text-sm text-slate-200">Reset Form</button>
        </div>
      </div>

      <section className="grid gap-4 sm:grid-cols-2">
        <Field label="Category Name" required error={errors.name}><input value={values.name} onChange={onNameChange} maxLength={100} className={inputClass(errors.name)} /></Field>
        <Field label="Slug / URL Name" required error={errors.slug}><input value={values.slug} onChange={(e) => setField("slug", slugify(e.target.value))} className={inputClass(errors.slug)} /></Field>
        <Field label="Description" error={errors.description}><textarea rows={3} value={values.description} onChange={(e) => setField("description", e.target.value)} className={inputClass(errors.description)} /></Field>
        <Field label="Parent Category"><select value={values.parentId} onChange={(e) => setField("parentId", e.target.value)} className={inputClass()}><option className="bg-[#0c1426]" value="">No parent</option>{categories.map((c) => <option className="bg-[#0c1426]" key={c.id} value={c.id}>{c.name}</option>)}</select></Field>
      </section>

      <section className="grid gap-4 sm:grid-cols-2">
        <Field label="Category Image URL"><input value={values.imageUrl} onChange={(e) => setField("imageUrl", e.target.value)} className={inputClass()} placeholder="https://..." /></Field>
        <Field label="Category Icon URL"><input value={values.iconUrl} onChange={(e) => setField("iconUrl", e.target.value)} className={inputClass()} placeholder="https://..." /></Field>
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        <Field label="Status"><label className="inline-flex items-center gap-2 text-sm text-slate-200"><input type="checkbox" checked={values.status === "active"} onChange={(e) => setField("status", e.target.checked ? "active" : "inactive")} /> Active</label></Field>
        <Field label="Display Order"><input type="number" value={values.displayOrder} onChange={(e) => setField("displayOrder", Number(e.target.value))} className={inputClass()} /></Field>
        <Field label="Commission Rate (%)" error={errors.commissionRate}><input type="number" value={values.commissionRate} onChange={(e) => setField("commissionRate", e.target.value === "" ? "" : Number(e.target.value))} className={inputClass(errors.commissionRate)} /></Field>
        <Field label="Allow Buy It Now"><label className="inline-flex items-center gap-2 text-sm text-slate-200"><input type="checkbox" checked={values.allowBuyItNow} onChange={(e) => setField("allowBuyItNow", e.target.checked)} /> Enabled</label></Field>
        <Field label="Minimum Duration (days)" error={errors.minDurationDays}><input type="number" value={values.minDurationDays} onChange={(e) => setField("minDurationDays", Number(e.target.value))} className={inputClass(errors.minDurationDays)} /></Field>
        <Field label="Maximum Duration (days)" error={errors.maxDurationDays}><input type="number" value={values.maxDurationDays} onChange={(e) => setField("maxDurationDays", Number(e.target.value))} className={inputClass(errors.maxDurationDays)} /></Field>
      </section>

      <section className="grid gap-4 sm:grid-cols-2">
        <Field label="Category Rules / Guidelines"><textarea rows={4} value={values.rules} onChange={(e) => setField("rules", e.target.value)} className={inputClass()} /></Field>
        <Field label="Prohibited Items"><textarea rows={4} value={values.prohibitedItems} onChange={(e) => setField("prohibitedItems", e.target.value)} className={inputClass()} /></Field>
      </section>

      <section>
        <p className="text-sm text-slate-300">Allowed Conditions</p>
        <div className="mt-2 grid gap-2 sm:grid-cols-4">
          {allConditions.map((condition) => (
            <label key={condition} className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.02] px-3 py-2 text-sm text-slate-200">
              <input
                type="checkbox"
                checked={values.allowedConditions.includes(condition)}
                onChange={(e) => {
                  setField(
                    "allowedConditions",
                    e.target.checked
                      ? [...values.allowedConditions, condition]
                      : values.allowedConditions.filter((entry) => entry !== condition),
                  );
                }}
              />
              {condition.replace("_", " ")}
            </label>
          ))}
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        <Field label="Meta Title"><input value={values.metaTitle} onChange={(e) => setField("metaTitle", e.target.value)} className={inputClass()} /></Field>
        <Field label="Meta Description"><textarea rows={3} value={values.metaDescription} onChange={(e) => setField("metaDescription", e.target.value)} className={inputClass()} /></Field>
        <Field label="Meta Keywords"><input value={values.metaKeywords} onChange={(e) => setField("metaKeywords", e.target.value)} className={inputClass()} placeholder="a,b,c" /></Field>
      </section>

      <div className="flex flex-wrap justify-end gap-2 border-t border-white/10 pt-4">
        <button type="button" onClick={onCancelAction} className="rounded-lg border border-white/20 px-4 py-2 text-sm text-slate-200">Cancel</button>
        {onDeleteAction ? <button type="button" onClick={handleDelete} className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-2 text-sm text-rose-200" disabled={deleting}>{deleting ? <Loader2 className="inline h-4 w-4 animate-spin" /> : "Delete"}</button> : null}
        <button type="button" onClick={() => void submit("addMore")} className="rounded-lg border border-white/20 px-4 py-2 text-sm text-slate-200" disabled={loading}>Create & Add More</button>
        <button type="submit" className="rounded-lg bg-cyan-400 px-4 py-2 text-sm font-semibold text-slate-950" disabled={loading || !dirty}>{loading ? "Saving..." : submitLabel}</button>
        <button type="button" onClick={() => void submit("publish")} className="rounded-lg bg-emerald-400 px-4 py-2 text-sm font-semibold text-slate-950" disabled={loading}>Save & Publish</button>
      </div>
    </form>
  );
}

function Field({ label, required, error, children }: { label: string; required?: boolean; error?: string; children: React.ReactNode }) {
  return (
    <label className="block text-sm text-slate-300">
      <span>{label}{required ? " *" : ""}</span>
      <div className="mt-1">{children}</div>
      {error ? <p className="mt-1 text-xs text-rose-300">{error}</p> : null}
    </label>
  );
}

function inputClass(error?: string) {
  return `w-full rounded-lg border bg-white/5 px-3 py-2 text-sm text-white ${error ? "border-rose-500/50" : "border-white/15"}`;
}
