import type { DataPoint, PaginationParams, ReportFilters } from "./types";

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

export function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2 }).format(value);
}

export function formatPercent(value: number) {
  return `${value.toFixed(2)}%`;
}

export function severityClass(severity: string) {
  if (severity === "Critical") return "border-rose-500/40 bg-rose-500/15 text-rose-200";
  if (severity === "High") return "border-orange-500/40 bg-orange-500/15 text-orange-200";
  if (severity === "Medium") return "border-amber-500/40 bg-amber-500/15 text-amber-200";
  return "border-emerald-500/40 bg-emerald-500/15 text-emerald-200";
}

export function statusClass(status: string) {
  const normalized = status.toLowerCase();
  if (["ready", "active", "healthy", "completed", "approved", "resolved"].includes(normalized)) {
    return "border-emerald-500/40 bg-emerald-500/15 text-emerald-200";
  }
  if (["processing", "warning", "under review", "scheduled", "pending", "in progress"].includes(normalized)) {
    return "border-amber-500/40 bg-amber-500/15 text-amber-200";
  }
  if (["failed", "critical", "denied", "ignored", "paused"].includes(normalized)) {
    return "border-rose-500/40 bg-rose-500/15 text-rose-200";
  }
  return "border-slate-500/40 bg-slate-500/15 text-slate-200";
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

export function paginate<T>(rows: T[], pagination: PaginationParams) {
  const total = rows.length;
  const totalPages = Math.max(1, Math.ceil(total / pagination.limit));
  const page = Math.min(Math.max(1, pagination.page), totalPages);
  const start = (page - 1) * pagination.limit;
  return {
    rows: rows.slice(start, start + pagination.limit),
    total,
    page,
    limit: pagination.limit,
    totalPages,
  };
}

export function buildRangePreset(preset: string) {
  const end = new Date();
  const start = new Date();
  if (preset === "Today") {
    start.setHours(0, 0, 0, 0);
  } else if (preset === "Last 7 Days") {
    start.setDate(end.getDate() - 7);
  } else if (preset === "Last 30 Days") {
    start.setDate(end.getDate() - 30);
  } else if (preset === "Last 90 Days") {
    start.setDate(end.getDate() - 90);
  } else {
    start.setDate(end.getDate() - 30);
  }
  return {
    from: start.toISOString().slice(0, 10),
    to: end.toISOString().slice(0, 10),
  };
}

export function riskScoreFromFactors(factors: string[]) {
  const base = 25;
  const weight = factors.reduce((sum, factor) => sum + Math.min(25, factor.length * 1.2), 0);
  return Math.min(100, Math.round(base + weight));
}

export function convertToCsv<T extends Record<string, unknown>>(rows: T[]) {
  if (!rows.length) return "";
  const headers = Object.keys(rows[0]);
  const lines = [headers.join(",")];
  for (const row of rows) {
    lines.push(headers.map((header) => JSON.stringify(row[header] ?? "")).join(","));
  }
  return lines.join("\n");
}

export function trendDelta(points: DataPoint[]) {
  if (points.length < 2) return 0;
  const first = points[0].value;
  const last = points[points.length - 1].value;
  if (!first) return 0;
  return ((last - first) / first) * 100;
}

export function applyCommonFilters(filters: ReportFilters, defaults?: Partial<ReportFilters>): ReportFilters {
  return {
    search: filters.search || defaults?.search || "",
    status: filters.status || defaults?.status || "All",
    from: filters.from || defaults?.from,
    to: filters.to || defaults?.to,
    category: filters.category || defaults?.category,
    userType: filters.userType || defaults?.userType,
    severity: filters.severity || defaults?.severity,
    component: filters.component || defaults?.component,
    location: filters.location || defaults?.location,
    paymentMethod: filters.paymentMethod || defaults?.paymentMethod,
  };
}
