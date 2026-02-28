"use client";

import { CheckCircle2, Info, XCircle } from "lucide-react";

export type ToastMessage = {
  id: string;
  type: "success" | "error" | "info";
  message: string;
};

type ToastStackProps = {
  toasts: ToastMessage[];
  onDismissAction: (id: string) => void;
};

const styles = {
  success: "border-emerald-500/40 bg-emerald-500/10 text-emerald-200",
  error: "border-rose-500/40 bg-rose-500/10 text-rose-200",
  info: "border-sky-500/40 bg-sky-500/10 text-sky-200",
};

function icon(type: ToastMessage["type"]) {
  if (type === "success") return <CheckCircle2 className="h-4 w-4" />;
  if (type === "error") return <XCircle className="h-4 w-4" />;
  return <Info className="h-4 w-4" />;
}

export function ToastStack({ toasts, onDismissAction }: ToastStackProps) {
  return (
    <div className="pointer-events-none fixed right-4 top-4 z-[60] flex w-full max-w-sm flex-col gap-2">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`pointer-events-auto flex items-start gap-2 rounded-xl border px-3 py-2 text-sm shadow-lg backdrop-blur ${styles[toast.type]}`}
        >
          <span className="mt-0.5">{icon(toast.type)}</span>
          <p className="flex-1">{toast.message}</p>
          <button
            type="button"
            onClick={() => onDismissAction(toast.id)}
            className="text-xs opacity-80 transition hover:opacity-100"
          >
            Close
          </button>
        </div>
      ))}
    </div>
  );
}
