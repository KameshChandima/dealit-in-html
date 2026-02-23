import type { ComplianceStatus, ListResponse, PaginationParams } from "./types";

export function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "2-digit", year: "numeric" }).format(new Date(value));
}

export function formatDateTime(value: string) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

export function formatPercent(value: number) {
  return `${value.toFixed(1)}%`;
}

export function daysRemaining(deadline: string) {
  const diff = new Date(deadline).getTime() - Date.now();
  return Math.ceil(diff / 86400000);
}

export function daysElapsed(from: string) {
  return Math.max(0, Math.floor((Date.now() - new Date(from).getTime()) / 86400000));
}

export function futureIsoDate(days: number) {
  return new Date(Date.now() + days * 86400000).toISOString();
}

export function defaultDateRange(days = 30) {
  const end = new Date();
  const start = new Date(Date.now() - days * 86400000);
  return {
    from: start.toISOString().slice(0, 10),
    to: end.toISOString().slice(0, 10),
  };
}

export function isOverdue(deadline: string) {
  return daysRemaining(deadline) < 0;
}

export function calculateComplianceScore(items: ComplianceStatus[]) {
  if (!items.length) return 0;
  const total = items.reduce((sum, item) => sum + item.score, 0);
  return Number((total / items.length).toFixed(1));
}

export function complianceTone(score: number): "Green" | "Yellow" | "Red" {
  if (score >= 85) return "Green";
  if (score >= 70) return "Yellow";
  return "Red";
}

export function anonymizeData(value: string) {
  if (!value.includes("@")) return `${value.slice(0, 2)}***${value.slice(-2)}`;
  const [name, domain] = value.split("@");
  return `${name.slice(0, 2)}***@${domain}`;
}

export function applySearch<T>(rows: T[], query: string, toText: (row: T) => string) {
  if (!query.trim()) return rows;
  const lower = query.toLowerCase();
  return rows.filter((row) => toText(row).toLowerCase().includes(lower));
}

export function applyDateRange<T>(rows: T[], from: string | undefined, to: string | undefined, getDate: (row: T) => string) {
  return rows.filter((row) => {
    const ts = new Date(getDate(row)).getTime();
    if (from && ts < new Date(from).getTime()) return false;
    if (to && ts > new Date(to).getTime()) return false;
    return true;
  });
}

export function sortRows<T>(rows: T[], sortBy: string, sortDirection: "asc" | "desc") {
  const sorted = [...rows].sort((a, b) => {
    const left = (a as Record<string, unknown>)[sortBy];
    const right = (b as Record<string, unknown>)[sortBy];
    if (left === right) return 0;
    if (left === undefined || left === null) return -1;
    if (right === undefined || right === null) return 1;
    return left > right ? 1 : -1;
  });
  return sortDirection === "asc" ? sorted : sorted.reverse();
}

export function paginate<T>(rows: T[], pagination: PaginationParams): ListResponse<T> {
  const total = rows.length;
  const totalPages = Math.max(1, Math.ceil(total / pagination.limit));
  const page = Math.min(Math.max(1, pagination.page), totalPages);
  const start = (page - 1) * pagination.limit;
  return { rows: rows.slice(start, start + pagination.limit), total, page, limit: pagination.limit, totalPages };
}

export function toCsv<T extends Record<string, unknown>>(rows: T[]) {
  if (!rows.length) return "";
  const headers = Object.keys(rows[0]);
  return [headers.join(","), ...rows.map((row) => headers.map((h) => JSON.stringify(row[h] ?? "")).join(","))].join("\n");
}

export function priorityClass(priority: string) {
  if (priority === "High") return "border-rose-500/40 bg-rose-500/15 text-rose-200";
  if (priority === "Medium") return "border-orange-500/40 bg-orange-500/15 text-orange-200";
  return "border-amber-500/40 bg-amber-500/15 text-amber-200";
}

export function statusClass(status: string) {
  const normalized = status.toLowerCase();
  if (["resolved", "completed", "approved", "active", "green", "verified"].includes(normalized)) return "border-emerald-500/40 bg-emerald-500/15 text-emerald-200";
  if (["new", "underreview", "under review", "in progress", "pending", "yellow", "flagged", "appealed"].includes(normalized)) return "border-amber-500/40 bg-amber-500/15 text-amber-200";
  return "border-rose-500/40 bg-rose-500/15 text-rose-200";
}
