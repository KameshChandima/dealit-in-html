"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { formatBidRange } from "@/lib/bidRange";
import type { LotItem } from "@/components/landing/LotDetailModal";
import {
  Search,
  X,
  ArrowRight,
  TrendingUp,
  Clock,
  Flame,
  Tag,
} from "lucide-react";

export type SearchResult = {
  id: string;
  type: "product" | "auction" | "category";
  title: string;
  subtitle?: string;
  category: string;
  brand?: string;
  price?: string;
  image?: string;
  tag?: string;
  href: string;
};

const MOCK_RESULTS: SearchResult[] = [
  {
    id: "AUC-201",
    type: "auction",
    title: "TAG Heuer Carrera",
    subtitle: "Tourbillon Extreme Sport",
    category: "Watches",
    brand: "TAG Heuer",
    price: "LKR 2,850,000",
    image:
      "https://cdn.shopify.com/s/files/1/0125/7792/files/TAGHeuerCarreraChronographTourbillonExtremeSportTH-CarbonspringLimitedEditionWatchCBU5091.FT63054_large.png?v=1756978044",
    tag: "Hot",
    href: "/auctions/auc-201",
  },
  {
    id: "AUC-202",
    type: "auction",
    title: "Panerai Submersible",
    subtitle: "S Brabus Limited Edition",
    category: "Watches",
    brand: "Panerai",
    price: "LKR 3,250,000",
    image:
      "https://cdn.shopify.com/s/files/1/0125/7792/files/PaneraiWatchSubmersibleSBrabusLimitedEditionPAM014032_large.png?v=1730894126",
    tag: "Limited",
    href: "/auctions/auc-202",
  },
  {
    id: "PRD-110",
    type: "product",
    title: "Rolex Submariner",
    subtitle: "Date 126610LN",
    category: "Watches",
    brand: "Rolex",
    price: "LKR 4,150,000",
    image:
      "https://cdn.shopify.com/s/files/1/0125/7792/files/RolexSubmarinerDate126610LN_large.png?v=1695303221",
    tag: "Trending",
    href: "/products/prd-110",
  },
  {
    id: "PRD-208",
    type: "product",
    title: "Omega Speedmaster",
    subtitle: "Moonwatch Professional",
    category: "Watches",
    brand: "Omega",
    price: "LKR 2,450,000",
    image:
      "https://cdn.shopify.com/s/files/1/0125/7792/files/OmegaSpeedmasterMoonwatch_large.png?v=1695303221",
    tag: "Classic",
    href: "/products/prd-208",
  },
  {
    id: "CAT-01",
    type: "category",
    title: "Watches",
    category: "Category",
    href: "/collections/watches",
  },
  {
    id: "CAT-02",
    type: "category",
    title: "Luxury Accessories",
    category: "Category",
    href: "/collections/luxury-accessories",
  },
  {
    id: "AUC-214",
    type: "auction",
    title: "Cartier Santos",
    subtitle: "Large Model",
    category: "Watches",
    brand: "Cartier",
    price: "LKR 1,980,000",
    image:
      "https://cdn.shopify.com/s/files/1/0125/7792/files/CartierSantosLarge_large.png?v=1695303221",
    tag: "Ending Soon",
    href: "/auctions/auc-214",
  },
  {
    id: "PRD-330",
    type: "product",
    title: "IWC Portugieser",
    subtitle: "Automatic 40",
    category: "Watches",
    brand: "IWC",
    price: "LKR 2,150,000",
    image:
      "https://cdn.shopify.com/s/files/1/0125/7792/files/IWCPortugieserAutomatic40_large.png?v=1695303221",
    tag: "Editor Pick",
    href: "/products/prd-330",
  },
  {
    id: "CAT-03",
    type: "category",
    title: "Limited Editions",
    category: "Category",
    href: "/collections/limited-editions",
  },
];

const TRENDING_ITEMS = MOCK_RESULTS.filter(
  (item) => item.type !== "category",
).slice(0, 4);

const HISTORY_KEY = "dealit.search.history";
const MAX_HISTORY = 5;
const RESULTS_LIMIT = 6;
const PENDING_LOT_KEY = "dealit.pending-lot-detail";

function normalize(str: string) {
  return str.toLowerCase().trim();
}

function toLotItem(result: SearchResult): LotItem {
  return {
    id: result.id,
    title: result.title,
    subtitle: result.subtitle ?? "",
    price: result.price ?? "LKR 0",
    tag: result.tag ?? (result.type === "auction" ? "Live" : "Featured"),
    brand: result.brand ?? "Other",
    category: result.category || "Watches",
    image:
      result.image ??
      "https://cdn.shopify.com/s/files/1/0125/7792/files/PaneraiWatchSubmersibleSBrabusLimitedEditionPAM014032_large.png?v=1730894126",
  };
}

function highlightText(text: string, query: string) {
  const safeQuery = query.trim();
  if (!safeQuery) return text;
  const escaped = safeQuery.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const regex = new RegExp(`(${escaped})`, "ig");
  return text.split(regex).map((part, index) => {
    if (part.toLowerCase() !== safeQuery.toLowerCase()) return part;
    return (
      <mark
        key={`${part}-${index}`}
        className="rounded bg-emerald-500/15 px-1 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300"
      >
        {part}
      </mark>
    );
  });
}

export default function SearchModal({
  isOpen,
  onCloseAction,
  data = MOCK_RESULTS,
}: {
  isOpen: boolean;
  onCloseAction: () => void;
  data?: SearchResult[];
}) {
  const router = useRouter();
  const pathname = usePathname();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState<string[]>([]);
  const [activeIndex, setActiveIndex] = useState(-1);

  useEffect(() => {
    if (!isOpen) return;
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCloseAction();
    };
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("keydown", handleEscape);
    };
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
    if (!isOpen) return;
    const saved =
      typeof window !== "undefined"
        ? window.localStorage.getItem(HISTORY_KEY)
        : null;
    let historyTimer: number | null = null;
    if (saved && saved.trim().length > 0) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          const next = parsed.slice(0, MAX_HISTORY);
          historyTimer = window.setTimeout(() => setHistory(next), 0);
        }
      } catch {
        historyTimer = window.setTimeout(() => setHistory([]), 0);
      }
    }
    const id = window.setTimeout(() => inputRef.current?.focus(), 80);
    return () => {
      if (historyTimer) window.clearTimeout(historyTimer);
      window.clearTimeout(id);
    };
  }, [isOpen]);

  useEffect(() => {
    const startId = window.setTimeout(() => setLoading(true), 0);
    const id = window.setTimeout(() => {
      setDebouncedQuery(query.trim());
      setLoading(false);
      setActiveIndex(-1);
    }, 400);
    return () => {
      window.clearTimeout(startId);
      window.clearTimeout(id);
    };
  }, [query]);

  const updateHistory = useCallback((value: string) => {
    const trimmed = value.trim();
    if (!trimmed || typeof window === "undefined") return;
    setHistory((prev) => {
      const next = [trimmed, ...prev.filter((h) => h !== trimmed)].slice(
        0,
        MAX_HISTORY,
      );
      window.localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const results = useMemo(() => {
    if (!debouncedQuery) return [];
    const q = normalize(debouncedQuery);
    return data.filter((item) => {
      const haystack = [
        item.title,
        item.subtitle,
        item.category,
        item.brand,
        item.id,
        item.tag,
      ]
        .filter(Boolean)
        .join(" ");
      return normalize(haystack).includes(q);
    });
  }, [debouncedQuery, data]);

  const grouped = useMemo(() => {
    const products = results.filter((r) => r.type === "product");
    const auctions = results.filter((r) => r.type === "auction");
    const categories = results.filter((r) => r.type === "category");
    return { products, auctions, categories };
  }, [results]);

  const flatResults = useMemo(() => {
    const ordered = [
      ...grouped.products.slice(0, RESULTS_LIMIT),
      ...grouped.auctions.slice(0, RESULTS_LIMIT),
      ...grouped.categories.slice(0, RESULTS_LIMIT),
    ];
    return ordered;
  }, [grouped]);

  const totalResults = results.length;

  const handleSelect = useCallback(
    (item: SearchResult | null) => {
      if (item) {
        updateHistory(query);
        onCloseAction();
        if (item.type === "product" || item.type === "auction") {
          const lot = toLotItem(item);
          if (typeof window !== "undefined") {
            if (pathname === "/landing") {
              window.dispatchEvent(
                new CustomEvent("open-lot-detail-modal", { detail: lot }),
              );
              return;
            }
            window.sessionStorage.setItem(PENDING_LOT_KEY, JSON.stringify(lot));
          }
          router.push("/landing");
          return;
        }
        router.push(item.href);
        return;
      }
      if (!query.trim()) return;
      updateHistory(query);
      onCloseAction();
      router.push(`/search?q=${encodeURIComponent(query.trim())}`);
    },
    [onCloseAction, pathname, query, router, updateHistory],
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (!flatResults.length) {
        if (e.key === "Enter") handleSelect(null);
        return;
      }
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setActiveIndex((prev) =>
          prev < flatResults.length - 1 ? prev + 1 : 0,
        );
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        setActiveIndex((prev) =>
          prev > 0 ? prev - 1 : flatResults.length - 1,
        );
      }
      if (e.key === "Enter") {
        e.preventDefault();
        handleSelect(flatResults[activeIndex] ?? null);
      }
    },
    [activeIndex, flatResults, handleSelect],
  );

  if (!isOpen || typeof document === "undefined") return null;

  return createPortal(
    <>
      <div
        className="fixed inset-0 z-[9998] bg-black/60 backdrop-blur-md animate-[fadeIn_200ms_ease-out]"
        onClick={onCloseAction}
      />

      <div
        className="fixed inset-4 z-[9999] flex items-center justify-center pointer-events-none"
        onClick={onCloseAction}
      >
        <div
          className="relative w-full max-w-5xl max-h-[calc(100vh-32px)] overflow-hidden rounded-3xl border-2 border-gray-200 bg-white shadow-[0_50px_200px_rgba(15,23,42,0.18)] dark:border-slate-200/10 dark:bg-slate-900 dark:shadow-[0_50px_200px_rgba(0,0,0,0.7)] pointer-events-auto animate-[modalIn_250ms_ease-out]"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            <div className="absolute -left-32 -top-32 h-[420px] w-[420px] rounded-full bg-emerald-500/[0.08] blur-[160px]" />
            <div className="absolute -right-32 top-0 h-[420px] w-[420px] rounded-full bg-cyan-500/[0.08] blur-[160px]" />
            <div className="absolute -bottom-32 left-1/3 h-[360px] w-[360px] rounded-full bg-violet-500/[0.06] blur-[140px]" />
          </div>

          {/* Header */}
          <div className="relative flex flex-col gap-4 border-b border-gray-200 dark:border-slate-200/10 px-5 py-4 sm:px-6">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-slate-400">
                  Smart Search
                </p>
                <h2 className="text-lg font-black text-gray-900 dark:text-white sm:text-xl">
                  Find auctions, products, and categories
                </h2>
              </div>
              <button
                onClick={onCloseAction}
                className="grid h-11 w-11 place-items-center rounded-xl border-2 border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-gray-600 dark:text-slate-400 transition hover:bg-gray-100 dark:hover:bg-slate-700 hover:text-gray-900 dark:hover:text-slate-200"
                aria-label="Close search"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="relative">
              <div className="pointer-events-none absolute inset-0 rounded-2xl bg-gradient-to-r from-emerald-500/20 via-cyan-500/20 to-violet-500/20 blur-xl opacity-0 transition-opacity duration-300 focus-within:opacity-100" />
              <div className="relative flex items-center gap-3 rounded-2xl border-2 border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 px-4 py-3 transition-all focus-within:border-emerald-500/50">
                <Search className="h-5 w-5 text-gray-400 dark:text-slate-400" />
                <input
                  ref={inputRef}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={handleKeyDown}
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
          </div>

          {/* Content */}
          <div className="relative max-h-[calc(100vh-220px)] overflow-y-auto px-5 py-4 sm:px-6">
            {debouncedQuery && (
              <div className="mb-4 flex items-center justify-between text-sm text-gray-500 dark:text-slate-400">
                <span>
                  Found{" "}
                  <span className="font-semibold text-gray-800 dark:text-white">
                    {totalResults}
                  </span>{" "}
                  results for{" "}
                  <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                    “{debouncedQuery}”
                  </span>
                </span>
                {loading && (
                  <span className="flex items-center gap-2 text-xs">
                    <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                    Searching...
                  </span>
                )}
              </div>
            )}

            {loading && (
              <div className="space-y-3">
                {[...Array(3)].map((_, i) => (
                  <div
                    key={`skeleton-${i}`}
                    className="flex items-center gap-4 rounded-2xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 p-4 animate-pulse"
                  >
                    <div className="h-12 w-12 rounded-xl bg-gray-200 dark:bg-slate-700" />
                    <div className="flex-1 space-y-2">
                      <div className="h-4 w-1/2 rounded-full bg-gray-200 dark:bg-slate-700" />
                      <div className="h-3 w-1/3 rounded-full bg-gray-200 dark:bg-slate-700" />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {!loading && !debouncedQuery && (
              <div className="space-y-6">
                {history.length > 0 && (
                  <div>
                    <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-slate-500">
                      <Clock className="h-4 w-4" /> Recent searches
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {history.map((item) => (
                        <button
                          key={item}
                          onClick={() => setQuery(item)}
                          className="rounded-full border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2 text-sm font-semibold text-gray-700 dark:text-slate-300 transition hover:border-emerald-500/40 hover:text-emerald-600 dark:hover:text-emerald-400"
                        >
                          {item}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div>
                  <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-slate-500">
                    <TrendingUp className="h-4 w-4" /> Trending now
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {TRENDING_ITEMS.map((item) => (
                      <button
                        key={item.id}
                        onClick={() => handleSelect(item)}
                        className="group flex items-center gap-3 rounded-2xl border-2 border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 p-3 text-left transition hover:border-emerald-500/40 hover:shadow-sm"
                      >
                        {item.image ? (
                          <div className="h-12 w-12 overflow-hidden rounded-xl bg-white dark:bg-slate-900">
                            <Image
                              src={item.image}
                              alt={item.title}
                              width={48}
                              height={48}
                              className="h-full w-full object-contain"
                            />
                          </div>
                        ) : (
                          <div className="grid h-12 w-12 place-items-center rounded-xl bg-emerald-500/10 text-emerald-600">
                            <Tag className="h-5 w-5" />
                          </div>
                        )}
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-sm font-semibold text-gray-900 dark:text-white">
                            {item.title}
                          </div>
                          <div className="text-xs text-gray-500 dark:text-slate-400">
                            {item.category}
                          </div>
                        </div>
                        <ArrowRight className="h-4 w-4 text-gray-400 transition group-hover:translate-x-1 group-hover:text-emerald-500" />
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {!loading && debouncedQuery && totalResults === 0 && (
              <div className="rounded-3xl border-2 border-dashed border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 p-10 text-center">
                <p className="text-lg font-semibold text-gray-900 dark:text-white">
                  No results found
                </p>
                <p className="mt-2 text-sm text-gray-500 dark:text-slate-400">
                  Try searching for a different brand, category, or lot ID.
                </p>
              </div>
            )}

            {!loading && debouncedQuery && totalResults > 0 && (
              <div className="space-y-6">
                {[
                  {
                    label: "Products",
                    items: grouped.products,
                    icon: "bg-emerald-500/10 text-emerald-600",
                  },
                  {
                    label: "Auctions",
                    items: grouped.auctions,
                    icon: "bg-cyan-500/10 text-cyan-600",
                  },
                  {
                    label: "Categories",
                    items: grouped.categories,
                    icon: "bg-violet-500/10 text-violet-600",
                  },
                ].map((section) => {
                  if (section.items.length === 0) return null;
                  const visible = section.items.slice(0, RESULTS_LIMIT);
                  return (
                    <div key={section.label}>
                      <div className="mb-3 flex items-center justify-between">
                        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-slate-500">
                          <span
                            className={`grid h-6 w-6 place-items-center rounded-lg ${section.icon}`}
                          >
                            <Tag className="h-3.5 w-3.5" />
                          </span>
                          {section.label}
                        </div>
                        {section.items.length > RESULTS_LIMIT && (
                          <Link
                            href={`/search?type=${section.label.toLowerCase()}&q=${encodeURIComponent(
                              debouncedQuery,
                            )}`}
                            className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline"
                          >
                            View all {section.items.length} results
                          </Link>
                        )}
                      </div>

                      <div className="space-y-3">
                        {visible.map((item, index) => {
                          const flatIndex = flatResults.findIndex(
                            (r) => r.id === item.id,
                          );
                          const isActive = flatIndex === activeIndex;
                          const isCategory = item.type === "category";
                          const priceLabel =
                            item.type === "auction" ? "Bid Range" : "Price Range";

                          if (isCategory) {
                            return (
                              <button
                                key={item.id}
                                onClick={() => handleSelect(item)}
                                className={`group flex w-full items-center justify-between rounded-2xl border-2 px-4 py-3 text-left transition ${
                                  isActive
                                    ? "border-emerald-500/50 bg-emerald-500/10"
                                    : "border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 hover:border-emerald-500/40 hover:bg-white dark:hover:bg-slate-700"
                                }`}
                                style={{
                                  animation: "fadeUp 240ms ease-out forwards",
                                  animationDelay: `${index * 50}ms`,
                                  opacity: 0,
                                }}
                              >
                                <div className="flex items-center gap-3">
                                  <div className="grid h-12 w-12 place-items-center rounded-xl bg-violet-500/10 text-violet-600">
                                    <Tag className="h-5 w-5" />
                                  </div>
                                  <div>
                                    <div className="text-sm font-semibold text-gray-900 dark:text-white">
                                      {highlightText(item.title, debouncedQuery)}
                                    </div>
                                    <div className="text-xs text-gray-500 dark:text-slate-400">
                                      {item.category}
                                    </div>
                                  </div>
                                </div>
                                <ArrowRight className="h-4 w-4 text-gray-400 transition group-hover:translate-x-1 group-hover:text-emerald-500" />
                              </button>
                            );
                          }

                          return (
                            <button
                              key={item.id}
                              onClick={() => handleSelect(item)}
                              className={`group relative overflow-hidden rounded-2xl border-2 text-left transition-all duration-300 ${
                                isActive
                                  ? "border-emerald-500/50 bg-emerald-500/5 shadow-[0_0_30px_rgba(15,130,140,0.15)]"
                                  : "border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50 shadow-sm dark:border-slate-700 dark:bg-slate-900 dark:hover:border-slate-600 dark:hover:bg-slate-800"
                              }`}
                              style={{
                                animation: "fadeUp 240ms ease-out forwards",
                                animationDelay: `${index * 50}ms`,
                                opacity: 0,
                              }}
                            >
                              <div
                                className={`h-1 w-full bg-gradient-to-r ${
                                  isActive
                                    ? "from-emerald-500 via-cyan-500 to-violet-500"
                                    : "from-transparent via-gray-200 to-transparent dark:via-slate-700"
                                }`}
                              />

                              <div className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                                <div className="absolute -left-10 -top-10 h-28 w-28 rounded-full bg-emerald-500/10 blur-3xl" />
                                <div className="absolute -right-10 -bottom-10 h-28 w-28 rounded-full bg-cyan-500/10 blur-3xl" />
                              </div>

                              <div className="relative p-4">
                                <div className="flex items-start justify-between gap-3">
                                  <div className="min-w-0 flex-1">
                                    <div className="flex items-center gap-2">
                                      <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider dark:text-white/50">
                                        {item.id}
                                      </span>
                                      {item.tag && (
                                        <span className="inline-flex items-center gap-1 rounded bg-emerald-500/20 border border-emerald-500/30 px-1.5 py-0.5 text-[9px] font-bold text-emerald-600 dark:text-emerald-400">
                                          {item.tag.toLowerCase() === "hot" && (
                                            <Flame className="h-3 w-3" />
                                          )}
                                          {item.tag}
                                        </span>
                                      )}
                                    </div>
                                    <h3 className="mt-2 line-clamp-1 text-base font-bold text-gray-900 group-hover:text-emerald-600 transition-colors dark:text-white dark:group-hover:text-emerald-300">
                                      {highlightText(item.title, debouncedQuery)}
                                    </h3>
                                    {item.subtitle && (
                                      <p className="mt-0.5 text-xs text-gray-500 dark:text-slate-400">
                                        {highlightText(
                                          item.subtitle,
                                          debouncedQuery,
                                        )}
                                      </p>
                                    )}
                                  </div>
                                  <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                                    {item.type === "auction" ? "Live" : "New"}
                                  </div>
                                </div>

                                <div className="mt-3 flex flex-wrap gap-1.5">
                                  {item.brand && (
                                    <span className="rounded-lg bg-gray-100 px-2 py-1 text-[10px] font-semibold text-gray-600 dark:bg-white/10 dark:text-white/60">
                                      {highlightText(item.brand, debouncedQuery)}
                                    </span>
                                  )}
                                  <span className="rounded-lg bg-gray-100 px-2 py-1 text-[10px] font-semibold text-gray-600 dark:bg-white/10 dark:text-white/60">
                                    {highlightText(item.category, debouncedQuery)}
                                  </span>
                                </div>

                                <div className="relative mt-4 aspect-[4/3] w-full overflow-hidden rounded-xl border border-gray-200 bg-gray-50 dark:border-slate-700 dark:bg-gradient-to-br dark:from-white/5 dark:to-transparent">
                                  <div className="pointer-events-none absolute inset-0">
                                    <div className="absolute left-[20%] top-[20%] h-16 w-16 rounded-full bg-emerald-500/15 blur-2xl" />
                                    <div className="absolute right-[20%] bottom-[20%] h-16 w-16 rounded-full bg-cyan-500/10 blur-2xl" />
                                  </div>
                                  {item.image ? (
                                    <Image
                                      src={item.image}
                                      alt={item.title}
                                      fill
                                      sizes="(max-width: 1024px) 90vw, 420px"
                                      className="object-contain p-4 drop-shadow-[0_15px_40px_rgba(0,0,0,0.4)] transition-transform duration-500 group-hover:scale-105"
                                    />
                                  ) : (
                                    <div className="grid h-full w-full place-items-center text-emerald-600">
                                      <Tag className="h-8 w-8" />
                                    </div>
                                  )}
                                  <div className="absolute inset-0 flex items-center justify-center bg-black/0 opacity-0 transition-all duration-300 group-hover:bg-black/40 group-hover:opacity-100">
                                    <span className="rounded-xl bg-white/10 border border-white/20 px-4 py-2 text-xs font-semibold text-white backdrop-blur-sm">
                                      View Details
                                    </span>
                                  </div>
                                </div>

                                <div className="mt-4 flex items-center justify-between">
                                  <div>
                                    <div className="text-[10px] font-semibold uppercase tracking-wider text-gray-500 dark:text-white/40">
                                      {priceLabel}
                                    </div>
                                    <div className="mt-0.5 text-lg font-black text-gray-900 dark:text-white">
                                      {item.price ? formatBidRange(item.price) : "—"}
                                    </div>
                                  </div>
                                  <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                                    View Details
                                    <ArrowRight className="h-3.5 w-3.5" />
                                  </div>
                                </div>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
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
        @keyframes fadeUp {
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
