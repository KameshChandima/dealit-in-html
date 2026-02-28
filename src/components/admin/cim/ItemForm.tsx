"use client";

import React, { FormEvent, useMemo, useState } from "react";
import { Loader2 } from "lucide-react";
import type { Category, ItemFormValues } from "./types";
import { ImageUploadField } from "./ImageUploadField";
import { SpecificationFields } from "./SpecificationFields";
import { validateItemForm } from "./utils";

type Props = {
  title: string;
  categories: Category[];
  sellers: string[];
  initialValues: ItemFormValues;
  submitLabel: string;
  onSubmitAction: (values: ItemFormValues, mode: "save" | "publish") => Promise<void>;
  onCancelAction: () => void;
  onDeleteAction?: () => Promise<void>;
  onDuplicateAction?: () => Promise<void>;
  onPreviewAction?: (values: ItemFormValues) => void;
};

export function ItemForm({ title, categories, sellers, initialValues, submitLabel, onSubmitAction, onCancelAction, onDeleteAction, onDuplicateAction, onPreviewAction }: Props) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState<Partial<Record<keyof ItemFormValues, string>>>({});
  const [loading, setLoading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [duplicating, setDuplicating] = useState(false);

  const dirty = useMemo(() => JSON.stringify(values) !== JSON.stringify(initialValues), [values, initialValues]);

  function setField<K extends keyof ItemFormValues>(key: K, value: ItemFormValues[K]) {
    setValues((prev) => ({ ...prev, [key]: value }));
  }

  async function submit(mode: "save" | "publish") {
    const nextErrors = validateItemForm(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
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

  async function handleDuplicate() {
    if (!onDuplicateAction) return;
    setDuplicating(true);
    try {
      await onDuplicateAction();
    } finally {
      setDuplicating(false);
    }
  }

  return (
    <form onSubmit={onFormSubmit} className="space-y-5 rounded-2xl border border-white/10 bg-[#0c1426] p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-white">{title}</h1>
          <p className="mt-1 text-sm text-slate-400">Manage item media, specs, inventory, shipping, and tags.</p>
        </div>
        <div className="flex gap-2">
          {onPreviewAction ? <button type="button" onClick={() => onPreviewAction(values)} className="rounded-lg border border-cyan-500/35 bg-cyan-500/10 px-3 py-2 text-sm text-cyan-200">Preview</button> : null}
          <button type="button" onClick={() => { setValues(initialValues); setErrors({}); }} className="rounded-lg border border-white/20 px-3 py-2 text-sm text-slate-200">Reset Form</button>
        </div>
      </div>

      <section className="grid gap-4 sm:grid-cols-2">
        <Field label="Title" required error={errors.title}><input maxLength={200} value={values.title} onChange={(e) => setField("title", e.target.value)} className={inputClass(errors.title)} /></Field>
        <Field label="SKU" error={errors.sku}><input value={values.sku} onChange={(e) => setField("sku", e.target.value)} className={inputClass(errors.sku)} /></Field>
        <Field label="Description" required error={errors.description}><textarea rows={4} value={values.description} onChange={(e) => setField("description", e.target.value)} className={inputClass(errors.description)} /></Field>
        <Field label="Category" required error={errors.categoryId}><select value={values.categoryId} onChange={(e) => setField("categoryId", e.target.value)} className={inputClass(errors.categoryId)}><option className="bg-[#0c1426]" value="">Select category</option>{categories.map((c) => <option className="bg-[#0c1426]" key={c.id} value={c.id}>{c.name}</option>)}</select></Field>
        <Field label="Condition"><select value={values.condition} onChange={(e) => setField("condition", e.target.value as ItemFormValues["condition"])} className={inputClass()}><option className="bg-[#0c1426]" value="new">New</option><option className="bg-[#0c1426]" value="like_new">Like New</option><option className="bg-[#0c1426]" value="used">Used</option><option className="bg-[#0c1426]" value="refurbished">Refurbished</option></select></Field>
        <Field label="Item Type"><select value={values.itemType} onChange={(e) => setField("itemType", e.target.value as ItemFormValues["itemType"])} className={inputClass()}><option className="bg-[#0c1426]" value="physical">Physical</option><option className="bg-[#0c1426]" value="digital">Digital</option><option className="bg-[#0c1426]" value="service">Service</option></select></Field>
        <Field label="Seller"><select value={values.sellerId} onChange={(e) => setField("sellerId", e.target.value)} className={inputClass()}><option className="bg-[#0c1426]" value="">Select seller</option>{sellers.map((s) => <option className="bg-[#0c1426]" key={s} value={s}>{s}</option>)}</select></Field>
      </section>

      <ImageUploadField
        primaryImage={values.primaryImage}
        additionalImages={values.additionalImages}
        onPrimaryChangeAction={(v) => setField("primaryImage", v)}
        onAdditionalChangeAction={(v) => setField("additionalImages", v)}
        error={errors.primaryImage || errors.additionalImages}
      />

      <section className="grid gap-4 sm:grid-cols-3">
        <Field label="Brand"><input value={values.brand} onChange={(e) => setField("brand", e.target.value)} className={inputClass()} /></Field>
        <Field label="Model"><input value={values.model} onChange={(e) => setField("model", e.target.value)} className={inputClass()} /></Field>
        <Field label="Color"><input value={values.color} onChange={(e) => setField("color", e.target.value)} className={inputClass()} /></Field>
        <Field label="Size"><input value={values.size} onChange={(e) => setField("size", e.target.value)} className={inputClass()} /></Field>
        <Field label="Weight"><input type="number" value={values.weight} onChange={(e) => setField("weight", e.target.value === "" ? "" : Number(e.target.value))} className={inputClass()} /></Field>
        <Field label="Weight Unit"><select value={values.weightUnit} onChange={(e) => setField("weightUnit", e.target.value as "kg" | "g")} className={inputClass()}><option className="bg-[#0c1426]" value="kg">kg</option><option className="bg-[#0c1426]" value="g">g</option></select></Field>
      </section>

      <SpecificationFields value={values.specs} onChangeAction={(next) => setField("specs", next)} />

      <section className="grid gap-4 sm:grid-cols-3">
        <Field label="Quantity Available" error={errors.quantityAvailable}><input type="number" value={values.quantityAvailable} onChange={(e) => setField("quantityAvailable", Number(e.target.value))} className={inputClass(errors.quantityAvailable)} /></Field>
        <Field label="Initial Quantity"><input type="number" value={values.initialQuantity} readOnly className={inputClass()} /></Field>
        <Field label="Shipping Cost"><input type="number" value={values.shippingCost} onChange={(e) => setField("shippingCost", e.target.value === "" ? "" : Number(e.target.value))} className={inputClass()} /></Field>
        <Field label="Ships To"><input value={values.shipsTo} onChange={(e) => setField("shipsTo", e.target.value)} className={inputClass()} placeholder="Sri Lanka, UAE" /></Field>
        <Field label="Tags"><input value={values.tags} onChange={(e) => setField("tags", e.target.value)} className={inputClass()} placeholder="hot,verified" /></Field>
        <Field label="Status"><select value={values.status} onChange={(e) => setField("status", e.target.value as ItemFormValues["status"])} className={inputClass()}><option className="bg-[#0c1426]" value="active">Active</option><option className="bg-[#0c1426]" value="inactive">Inactive</option><option className="bg-[#0c1426]" value="archived">Archived</option></select></Field>
      </section>

      <section className="grid gap-2 sm:grid-cols-3">
        <Toggle label="Free Shipping" checked={values.freeShipping} onChange={(v) => setField("freeShipping", v)} />
        <Toggle label="Featured" checked={values.featured} onChange={(v) => setField("featured", v)} />
        <Toggle label="Archive" checked={values.archive} onChange={(v) => setField("archive", v)} />
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        <Field label="Meta Title"><input value={values.metaTitle} onChange={(e) => setField("metaTitle", e.target.value)} className={inputClass()} /></Field>
        <Field label="Meta Description"><textarea rows={3} value={values.metaDescription} onChange={(e) => setField("metaDescription", e.target.value)} className={inputClass()} /></Field>
        <Field label="Meta Keywords"><input value={values.metaKeywords} onChange={(e) => setField("metaKeywords", e.target.value)} className={inputClass()} /></Field>
      </section>

      <div className="flex flex-wrap justify-end gap-2 border-t border-white/10 pt-4">
        <button type="button" onClick={onCancelAction} className="rounded-lg border border-white/20 px-4 py-2 text-sm text-slate-200">Cancel</button>
        {onDuplicateAction ? <button type="button" onClick={handleDuplicate} disabled={duplicating} className="rounded-lg border border-violet-500/30 bg-violet-500/10 px-4 py-2 text-sm text-violet-200">{duplicating ? <Loader2 className="inline h-4 w-4 animate-spin" /> : "Duplicate"}</button> : null}
        {onDeleteAction ? <button type="button" onClick={handleDelete} disabled={deleting} className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-2 text-sm text-rose-200">{deleting ? <Loader2 className="inline h-4 w-4 animate-spin" /> : "Delete"}</button> : null}
        <button type="submit" disabled={loading || !dirty} className="rounded-lg bg-cyan-400 px-4 py-2 text-sm font-semibold text-slate-950">{loading ? "Saving..." : submitLabel}</button>
        <button type="button" onClick={() => void submit("publish")} disabled={loading} className="rounded-lg bg-emerald-400 px-4 py-2 text-sm font-semibold text-slate-950">Save & Publish</button>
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

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return <label className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.02] px-3 py-2 text-sm text-slate-200"><input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} /> {label}</label>;
}

function inputClass(error?: string) {
  return `w-full rounded-lg border bg-white/5 px-3 py-2 text-sm text-white ${error ? "border-rose-500/50" : "border-white/15"}`;
}
