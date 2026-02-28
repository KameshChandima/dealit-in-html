"use client";

import { useMemo, useState } from "react";
import type { FormEvent } from "react";
import { FieldGrid, FieldLabel, Input, Select, TextArea } from "./SettingsForm";
import type { DiscountCode } from "./types";
import { generateDiscountCode, validateDiscountCode } from "./utils";

type Props = {
  initial: DiscountCode;
  onSubmitAction: (payload: DiscountCode) => Promise<void>;
  onCancelAction: () => void;
  submitting: boolean;
};

export function DiscountEditorForm({ initial, onSubmitAction, onCancelAction, submitting }: Props) {
  const [values, setValues] = useState<DiscountCode>(initial);
  const [errors, setErrors] = useState<string[]>([]);

  const canSetMaxDiscount = values.type === "percentage";
  const limitedUsage = values.usageLimit !== null;

  const applyTargets = useMemo(
    () => [
      { key: "all", label: "All Items" },
      { key: "categories", label: "Specific Categories" },
      { key: "sellers", label: "Specific Sellers" },
      { key: "users", label: "Specific Users" },
    ] as const,
    [],
  );

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const issues = validateDiscountCode(values);
    setErrors(issues);
    if (issues.length) return;
    await onSubmitAction(values);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <FieldGrid>
        <FieldLabel label="Discount Code" help="Required. Use Generate Code for a quick unique value.">
          <div className="flex gap-2">
            <Input value={values.code} onChange={(event) => setValues((prev) => ({ ...prev, code: event.target.value.toUpperCase() }))} required />
            <button
              type="button"
              onClick={() => setValues((prev) => ({ ...prev, code: generateDiscountCode("DEAL") }))}
              className="rounded-lg border border-cyan-500/40 px-3 text-xs text-cyan-200 hover:bg-cyan-500/15"
            >
              Generate Code
            </button>
          </div>
        </FieldLabel>
        <FieldLabel label="Status">
          <Select value={values.status} onChange={(event) => setValues((prev) => ({ ...prev, status: event.target.value as DiscountCode["status"] }))}>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </Select>
        </FieldLabel>
      </FieldGrid>

      <FieldLabel label="Description">
        <TextArea rows={3} value={values.description} onChange={(event) => setValues((prev) => ({ ...prev, description: event.target.value }))} />
      </FieldLabel>

      <FieldGrid>
        <FieldLabel label="Discount Type">
          <div className="flex gap-4 text-sm">
            <label className="flex items-center gap-2">
              <input
                type="radio"
                checked={values.type === "percentage"}
                onChange={() => setValues((prev) => ({ ...prev, type: "percentage" }))}
              /> Percentage
            </label>
            <label className="flex items-center gap-2">
              <input type="radio" checked={values.type === "fixed"} onChange={() => setValues((prev) => ({ ...prev, type: "fixed" }))} /> Fixed Amount
            </label>
          </div>
        </FieldLabel>
        <FieldLabel label="Discount Value">
          <Input type="number" min={0} step="0.01" value={values.value} onChange={(event) => setValues((prev) => ({ ...prev, value: Number(event.target.value) }))} required />
        </FieldLabel>
        <FieldLabel label="Maximum Discount Limit" help="Only applies to percentage discounts.">
          <Input
            type="number"
            min={0}
            step="0.01"
            disabled={!canSetMaxDiscount}
            value={values.maxDiscount ?? ""}
            onChange={(event) =>
              setValues((prev) => ({ ...prev, maxDiscount: event.target.value === "" ? undefined : Number(event.target.value) }))
            }
          />
        </FieldLabel>
        <FieldLabel label="Minimum Purchase Required">
          <Input
            type="number"
            min={0}
            step="0.01"
            value={values.minimumPurchase ?? ""}
            onChange={(event) =>
              setValues((prev) => ({ ...prev, minimumPurchase: event.target.value === "" ? undefined : Number(event.target.value) }))
            }
          />
        </FieldLabel>
      </FieldGrid>

      <FieldGrid>
        <FieldLabel label="Valid From">
          <Input
            type="datetime-local"
            value={values.validFrom.slice(0, 16)}
            onChange={(event) => setValues((prev) => ({ ...prev, validFrom: new Date(event.target.value).toISOString() }))}
            required
          />
        </FieldLabel>
        <FieldLabel label="Valid To">
          <Input
            type="datetime-local"
            value={values.validTo ? values.validTo.slice(0, 16) : ""}
            onChange={(event) =>
              setValues((prev) => ({
                ...prev,
                validTo: event.target.value ? new Date(event.target.value).toISOString() : undefined,
              }))
            }
          />
        </FieldLabel>
        <FieldLabel label="Timezone">
          <Input value={values.timezone} onChange={(event) => setValues((prev) => ({ ...prev, timezone: event.target.value }))} />
        </FieldLabel>
        <FieldLabel label="Usage Limit Type">
          <div className="space-y-2 text-sm">
            <label className="flex items-center gap-2">
              <input
                type="radio"
                checked={!limitedUsage}
                onChange={() => setValues((prev) => ({ ...prev, usageLimit: null }))}
              /> Unlimited
            </label>
            <label className="flex items-center gap-2">
              <input
                type="radio"
                checked={limitedUsage}
                onChange={() => setValues((prev) => ({ ...prev, usageLimit: prev.usageLimit ?? 100 }))}
              /> Limited
            </label>
            {limitedUsage && (
              <Input
                type="number"
                min={1}
                value={values.usageLimit ?? ""}
                onChange={(event) => setValues((prev) => ({ ...prev, usageLimit: Number(event.target.value) }))}
              />
            )}
          </div>
        </FieldLabel>
      </FieldGrid>

      <FieldGrid>
        <FieldLabel label="Apply To">
          <Select value={values.applyTo} onChange={(event) => setValues((prev) => ({ ...prev, applyTo: event.target.value as DiscountCode["applyTo"] }))}>
            {applyTargets.map((target) => (
              <option key={target.key} value={target.key}>
                {target.label}
              </option>
            ))}
          </Select>
        </FieldLabel>
        <FieldLabel label="Applies To Price Basis">
          <Select value={values.appliesTo} onChange={(event) => setValues((prev) => ({ ...prev, appliesTo: event.target.value as DiscountCode["appliesTo"] }))}>
            <option value="item_price">Item Price</option>
            <option value="item_plus_shipping">Item + Shipping</option>
            <option value="total">Total</option>
          </Select>
        </FieldLabel>
        <FieldLabel label="Max Uses Per Customer">
          <Input
            type="number"
            min={1}
            value={values.maxPerCustomer ?? ""}
            onChange={(event) =>
              setValues((prev) => ({ ...prev, maxPerCustomer: event.target.value ? Number(event.target.value) : undefined }))
            }
          />
        </FieldLabel>
        <FieldLabel label="Exclude Categories (comma separated)">
          <Input
            value={values.excludeCategories.join(", ")}
            onChange={(event) =>
              setValues((prev) => ({
                ...prev,
                excludeCategories: event.target.value
                  .split(",")
                  .map((x) => x.trim())
                  .filter(Boolean),
              }))
            }
          />
        </FieldLabel>
      </FieldGrid>

      <FieldGrid>
        <label className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm">
          <input type="checkbox" checked={values.stackable} onChange={(event) => setValues((prev) => ({ ...prev, stackable: event.target.checked }))} />
          Stackable with other discounts
        </label>
        <label className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm">
          <input
            type="checkbox"
            checked={values.requiresMembership}
            onChange={(event) => setValues((prev) => ({ ...prev, requiresMembership: event.target.checked }))}
          />
          Requires membership
        </label>
        <label className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm">
          <input
            type="checkbox"
            checked={values.sendEmailOnCreate}
            onChange={(event) => setValues((prev) => ({ ...prev, sendEmailOnCreate: event.target.checked }))}
          />
          Send email notification
        </label>
      </FieldGrid>

      <FieldLabel label="Announcement Message">
        <TextArea rows={3} value={values.announcement} onChange={(event) => setValues((prev) => ({ ...prev, announcement: event.target.value }))} />
      </FieldLabel>

      {!!errors.length && (
        <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 p-3 text-sm text-rose-200">
          {errors.map((error) => (
            <p key={error}>• {error}</p>
          ))}
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        <button type="submit" disabled={submitting} className="rounded-lg bg-cyan-400 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-cyan-300 disabled:opacity-60">
          {submitting ? "Saving..." : "Save"}
        </button>
        <button type="button" onClick={onCancelAction} className="rounded-lg border border-white/15 px-4 py-2 text-sm hover:bg-white/10">
          Cancel
        </button>
      </div>
    </form>
  );
}
