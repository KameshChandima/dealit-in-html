import type {
  BidStatus,
  DisputePriority,
  DisputeReason,
  DisputeStatus,
  PaymentMethod,
  PaymentStatus,
} from "./types";

export function formatCurrencyLkr(value: number) {
  return new Intl.NumberFormat("en-LK", {
    style: "currency",
    currency: "LKR",
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-LK", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

export function formatDateTime(value: string) {
  return new Intl.DateTimeFormat("en-LK", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZoneName: "short",
  }).format(new Date(value));
}

export const bidStatusStyles: Record<BidStatus, string> = {
  winning: "bg-emerald-500/15 border-emerald-400/30 text-emerald-200",
  outbid: "bg-slate-500/15 border-slate-400/30 text-slate-200",
  canceled: "bg-rose-500/15 border-rose-400/30 text-rose-200",
};

export const paymentStatusStyles: Record<PaymentStatus, string> = {
  completed: "bg-emerald-500/15 border-emerald-400/30 text-emerald-200",
  pending: "bg-amber-500/15 border-amber-400/30 text-amber-200",
  failed: "bg-rose-500/15 border-rose-400/30 text-rose-200",
  refunded: "bg-orange-500/15 border-orange-400/30 text-orange-200",
};

export const disputeStatusStyles: Record<DisputeStatus, string> = {
  open: "bg-rose-500/15 border-rose-400/30 text-rose-200",
  under_review: "bg-amber-500/15 border-amber-400/30 text-amber-200",
  resolved: "bg-emerald-500/15 border-emerald-400/30 text-emerald-200",
  closed: "bg-sky-500/15 border-sky-400/30 text-sky-200",
};

export const disputePriorityStyles: Record<DisputePriority, string> = {
  high: "text-rose-300",
  medium: "text-amber-300",
  low: "text-emerald-300",
};

export const paymentMethodLabel: Record<PaymentMethod, string> = {
  credit_card: "Credit Card",
  paypal: "PayPal",
  bank_transfer: "Bank Transfer",
  apple_pay: "Apple Pay",
  cash_deposit: "Cash Deposit",
};

export const disputeReasonLabel: Record<DisputeReason, string> = {
  payment_issue: "Payment Issue",
  item_not_received: "Item Not Received",
  item_not_as_described: "Item Not As Described",
  other: "Other",
};

export function downloadCsv(filename: string, rows: Array<Record<string, string | number>>) {
  if (!rows.length || typeof window === "undefined") return;
  const headers = Object.keys(rows[0]);
  const csv = [
    headers.join(","),
    ...rows.map((row) => headers.map((key) => JSON.stringify(row[key] ?? "")).join(",")),
  ].join("\n");

  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const link = document.createElement("a");
  const url = URL.createObjectURL(blob);
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
