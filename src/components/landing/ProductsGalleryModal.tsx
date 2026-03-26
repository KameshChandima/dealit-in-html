"use client";

import LiveLotCard from "./LiveLotCard";
import type { LotItem } from "./LotDetailModal";
import {
  ChevronDown,
  Search,
  X,
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";

export type GalleryProduct = LotItem & {
  status: string;
  condition: string;
};

type SortOption =
  | "price-asc"
  | "price-desc"
  | "ending-soon"
  | "recent"
  | "popular"
  | "bids";

type ProductsModalState = {
  filters: {
    category: string[];
    brand: string[];
    priceRange: { min: number; max: number };
    status: string[];
    condition: string[];
  };
  sort: SortOption;
  currentPage: number;
  itemsPerPage: number;
};

const CATEGORY_OPTIONS = [
  "All",
  "Watches",
  "Electronics",
  "Jewelry",
  "Art",
  "Collectibles",
];
const BRAND_OPTIONS = [
  "Rolex",
  "Omega",
  "Patek Philippe",
  "Cartier",
  "Audemars Piguet",
  "Tag Heuer",
  "IWC",
  "Panerai",
  "Breguet",
];
const STATUS_OPTIONS = ["All", "Live", "Ending Soon", "New", "Hot"];
const CONDITION_OPTIONS = ["All", "New", "Excellent", "Good", "Fair"];
const SORT_OPTIONS: { label: string; value: SortOption }[] = [
  { label: "Price: Low to High", value: "price-asc" },
  { label: "Price: High to Low", value: "price-desc" },
  { label: "Ending Soon", value: "ending-soon" },
  { label: "Recently Added", value: "recent" },
  { label: "Most Popular", value: "popular" },
  { label: "Most Bids", value: "bids" },
];

const ITEMS_PER_PAGE = [20, 40, 60, 100];
const ENDING_SOON_WINDOW_MS = 60 * 60 * 1000;

function parseLkr(value: string) {
  const num = Number(String(value).replace(/[^\d]/g, ""));
  return Number.isFinite(num) ? num : 0;
}

function seededScore(id: string) {
  return Array.from(id).reduce((acc, ch) => acc * 31 + ch.charCodeAt(0), 7);
}

function debounce<T>(fn: (value: T) => void, delay: number) {
  let timer: number | undefined;
  return (value: T) => {
    if (timer) window.clearTimeout(timer);
    timer = window.setTimeout(() => fn(value), delay);
  };
}

function getPageNumbers(current: number, total: number) {
  if (total <= 5) return Array.from({ length: total }, (_, i) => i + 1);
  const pages = new Set<number>();
  pages.add(1);
  pages.add(total);
  pages.add(current);
  pages.add(Math.max(2, current - 1));
  pages.add(Math.min(total - 1, current + 1));
  return Array.from(pages).sort((a, b) => a - b);
}

function getCompactPageNumbers(current: number, total: number) {
  if (total <= 3) return Array.from({ length: total }, (_, i) => i + 1);
  const start = Math.max(1, Math.min(current - 1, total - 2));
  return [start, start + 1, start + 2];
}

function getCompactPaginationTokens(current: number, total: number) {
  if (total <= 4) return Array.from({ length: total }, (_, i) => i + 1);
  const core = getCompactPageNumbers(current, total);
  const lastCore = core[core.length - 1];
  const tokens: Array<number | "ellipsis"> = [...core];
  if (lastCore < total - 1) tokens.push("ellipsis");
  if (lastCore < total) tokens.push(total);
  return tokens;
}

export default function ProductsGalleryModal({
  isOpen,
  onCloseAction,
  initialProducts = [],
  onProductClickAction,
  triggerRef,
}: {
  isOpen: boolean;
  onCloseAction: () => void;
  initialProducts: GalleryProduct[];
  onProductClickAction: (product: GalleryProduct) => void;
  triggerRef?: React.RefObject<HTMLElement | null>;
}) {
  const modalRef = useRef<HTMLDivElement>(null);
  const hasOpenedRef = useRef(false);
  const gridRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [state, setState] = useState<ProductsModalState>({
    filters: {
      category: [],
      brand: [],
      priceRange: { min: 0, max: 10_000_000 },
      status: [],
      condition: [],
    },
    sort: "ending-soon",
    currentPage: 1,
    itemsPerPage: 20,
  });

  useEffect(() => {
    if (!isOpen || typeof window === "undefined") return;
    const isMobile = window.matchMedia("(max-width: 639px)").matches;
    const id = window.setTimeout(() => {
      setState((prev) => ({
        ...prev,
        itemsPerPage: isMobile ? 4 : prev.itemsPerPage === 4 ? 20 : prev.itemsPerPage,
        currentPage: 1,
      }));
    }, 0);
    return () => window.clearTimeout(id);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCloseAction();
    };
    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [isOpen, onCloseAction]);

  useEffect(() => {
    if (!isOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) hasOpenedRef.current = true;
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const focusable = modalRef.current?.querySelectorAll<HTMLElement>(
      "button, [href], input, select, textarea, [tabindex]:not([tabindex='-1'])",
    );
    if (!focusable?.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const handleTab = (e: KeyboardEvent) => {
      if (e.key !== "Tab") return;
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", handleTab);
    return () => document.removeEventListener("keydown", handleTab);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const id = window.setTimeout(() => {
      modalRef.current?.querySelector<HTMLInputElement>("input")?.focus();
    }, 80);
    return () => window.clearTimeout(id);
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) return;
    if (!hasOpenedRef.current) return;
    if (triggerRef?.current) triggerRef.current.focus();
  }, [isOpen, triggerRef]);

  const debouncedUpdate = useMemo(
    () =>
      debounce((value: string) => {
        setDebouncedQuery(value.trim());
      }, 300),
    [],
  );

  useEffect(() => {
    const startId = window.setTimeout(() => setIsLoading(true), 0);
    debouncedUpdate(query);
    const id = window.setTimeout(() => setIsLoading(false), 320);
    return () => {
      window.clearTimeout(startId);
      window.clearTimeout(id);
    };
  }, [query, debouncedUpdate]);

  const updateFilter = useCallback(
    (key: keyof ProductsModalState["filters"], value: string) => {
      setState((prev) => {
        const current = prev.filters[key];
        const isArray = Array.isArray(current);
        if (!isArray) return prev;
        const values = current as string[];
        const next =
          value === "All"
            ? []
            : values.includes(value)
            ? values.filter((v) => v !== value)
            : [...values, value];
        return {
          ...prev,
          filters: { ...prev.filters, [key]: next },
          currentPage: 1,
        };
      });
    },
    [],
  );

  const updatePrice = (key: "min" | "max", value: number) => {
    setState((prev) => ({
      ...prev,
      filters: {
        ...prev.filters,
        priceRange: { ...prev.filters.priceRange, [key]: value },
      },
      currentPage: 1,
    }));
  };

  const filtered = useMemo(() => {
    const q = debouncedQuery.toLowerCase();
    const now = Date.now();
    return initialProducts.filter((item) => {
      const endTime = item.endAt ? new Date(item.endAt).getTime() : NaN;
      const hasEndTime = Number.isFinite(endTime);
      const isEnded = hasEndTime && endTime <= now;
      if (isEnded) return false;

      const matchesQuery = q
        ? [item.title, item.subtitle, item.brand, item.category, item.id]
            .filter(Boolean)
            .join(" ")
            .toLowerCase()
            .includes(q)
        : true;

      const matchesCategory =
        state.filters.category.length === 0 ||
        state.filters.category.includes(item.category);
      const matchesBrand =
        state.filters.brand.length === 0 ||
        state.filters.brand.includes(item.brand);
      const matchesStatus =
        state.filters.status.length === 0 ||
        state.filters.status.some((status) => {
          if (status === "Ending Soon") {
            if (!hasEndTime) return false;
            return endTime > now && endTime - now <= ENDING_SOON_WINDOW_MS;
          }
          if (status === "Live") {
            return item.status === "Live" && !isEnded;
          }
          return status === item.status;
        });
      const matchesCondition =
        state.filters.condition.length === 0 ||
        state.filters.condition.includes(item.condition);
      const price = parseLkr(item.price);
      const matchesPrice =
        price >= state.filters.priceRange.min &&
        price <= state.filters.priceRange.max;

      return (
        matchesQuery &&
        matchesCategory &&
        matchesBrand &&
        matchesStatus &&
        matchesCondition &&
        matchesPrice
      );
    });
  }, [debouncedQuery, initialProducts, state.filters]);

  const sorted = useMemo(() => {
    const items = [...filtered];
    switch (state.sort) {
      case "price-asc":
        return items.sort((a, b) => parseLkr(a.price) - parseLkr(b.price));
      case "price-desc":
        return items.sort((a, b) => parseLkr(b.price) - parseLkr(a.price));
      case "ending-soon":
        return items.sort(
          (a, b) =>
            new Date(a.endAt ?? 0).getTime() - new Date(b.endAt ?? 0).getTime(),
        );
      case "recent":
        return items.reverse();
      case "popular":
        return items.sort((a, b) => seededScore(b.id) - seededScore(a.id));
      case "bids":
        return items.sort((a, b) => seededScore(b.id) - seededScore(a.id));
      default:
        return items;
    }
  }, [filtered, state.sort]);

  const total = sorted.length;
  const totalPages = Math.max(1, Math.ceil(total / state.itemsPerPage));
  const currentPage = Math.min(state.currentPage, totalPages);
  const startIndex = (currentPage - 1) * state.itemsPerPage;
  const endIndex = Math.min(startIndex + state.itemsPerPage, total);
  const paged = sorted.slice(startIndex, endIndex);
  const isCompactMobile = state.itemsPerPage === 4;
  const compactTokens = isCompactMobile
    ? getCompactPaginationTokens(currentPage, totalPages)
    : [];
  const pageNumbers = isCompactMobile
    ? getCompactPageNumbers(currentPage, totalPages)
    : getPageNumbers(currentPage, totalPages);

  const setPage = (page: number) => {
    setState((prev) => ({ ...prev, currentPage: page }));
    gridRef.current?.scrollTo({ top: 0, behavior: "smooth" });
  };

  const clearFilters = () => {
    setState((prev) => ({
      ...prev,
      filters: {
        category: [],
        brand: [],
        priceRange: { min: 0, max: 10_000_000 },
        status: [],
        condition: [],
      },
      currentPage: 1,
    }));
  };

  if (!isOpen || typeof document === "undefined") return null;

  return createPortal(
    <>
      <div
        className="fixed inset-0 z-[9998] bg-black/60 backdrop-blur-md animate-[fadeIn_200ms_ease-out]"
        onClick={onCloseAction}
      />

      <div
        className="fixed inset-0 z-[9999] flex items-center justify-center p-4"
        onClick={onCloseAction}
      >
        <div
          ref={modalRef}
          className="relative w-full max-w-7xl max-h-[90vh] overflow-hidden rounded-3xl border-2 border-gray-200 bg-white shadow-[0_50px_200px_rgba(15,23,42,0.15)] dark:border-slate-200/10 dark:bg-slate-900 dark:shadow-[0_50px_200px_rgba(0,0,0,0.7)] animate-[modalIn_250ms_ease-out] flex flex-col"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            <div className="absolute -left-40 -top-40 h-[520px] w-[520px] rounded-full bg-emerald-500/[0.08] blur-[180px]" />
            <div className="absolute -right-40 top-0 h-[520px] w-[520px] rounded-full bg-cyan-500/[0.08] blur-[180px]" />
            <div className="absolute -bottom-40 left-1/3 h-[420px] w-[420px] rounded-full bg-violet-500/[0.06] blur-[150px]" />
          </div>

          {/* Header */}
          <div className="relative border-b border-gray-200 dark:border-slate-200/10 px-6 py-4 shrink-0">
            <div className="h-1 w-full rounded-full bg-gradient-to-r from-emerald-500 via-cyan-500 to-violet-500" />
            <div className="mt-4 flex items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-3">
                  <h2 className="text-xl font-black text-gray-900 dark:text-white">
                    Browse All Auctions
                  </h2>
                  <span className="whitespace-nowrap rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                    {total} Active Lots
                  </span>
                </div>
                <p className="mt-1 text-sm text-gray-500 dark:text-slate-400">
                  Search, filter, and compare premium lots in real time.
                </p>
              </div>
              <button
                onClick={onCloseAction}
                className="grid h-11 w-11 place-items-center rounded-xl border-2 border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-gray-600 dark:text-slate-400 transition hover:bg-gray-100 dark:hover:bg-slate-700 hover:text-gray-900 dark:hover:text-slate-200"
                aria-label="Close gallery"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Search */}
          <div className="relative border-b border-gray-200 dark:border-slate-200/10 px-6 py-4 shrink-0">
            <div className="pointer-events-none absolute inset-0 rounded-2xl bg-gradient-to-r from-emerald-500/20 via-cyan-500/20 to-violet-500/20 blur-2xl opacity-0 transition-opacity duration-300 focus-within:opacity-100" />
            <div className="relative flex items-center gap-3 rounded-2xl border-2 border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 px-4 py-3 transition-all focus-within:border-emerald-500/50">
              <Search className="h-5 w-5 text-gray-400 dark:text-slate-400" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by title, brand, category, or lot ID..."
                className="flex-1 bg-transparent text-sm text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-slate-500 outline-none"
              />
              {query.length > 0 && (
                <button
                  onClick={() => setQuery("")}
                  className="grid h-8 w-8 place-items-center rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-gray-500 dark:text-slate-400 transition hover:bg-gray-100 dark:hover:bg-slate-700 hover:text-gray-900 dark:hover:text-slate-200"
                  aria-label="Clear search"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>

          {/* Filters */}
          <div className="relative border-b border-gray-200 dark:border-slate-200/10 px-6 py-4 shrink-0">
            <div className="flex flex-nowrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setFiltersOpen((prev) => !prev)}
                  className="inline-flex items-center gap-2 rounded-xl border-2 border-gray-200 bg-gray-50 px-3 py-2 text-sm font-semibold text-gray-700 transition hover:border-gray-300 hover:bg-gray-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                >
                  <SlidersHorizontal className="h-4 w-4" />
                  Filters
                  <ChevronDown
                    className={`h-4 w-4 transition-transform ${
                      filtersOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
              </div>

              <div className="flex min-w-0 items-center gap-2">
                <div className="hidden text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-slate-500 sm:block">
                  Sort
                </div>
                <select
                  value={state.sort}
                  onChange={(e) =>
                    setState((prev) => ({
                      ...prev,
                      sort: e.target.value as SortOption,
                      currentPage: 1,
                    }))
                  }
                  className="w-[150px] rounded-xl border-2 border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-700 transition hover:border-gray-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 sm:w-auto"
                >
                  {SORT_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="mt-2 text-sm text-gray-500 dark:text-slate-400">
              Showing{" "}
              <span className="font-semibold text-gray-800 dark:text-white">
                {startIndex + 1}-{endIndex}
              </span>{" "}
              of{" "}
              <span className="font-semibold text-gray-800 dark:text-white">
                {total}
              </span>{" "}
              results
            </div>

            {filtersOpen && (
              <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3 animate-[fadeDown_200ms_ease-out]">
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-slate-500">
                    Category
                  </div>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {CATEGORY_OPTIONS.map((option) => {
                      const selected =
                        state.filters.category.length === 0 && option === "All"
                          ? true
                          : state.filters.category.includes(option);
                      return (
                        <button
                          key={option}
                          type="button"
                          onClick={() => updateFilter("category", option)}
                          className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
                            selected
                              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                              : "border-gray-200 bg-gray-50 text-gray-600 hover:border-gray-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400"
                          }`}
                        >
                          {option}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-slate-500">
                    Brand
                  </div>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {BRAND_OPTIONS.map((option) => {
                      const selected = state.filters.brand.includes(option);
                      return (
                        <button
                          key={option}
                          type="button"
                          onClick={() => updateFilter("brand", option)}
                          className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
                            selected
                              ? "border-cyan-500/30 bg-cyan-500/10 text-cyan-600 dark:text-cyan-400"
                              : "border-gray-200 bg-gray-50 text-gray-600 hover:border-gray-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400"
                          }`}
                        >
                          {option}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-slate-500">
                    Status
                  </div>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {STATUS_OPTIONS.map((option) => {
                      const selected =
                        state.filters.status.length === 0 && option === "All"
                          ? true
                          : state.filters.status.includes(option);
                      return (
                        <button
                          key={option}
                          type="button"
                          onClick={() => updateFilter("status", option)}
                          className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
                            selected
                              ? "border-violet-500/30 bg-violet-500/10 text-violet-600 dark:text-violet-400"
                              : "border-gray-200 bg-gray-50 text-gray-600 hover:border-gray-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400"
                          }`}
                        >
                          {option}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-slate-500">
                    Condition
                  </div>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {CONDITION_OPTIONS.map((option) => {
                      const selected =
                        state.filters.condition.length === 0 && option === "All"
                          ? true
                          : state.filters.condition.includes(option);
                      return (
                        <button
                          key={option}
                          type="button"
                          onClick={() => updateFilter("condition", option)}
                          className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
                            selected
                              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                              : "border-gray-200 bg-gray-50 text-gray-600 hover:border-gray-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400"
                          }`}
                        >
                          {option}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-slate-500">
                    Price Range
                  </div>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    <input
                      type="number"
                      min={0}
                      value={state.filters.priceRange.min}
                      onChange={(e) =>
                        updatePrice("min", Number(e.target.value || 0))
                      }
                      className="rounded-xl border-2 border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                      placeholder="Min"
                    />
                    <input
                      type="number"
                      min={0}
                      value={state.filters.priceRange.max}
                      onChange={(e) =>
                        updatePrice("max", Number(e.target.value || 0))
                      }
                      className="rounded-xl border-2 border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                      placeholder="Max"
                    />
                  </div>
                </div>

                <div className="flex flex-col justify-between gap-2">
                  <div className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-slate-500">
                    Active Filters
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {[
                      ...state.filters.category,
                      ...state.filters.brand,
                      ...state.filters.status,
                      ...state.filters.condition,
                    ].map((filter) => (
                      <span
                        key={filter}
                        className="inline-flex items-center gap-1 rounded-full border border-gray-200 bg-white px-2.5 py-1 text-xs font-semibold text-gray-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                      >
                        {filter}
                        <button
                          onClick={() => {
                            updateFilter("category", filter);
                            updateFilter("brand", filter);
                            updateFilter("status", filter);
                            updateFilter("condition", filter);
                          }}
                          className="text-gray-400 hover:text-gray-700 dark:hover:text-white"
                          aria-label={`Remove ${filter}`}
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </span>
                    ))}
                    {(state.filters.category.length > 0 ||
                      state.filters.brand.length > 0 ||
                      state.filters.status.length > 0 ||
                      state.filters.condition.length > 0) && (
                      <button
                        onClick={clearFilters}
                        className="text-xs font-semibold text-rose-500 hover:underline"
                      >
                        Clear all filters
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Grid - SCROLLABLE AREA */}
          <div
            ref={gridRef}
            className="relative flex-1 overflow-y-auto px-6 py-5"
          >
            {isLoading && (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {[...Array(8)].map((_, i) => (
                  <div
                    key={`skeleton-${i}`}
                    className="h-[320px] rounded-2xl border-2 border-gray-200 bg-gray-50 dark:border-slate-700 dark:bg-slate-800 animate-pulse"
                  />
                ))}
              </div>
            )}

            {!isLoading && total === 0 && (
              <div className="rounded-3xl border-2 border-dashed border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 p-10 text-center">
                <p className="text-lg font-semibold text-gray-900 dark:text-white">
                  No results found
                </p>
                <p className="mt-2 text-sm text-gray-500 dark:text-slate-400">
                  {debouncedQuery
                    ? `No results for "${debouncedQuery}"`
                    : "Try adjusting your filters"}
                </p>
              </div>
            )}

            {!isLoading && total > 0 && (
              <div className="grid auto-rows-fr grid-cols-2 gap-2 sm:grid-cols-2 sm:gap-3 md:grid-cols-3 lg:grid-cols-4">
                {paged.map((item, index) => (
                  <div
                    key={item.id}
                    className="h-full"
                    style={{
                      animation: `fadeInStagger 400ms ease-out ${
                        index * 50
                      }ms both`,
                    }}
                  >
                    <LiveLotCard
                      item={item}
                    onClickAction={() => onProductClickAction(item)}
                      showWatchlist
                      mobileCompact
                      className="min-w-0"
                      active={false}
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Pagination - STICKY BOTTOM */}
          <div className="sticky bottom-0 border-t border-gray-200 dark:border-slate-200/10 bg-white/95 dark:bg-slate-900/95 backdrop-blur px-6 py-4 shrink-0">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="hidden text-sm text-gray-500 dark:text-slate-400 sm:block">
                Showing {startIndex + 1}-{endIndex} of {total}
              </div>
              <div className="flex w-full items-center justify-center gap-1 sm:w-auto sm:gap-2">
                <button
                  onClick={() => setPage(Math.max(1, currentPage - 1))}
                  disabled={currentPage === 1}
                  className="inline-flex items-center gap-1.5 rounded-xl border-2 border-gray-200 bg-gray-50 px-2.5 py-1.5 text-xs font-semibold text-gray-700 transition disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 sm:gap-2 sm:px-3 sm:py-2 sm:text-sm"
                >
                  <ChevronLeft className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                  Previous
                </button>
                <div className="flex items-center gap-1 whitespace-nowrap">
                  {isCompactMobile
                    ? compactTokens.map((token, i) =>
                        token === "ellipsis" ? (
                          <span key={`ellipsis-${i}`} className="px-1 text-gray-400">
                            …
                          </span>
                        ) : (
                          <button
                            key={token}
                            onClick={() => setPage(token)}
                            className={`h-8 w-8 rounded-lg text-xs font-semibold transition sm:h-9 sm:w-9 sm:text-sm ${
                              token === currentPage
                                ? "bg-emerald-500 text-white shadow"
                                : "border border-gray-200 bg-white text-gray-600 hover:bg-gray-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                            }`}
                          >
                            {token}
                          </button>
                        ),
                      )
                    : pageNumbers.map((page, i) => {
                        const showEllipsis =
                          i > 0 &&
                          page - pageNumbers[i - 1] > 1;
                        return (
                          <span key={page}>
                            {showEllipsis && (
                              <span className="px-2 text-gray-400">…</span>
                            )}
                            <button
                              onClick={() => setPage(page)}
                              className={`h-8 w-8 rounded-lg text-xs font-semibold transition sm:h-9 sm:w-9 sm:text-sm ${
                                page === currentPage
                                  ? "bg-emerald-500 text-white shadow"
                                  : "border border-gray-200 bg-white text-gray-600 hover:bg-gray-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                              }`}
                            >
                              {page}
                            </button>
                          </span>
                        );
                      })}
                </div>
                <button
                  onClick={() => setPage(Math.min(totalPages, currentPage + 1))}
                  disabled={currentPage === totalPages}
                  className="inline-flex items-center gap-1.5 rounded-xl border-2 border-gray-200 bg-gray-50 px-2.5 py-1.5 text-xs font-semibold text-gray-700 transition disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 sm:gap-2 sm:px-3 sm:py-2 sm:text-sm"
                >
                  Next
                  <ChevronRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                </button>
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-slate-400">
                Items per page
                <select
                  value={state.itemsPerPage}
                  onChange={(e) =>
                    setState((prev) => ({
                      ...prev,
                      itemsPerPage: Number(e.target.value),
                      currentPage: 1,
                    }))
                  }
                  className="rounded-xl border-2 border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-700 transition hover:border-gray-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  {ITEMS_PER_PAGE.map((value) => (
                    <option key={value} value={value}>
                      {value}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style jsx global>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }
        @keyframes modalIn {
          from {
            opacity: 0;
            transform: scale(0.95) translateY(10px);
          }
          to {
            opacity: 1;
            transform: scale(1) translateY(0);
          }
        }
        @keyframes fadeDown {
          from {
            opacity: 0;
            transform: translateY(-8px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        @keyframes fadeInStagger {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </>,
    document.body,
  );
}
