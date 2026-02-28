"use client";

import { ChangeEvent, FormEvent, useMemo, useState } from "react";
import { KeyRound, Loader2 } from "lucide-react";
import type { UserFormValues } from "./types";
import { validateUserForm } from "./utils";

type UserFormProps = {
  initialValues: UserFormValues;
  loading?: boolean;
  title: string;
  submitLabel: string;
  onSubmitAction: (values: UserFormValues) => Promise<void>;
  onCancelAction: () => void;
  onResetPasswordAction: () => Promise<void>;
};

export function UserForm({
  initialValues,
  loading = false,
  title,
  submitLabel,
  onSubmitAction,
  onCancelAction,
  onResetPasswordAction,
}: UserFormProps) {
  const [values, setValues] = useState<UserFormValues>(initialValues);
  const [errors, setErrors] = useState<Partial<Record<keyof UserFormValues, string>>>({});
  const [submitting, setSubmitting] = useState(false);
  const [resetting, setResetting] = useState(false);

  const dirty = useMemo(() => JSON.stringify(values) !== JSON.stringify(initialValues), [values, initialValues]);

  function setField<K extends keyof UserFormValues>(key: K, value: UserFormValues[K]) {
    setValues((prev) => ({ ...prev, [key]: value }));
  }

  function handleTextChange(key: keyof UserFormValues) {
    return (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
      const value = key === "commissionRate" ? Number(event.target.value) : event.target.value;
      setField(key, value as never);
    };
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validateUserForm(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setSubmitting(true);
    try {
      await onSubmitAction(values);
      setErrors({});
    } finally {
      setSubmitting(false);
    }
  }

  async function handleResetPassword() {
    setResetting(true);
    try {
      await onResetPasswordAction();
    } finally {
      setResetting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 rounded-2xl border border-white/10 bg-[#0c1426] p-5 md:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-white">{title}</h1>
          <p className="mt-1 text-sm text-slate-400">Update account details, permissions and verification controls.</p>
        </div>
        <button
          type="button"
          onClick={handleResetPassword}
          disabled={resetting}
          className="inline-flex items-center gap-2 rounded-lg border border-cyan-500/40 bg-cyan-500/10 px-3 py-2 text-sm text-cyan-200 transition hover:bg-cyan-500/20 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {resetting ? <Loader2 className="h-4 w-4 animate-spin" /> : <KeyRound className="h-4 w-4" />} Reset Password
        </button>
      </div>

      <section className="grid gap-4 sm:grid-cols-2">
        <InputField label="First Name" required value={values.firstName} onChange={handleTextChange("firstName")} error={errors.firstName} />
        <InputField label="Last Name" required value={values.lastName} onChange={handleTextChange("lastName")} error={errors.lastName} />
        <InputField label="Email" required type="email" value={values.email} onChange={handleTextChange("email")} error={errors.email} />
        <InputField label="Phone" value={values.phone} onChange={handleTextChange("phone")} error={errors.phone} />
        <InputField label="Username" required value={values.username} onChange={handleTextChange("username")} error={errors.username} />

        <SelectField
          label="User Type"
          value={values.userType}
          onChange={handleTextChange("userType")}
          options={[
            { value: "buyer", label: "Buyer" },
            { value: "seller", label: "Seller" },
            { value: "both", label: "Both" },
          ]}
        />

        <SelectField
          label="Status"
          value={values.status}
          onChange={handleTextChange("status")}
          options={[
            { value: "active", label: "Active" },
            { value: "suspended", label: "Suspended" },
            { value: "banned", label: "Banned" },
          ]}
        />

        <InputField
          label="Commission Rate (%)"
          type="number"
          min={0}
          max={100}
          step={0.1}
          value={String(values.commissionRate)}
          onChange={handleTextChange("commissionRate")}
          error={errors.commissionRate}
        />
      </section>

      <section className="grid gap-4">
        <TextAreaField label="Bio / Description" value={values.bio} onChange={handleTextChange("bio")} error={errors.bio} />
      </section>

      <section className="grid gap-4 sm:grid-cols-2">
        <InputField label="Address" value={values.address} onChange={handleTextChange("address")} />
        <InputField label="City" value={values.city} onChange={handleTextChange("city")} />
        <InputField label="State" value={values.state} onChange={handleTextChange("state")} />
        <InputField label="Postal Code" value={values.postalCode} onChange={handleTextChange("postalCode")} />
        <InputField label="Country" value={values.country} onChange={handleTextChange("country")} />
      </section>

      <section>
        <p className="mb-2 text-sm font-medium text-slate-300">Verification Status</p>
        <div className="grid gap-3 sm:grid-cols-3">
          <Checkbox
            label="Email Verified"
            checked={values.emailVerified}
            onChange={(checked) => setField("emailVerified", checked)}
          />
          <Checkbox
            label="Phone Verified"
            checked={values.phoneVerified}
            onChange={(checked) => setField("phoneVerified", checked)}
          />
          <Checkbox
            label="ID Verified"
            checked={values.idVerified}
            onChange={(checked) => setField("idVerified", checked)}
          />
        </div>
      </section>

      <div className="flex flex-wrap justify-end gap-2 border-t border-white/10 pt-4">
        <button
          type="button"
          onClick={onCancelAction}
          className="rounded-lg border border-white/15 px-4 py-2 text-sm text-slate-200 transition hover:bg-white/10"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={loading || submitting || !dirty}
          className="rounded-lg bg-cyan-400 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {submitting ? "Saving..." : submitLabel}
        </button>
      </div>
    </form>
  );
}

function fieldClassName(error?: string) {
  return `mt-1 w-full rounded-lg border bg-white/5 px-3 py-2 text-sm text-white outline-none transition focus:ring-2 focus:ring-cyan-400/30 ${
    error ? "border-rose-500/50" : "border-white/15"
  }`;
}

function InputField({
  label,
  error,
  required,
  ...props
}: {
  label: string;
  error?: string;
  required?: boolean;
} & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="block text-sm text-slate-300">
      <span>
        {label}
        {required ? " *" : ""}
      </span>
      <input {...props} className={fieldClassName(error)} />
      {error ? <span className="mt-1 block text-xs text-rose-300">{error}</span> : null}
    </label>
  );
}

function TextAreaField({
  label,
  error,
  ...props
}: {
  label: string;
  error?: string;
} & React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <label className="block text-sm text-slate-300">
      <span>{label}</span>
      <textarea {...props} rows={4} className={fieldClassName(error)} />
      {error ? <span className="mt-1 block text-xs text-rose-300">{error}</span> : null}
    </label>
  );
}

function SelectField({
  label,
  options,
  ...props
}: {
  label: string;
  options: Array<{ value: string; label: string }>;
} & React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <label className="block text-sm text-slate-300">
      <span>{label}</span>
      <select {...props} className={fieldClassName()}>
        {options.map((option) => (
          <option key={option.value} value={option.value} className="bg-[#0c1426]">
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}

function Checkbox({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.02] px-3 py-2 text-sm text-slate-200">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="h-4 w-4 rounded border-white/20 bg-transparent"
      />
      {label}
    </label>
  );
}
