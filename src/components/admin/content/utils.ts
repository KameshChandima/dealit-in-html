import type { Page } from "./types";

export function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "2-digit",
  }).format(new Date(value));
}

export function formatDateTime(value: string) {
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

export function formatFileSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  const mb = kb / 1024;
  return `${mb.toFixed(2)} MB`;
}

export function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export function ensureUniqueSlug(slug: string, pages: Page[], currentId?: string) {
  let candidate = slug;
  let counter = 1;
  while (pages.some((page) => page.slug === candidate && page.id !== currentId)) {
    candidate = `${slug}-${counter}`;
    counter += 1;
  }
  return candidate;
}

export function seoScore(payload: {
  title: string;
  metaTitle: string;
  metaDescription: string;
  keywords: string[];
  content: string;
}) {
  let score = 0;
  if (payload.title.trim().length >= 8) score += 20;
  if (payload.metaTitle.trim().length > 0 && payload.metaTitle.length <= 60) score += 25;
  if (payload.metaDescription.trim().length > 0 && payload.metaDescription.length <= 160) score += 25;
  if (payload.keywords.length >= 2) score += 15;
  if (payload.content.replace(/<[^>]*>/g, "").trim().length >= 200) score += 15;
  return Math.min(100, score);
}

export function statusTone(status: string) {
  const normalized = status.toLowerCase();
  if (["published", "active"].includes(normalized)) return "green";
  if (["scheduled"].includes(normalized)) return "yellow";
  if (["draft", "inactive", "archived", "expired"].includes(normalized)) return "gray";
  return "gray";
}

export function calculateCtr(clicks: number, views: number) {
  if (!views) return 0;
  return (clicks / views) * 100;
}

export function todayIso() {
  return new Date().toISOString();
}

export function sortBy<T>(rows: T[], sortByKey: string, direction: "asc" | "desc") {
  const sorted = [...rows].sort((a, b) => {
    const left = (a as Record<string, unknown>)[sortByKey];
    const right = (b as Record<string, unknown>)[sortByKey];
    if (left === right) return 0;
    if (left === undefined || left === null) return -1;
    if (right === undefined || right === null) return 1;
    return left > right ? 1 : -1;
  });
  return direction === "asc" ? sorted : sorted.reverse();
}

export function paginate<T>(rows: T[], page: number, limit: number) {
  const total = rows.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = (safePage - 1) * limit;
  return {
    rows: rows.slice(start, start + limit),
    total,
    page: safePage,
    limit,
    totalPages,
  };
}
