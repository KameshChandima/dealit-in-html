"use client";

import { FormEvent, useMemo, useState } from "react";
import { Eye, Loader2, RefreshCcw, Trash2 } from "lucide-react";
import { ImageUploadField } from "./ImageUploadField";
import { validateAuctionForm } from "./utils";
import type { AuctionFormValues, AuctionSeller, AuctionStatus } from "./types";

type AuctionFormProps = {
  title: string;
  initialValues: AuctionFormValues;
  categories: string[];
  sellers: AuctionSeller[];
  sellerLocked?: boolean;
  submitLabel: string;
  onSubmitAction: (values: AuctionFormValues, mode: "save" | "publish" | "draft") => Promise<void>;
  onPreviewAction: (values: AuctionFormValues) => void;
  onCancelAction: () => void;
  onDeleteAction?: () => Promise<void>;
};

export function AuctionForm({
  title,
  initialValues,
  categories,
  sellers,
  sellerLocked = false,
  submitLabel,
  onSubmitAction,
  onPreviewAction,
  onCancelAction,
  onDeleteAction,
}: AuctionFormProps) {
  const [values, setValues] = useState<AuctionFormValues>(initialValues);
  const [errors, setErrors] = useState<Partial<Record<keyof AuctionFormValues, string>>>({});
  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [tab, setTab] = useState<"write" | "preview">("write");

  const dirty = useMemo(() => JSON.stringify(values) !== JSON.stringify(initialValues), [values, initialValues]);

  function setField<K extends keyof AuctionFormValues>(key: K, value: AuctionFormValues[K]) {
    setValues((prev) => ({ ...prev, [key]: value }));
  }

  function onInputChange(key: keyof AuctionFormValues, value: string | number | boolean) {
    setValues((prev) => ({ ...prev, [key]: value as never }));
  }

  function applyDurationDays() {
    if (!values.startDate || values.durationDays === "") return;
    const start = new Date(values.startDate);
    const end = new Date(start);
    end.setDate(end.getDate() + Number(values.durationDays));
    const yyyy = end.getFullYear();
    const mm = String(end.getMonth() + 1).padStart(2, "0");
    const dd = String(end.getDate()).padStart(2, "0");
    const hh = String(end.getHours()).padStart(2, "0");
    const min = String(end.getMinutes()).padStart(2, "0");
    setField("endDate", `${yyyy}-${mm}-${dd}T${hh}:${min}`);
  }

  async function handleSubmit(mode: "save" | "publish" | "draft") {
    const nextValues = {
      ...values,
      status: mode === "publish" ? ("active" as AuctionStatus) : mode === "draft" ? ("draft" as AuctionStatus) : values.status,
    };

    const nextErrors = validateAuctionForm(nextValues);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setSubmitting(true);
    try {
      await onSubmitAction(nextValues, mode);
    } finally {
      setSubmitting(false);
    }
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

  function handleFormSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void handleSubmit("save");
  }

  return (
    <form onSubmit={handleFormSubmit} className="space-y-5 rounded-2xl border border-white/10 bg-[#0c1426] p-5 md:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-white">{title}</h1>
          <p className="mt-1 text-sm text-slate-400">Manage listing details, scheduling, media and publication settings.</p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => onPreviewAction(values)}
            className="inline-flex items-center gap-2 rounded-lg border border-cyan-500/35 bg-cyan-500/10 px-3 py-2 text-sm text-cyan-200 hover:bg-cyan-500/20"
          >
            <Eye className="h-4 w-4" /> Preview
          </button>
          <button
            type="button"
            onClick={() => {
              setValues(initialValues);
              setErrors({});
            }}
            className="inline-flex items-center gap-2 rounded-lg border border-white/20 px-3 py-2 text-sm text-slate-200 hover:bg-white/10"
          >
            <RefreshCcw className="h-4 w-4" /> Reset Form
          </button>
        </div>
      </div>

      <section className="grid gap-4 sm:grid-cols-2">
        <Field label="Title" required error={errors.title}>
          <input
            value={values.title}
            maxLength={200}
            onChange={(event) => onInputChange("title", event.target.value)}
            className={inputClass(errors.title)}
          />
        </Field>

        <Field label="Category" required error={errors.category}>
          <select value={values.category} onChange={(event) => onInputChange("category", event.target.value)} className={inputClass(errors.category)}>
            <option className="bg-[#0c1426]" value="">Select category</option>
            {categories.map((category) => (
              <option className="bg-[#0c1426]" key={category} value={category}>{category}</option>
            ))}
          </select>
        </Field>

        <Field label="Condition" required>
          <select value={values.condition} onChange={(event) => onInputChange("condition", event.target.value)} className={inputClass()}>
            <option className="bg-[#0c1426]" value="new">New</option>
            <option className="bg-[#0c1426]" value="like_new">Like New</option>
            <option className="bg-[#0c1426]" value="used">Used</option>
            <option className="bg-[#0c1426]" value="refurbished">Refurbished</option>
          </select>
        </Field>

        <Field label="Item Location">
          <input value={values.itemLocation} onChange={(event) => onInputChange("itemLocation", event.target.value)} className={inputClass()} />
        </Field>

        <Field label="Seller" required error={errors.sellerId}>
          <select
            value={values.sellerId}
            disabled={sellerLocked}
            onChange={(event) => onInputChange("sellerId", event.target.value)}
            className={inputClass(errors.sellerId)}
          >
            <option className="bg-[#0c1426]" value="">Select seller</option>
            {sellers.map((seller) => (
              <option className="bg-[#0c1426]" key={seller.id} value={seller.id}>{seller.name}</option>
            ))}
          </select>
        </Field>

        <Field label="Auction Status">
          <select value={values.status} onChange={(event) => onInputChange("status", event.target.value)} className={inputClass()}>
            <option className="bg-[#0c1426]" value="draft">Draft</option>
            <option className="bg-[#0c1426]" value="pending">Pending Approval</option>
            <option className="bg-[#0c1426]" value="active">Active</option>
            <option className="bg-[#0c1426]" value="completed">Completed</option>
            <option className="bg-[#0c1426]" value="canceled">Canceled</option>
          </select>
        </Field>
      </section>

      <section>
        <div className="mb-2 flex items-center justify-between">
          <p className="text-sm text-slate-300">Description *</p>
          <div className="flex gap-2">
            <button type="button" onClick={() => setTab("write")} className={`rounded px-2 py-1 text-xs ${tab === "write" ? "bg-cyan-500/20 text-cyan-100" : "text-slate-300"}`}>Write</button>
            <button type="button" onClick={() => setTab("preview")} className={`rounded px-2 py-1 text-xs ${tab === "preview" ? "bg-cyan-500/20 text-cyan-100" : "text-slate-300"}`}>Preview</button>
          </div>
        </div>
        {tab === "write" ? (
          <textarea
            rows={5}
            value={values.description}
            onChange={(event) => onInputChange("description", event.target.value)}
            className={inputClass(errors.description)}
          />
        ) : (
          <div className="min-h-32 rounded-lg border border-white/15 bg-white/[0.03] p-3 text-sm text-slate-200 whitespace-pre-wrap">
            {values.description || "Nothing to preview"}
          </div>
        )}
        {errors.description ? <p className="mt-1 text-xs text-rose-300">{errors.description}</p> : null}
      </section>

      <section className="grid gap-4 sm:grid-cols-2">
        <Field label="Starting Price" required error={errors.startPrice}>
          <input type="number" min={0} value={values.startPrice} onChange={(event) => onInputChange("startPrice", Number(event.target.value))} className={inputClass(errors.startPrice)} />
        </Field>
        <Field label="Reserve Price" error={errors.reservePrice}>
          <input type="number" min={0} value={values.reservePrice} onChange={(event) => onInputChange("reservePrice", event.target.value === "" ? "" : Number(event.target.value))} className={inputClass(errors.reservePrice)} />
        </Field>
        <Field label="Bid Increment" required error={errors.bidIncrement}>
          <input type="number" min={1} value={values.bidIncrement} onChange={(event) => onInputChange("bidIncrement", Number(event.target.value))} className={inputClass(errors.bidIncrement)} />
        </Field>
        <Field label="Buy It Now Price" error={errors.buyNowPrice}>
          <input type="number" min={0} value={values.buyNowPrice} onChange={(event) => onInputChange("buyNowPrice", event.target.value === "" ? "" : Number(event.target.value))} className={inputClass(errors.buyNowPrice)} />
        </Field>
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        <Field label="Start Date & Time" required error={errors.startDate}>
          <input type="datetime-local" value={values.startDate} onChange={(event) => onInputChange("startDate", event.target.value)} className={inputClass(errors.startDate)} />
        </Field>
        <Field label="End Date & Time" required error={errors.endDate}>
          <input type="datetime-local" value={values.endDate} onChange={(event) => onInputChange("endDate", event.target.value)} className={inputClass(errors.endDate)} />
        </Field>
        <Field label="Duration (Days)">
          <div className="flex gap-2">
            <input
              type="number"
              min={1}
              value={values.durationDays}
              onChange={(event) => onInputChange("durationDays", event.target.value === "" ? "" : Number(event.target.value))}
              className={inputClass()}
            />
            <button type="button" onClick={applyDurationDays} className="rounded-lg border border-white/20 px-3 py-2 text-xs text-slate-200 hover:bg-white/10">Apply</button>
          </div>
        </Field>
      </section>

      <ImageUploadField
        primaryImage={values.primaryImage}
        additionalImages={values.additionalImages}
        onChangePrimaryAction={(url) => setField("primaryImage", url)}
        onChangeAdditionalAction={(images) => setField("additionalImages", images)}
        error={errors.primaryImage || errors.additionalImages}
      />

      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <Toggle label="Featured/Promoted" checked={values.isFeatured} onChange={(checked) => setField("isFeatured", checked)} />
        <Toggle label="Allow Best Offer" checked={values.allowBestOffer} onChange={(checked) => setField("allowBestOffer", checked)} />
        <Toggle label="Auto-renewal" checked={values.autoRenewal} onChange={(checked) => setField("autoRenewal", checked)} />
        <Toggle label="Shipping Available" checked={values.shippingAvailable} onChange={(checked) => setField("shippingAvailable", checked)} />
      </section>

      <div className="flex flex-wrap justify-end gap-2 border-t border-white/10 pt-4">
        <button type="button" onClick={onCancelAction} className="rounded-lg border border-white/15 px-4 py-2 text-sm text-slate-200 hover:bg-white/10">Cancel</button>
        {onDeleteAction ? (
          <button type="button" onClick={handleDelete} className="inline-flex items-center gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-2 text-sm text-rose-200 hover:bg-rose-500/20" disabled={deleting}>
            {deleting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />} Delete
          </button>
        ) : null}
        <button type="button" onClick={() => void handleSubmit("draft")} className="rounded-lg border border-white/15 px-4 py-2 text-sm text-slate-200 hover:bg-white/10" disabled={submitting}>Save as Draft</button>
        <button type="submit" className="rounded-lg bg-cyan-400 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-cyan-300 disabled:opacity-60" disabled={submitting || !dirty}>
          {submitting ? "Saving..." : submitLabel}
        </button>
        <button type="button" onClick={() => void handleSubmit("publish")} className="rounded-lg bg-emerald-400 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-emerald-300 disabled:opacity-60" disabled={submitting}>
          Save & Publish
        </button>
      </div>
    </form>
  );
}

function Field({
  label,
  required,
  error,
  children,
}: {
  label: string;
  required?: boolean;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block text-sm text-slate-300">
      <span>{label}{required ? " *" : ""}</span>
      <div className="mt-1">{children}</div>
      {error ? <p className="mt-1 text-xs text-rose-300">{error}</p> : null}
    </label>
  );
}

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (checked: boolean) => void }) {
  return (
    <label className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.02] px-3 py-2 text-sm text-slate-200">
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} className="h-4 w-4 rounded border-white/20 bg-transparent" />
      {label}
    </label>
  );
}

function inputClass(error?: string) {
  return `w-full rounded-lg border bg-white/5 px-3 py-2 text-sm text-white outline-none ${error ? "border-rose-500/50" : "border-white/15"}`;
}
