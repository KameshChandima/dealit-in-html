"use client";

import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";

type SettingsFormProps = {
  title: string;
  description?: string;
  children: ReactNode;
  actions?: ReactNode;
};

export function SettingsForm({ title, description, children, actions }: SettingsFormProps) {
  return (
    <section className="rounded-2xl border border-white/10 bg-[#0f1729] p-5 shadow-[0_16px_40px_rgba(0,0,0,0.35)]">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-white md:text-base">{title}</h2>
          {description && <p className="mt-1 text-xs text-slate-400 md:text-sm">{description}</p>}
        </div>
        {actions}
      </div>
      <div className="space-y-4">{children}</div>
    </section>
  );
}

export function FieldGrid({ children }: { children: ReactNode }) {
  return <div className="grid gap-3 md:grid-cols-2">{children}</div>;
}

export function FieldLabel({ label, help, children }: { label: string; help?: string; children: ReactNode }) {
  return (
    <label className="block space-y-1 text-sm text-slate-200">
      <span className="font-medium">{label}</span>
      {help && <p className="text-xs text-slate-400">{help}</p>}
      {children}
    </label>
  );
}

export function Input(props: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={`w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white outline-none ring-cyan-400/40 focus:ring ${props.className ?? ""}`}
    />
  );
}

export function Select(props: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      {...props}
      className={`w-full rounded-lg border border-white/15 bg-[#111a2f] px-3 py-2 text-sm text-white outline-none ring-cyan-400/40 focus:ring ${props.className ?? ""}`}
    />
  );
}

export function TextArea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      {...props}
      className={`w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white outline-none ring-cyan-400/40 focus:ring ${props.className ?? ""}`}
    />
  );
}
