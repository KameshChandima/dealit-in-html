"use client";

import { isLoggedIn } from "@/lib/api";
import {
  X,
  Share2,
  TrendingUp,
  ChevronLeft,
  ChevronRight,
  Eye,
  Timer,
  Flame,
  Heart,
  Bell,
  ShieldCheck,
  BadgeCheck,
  Lock,
} from "lucide-react";
import Image from "next/image";
import { useEffect, useState, useMemo, useCallback, useRef } from "react";
import { createPortal } from "react-dom";
import BidButton from "./BidButton";

// ============================================================
// Inline LiveCountdown Component (to avoid import issues)
// ============================================================
function LiveCountdownInline({
  endAt,
  size = "sm",
  showIcon = true,
}: {
  endAt?: string | number | Date;
  size?: "sm" | "md";
  showIcon?: boolean;
}) {
  const [mounted, setMounted] = useState(false);
  const [now, setNow] = useState(0);

  const endMs = useMemo(() => {
    if (!endAt) return null;
    const d = endAt instanceof Date ? endAt : new Date(endAt);
    const t = d.getTime();
    return Number.isFinite(t) ? t : null;
  }, [endAt]);

  useEffect(() => {
    const tick = window.setTimeout(() => {
      setMounted(true);
      if (!endMs) return;
      setNow(Date.now());
    }, 0);
    if (!endMs) return () => window.clearTimeout(tick);
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => {
      window.clearInterval(id);
      window.clearTimeout(tick);
    };
  }, [endMs]);

  if (!mounted || !endMs) return null;

  const left = Math.max(0, endMs - now);
  const ended = left <= 0;
  const seconds = Math.floor(left / 1000);
  const hh = Math.floor(seconds / 3600);
  const mm = Math.floor((seconds % 3600) / 60);
  const ss = seconds % 60;
  const pad = (x: number) => String(x).padStart(2, "0");
  const timeText = hh > 0 ? `${hh}:${pad(mm)}:${pad(ss)}` : `${mm}:${pad(ss)}`;

  const redThreshold = 30 * 60 * 1000;
  const yellowThreshold = 60 * 60 * 1000;
  const isRed = left <= redThreshold;
  const isYellow = left <= yellowThreshold && left > redThreshold;

  const colors = ended
    ? "bg-gray-100 dark:bg-slate-100 border-gray-200 dark:border-slate-200 text-gray-500 dark:text-slate-500"
    : isRed
    ? "bg-rose-500/10 dark:bg-rose-500/20 border-rose-500/30 dark:border-rose-500/40 text-rose-500 dark:text-rose-400"
    : isYellow
    ? "bg-amber-500/10 dark:bg-amber-500/20 border-amber-500/30 dark:border-amber-500/40 text-amber-500 dark:text-amber-400"
    : "bg-emerald-500/10 dark:bg-emerald-500/20 border-emerald-500/30 dark:border-emerald-500/40 text-emerald-500 dark:text-emerald-400";

  const dotColor = ended
    ? "bg-gray-400 dark:bg-slate-400"
    : isRed
    ? "bg-rose-500 dark:bg-rose-400"
    : isYellow
    ? "bg-amber-500 dark:bg-amber-400"
    : "bg-emerald-500 dark:bg-emerald-400";
  const sizeClass = size === "sm" ? "px-3 py-1.5 text-xs" : "px-4 py-2 text-sm";

  return (
    <div
      className={`inline-flex items-center gap-2 rounded-xl border ${colors} ${sizeClass}`}
    >
      <span className="relative flex h-2 w-2">
        <span
          className={`absolute inline-flex h-full w-full rounded-full ${dotColor} ${
            !ended ? "animate-ping" : ""
          } opacity-60`}
        />
        <span
          className={`relative inline-flex h-2 w-2 rounded-full ${dotColor}`}
        />
      </span>
      {showIcon && <Timer className="h-3.5 w-3.5" />}
      <span className="font-bold">{ended ? "Ended" : timeText}</span>
    </div>
  );
}

// ============================================================
// Types
// ============================================================
export type LotItem = {
    id: string;
    title: string;
    subtitle: string;
    description?: string;
    price: string;
    tag: string;
    brand: string;
    category: string;
    image: string;
    images?: string[];
    endAt?: string | number | Date;
    prefillBidAmount?: number;
    fullDetails?: Array<{ label: string; value: string }>;
    conditionsOfBusiness?: string;
    userWon?: boolean; // Add this prop
};

type ModalProps = {
  item: LotItem;
  isOpen: boolean;
  onCloseAction: () => void;
};

// ============================================================
// Utility Functions
// ============================================================
function parseLkr(value: string) {
  const num = Number(String(value).replace(/[^\d]/g, ""));
  return Number.isFinite(num) ? num : 0;
}

function formatLkr(n: number) {
  return `${Math.max(0, Math.round(n)).toLocaleString("en-US")}`;
}

// ============================================================
// Main Component
// ============================================================
export default function LotDetailModal({
  item,
  isOpen,
  onCloseAction,
}: ModalProps) {
  const openAuthModal = () => {
    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("open-auth-modal", { detail: { mode: "login" } }),
      );
    }
  };
  const [mounted] = useState(() => typeof window !== "undefined");
  const [toast, setToast] = useState<string | null>(null);
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [now, setNow] = useState(0);
  const preloadedImagesRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    const id = setTimeout(() => {
      setLoadedSrc(null);
      setActiveImageIndex(0);
    }, 0);
    return () => clearTimeout(id);
  }, [item.id]);

  const basePrice = useMemo(() => parseLkr(item.price), [item.price]);
  const endMs = useMemo(() => {
    if (!item.endAt) return null;
    const d = item.endAt instanceof Date ? item.endAt : new Date(item.endAt);
    const t = d.getTime();
    return Number.isFinite(t) ? t : null;
  }, [item.endAt]);

  useEffect(() => {
    if (!endMs) return;
    const tick = window.setTimeout(() => setNow(Date.now()), 0);
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => {
      window.clearInterval(id);
      window.clearTimeout(tick);
    };
  }, [endMs]);

  const isEnded = useMemo(() => {
    if (!endMs) return false;
    return endMs <= now;
  }, [endMs, now]);
  const isStatusEnded =
    (item as LotItem & { status?: string }).status?.toLowerCase() === "ended";
  const isEndedOverall = isEnded || isStatusEnded;

  const currentBid = useMemo(() => {
    const seed = Array.from(item.id).reduce((a, c) => a + c.charCodeAt(0), 0);
    const jitter = ((seed % 18) - 6) / 100;
    return Math.round(basePrice * (1 + jitter));
  }, [basePrice, item.id]);

  const increment = useMemo(() => {
    if (currentBid < 1_000_000) return 25_000;
    if (currentBid < 2_000_000) return 50_000;
    if (currentBid < 5_000_000) return 100_000;
    return 150_000;
  }, [currentBid]);

  const bidders = useMemo(() => {
    const seed = Array.from(item.id).reduce(
      (a, c) => a * 31 + c.charCodeAt(0),
      7,
    );
    return 12 + (seed % 87);
  }, [item.id]);

  const watchers = useMemo(
    () => bidders + Math.floor(bidders * 0.6),
    [bidders],
  );
  const totalBids = useMemo(() => {
    const seed = Array.from(item.id).reduce((a, c) => a + c.charCodeAt(0), 0);
    return 8 + (seed % 25);
  }, [item.id]);

  const [bidAmount, setBidAmount] = useState<number>(0);

  useEffect(() => {
    const id = setTimeout(() => setBidAmount(0), 0);
    return () => clearTimeout(id);
  }, [item.id]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCloseAction();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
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
    if (isOpen) return;
    const id = setTimeout(() => {
      setBidAmount(0);
      setToast(null);
    }, 0);
    return () => clearTimeout(id);
  }, [isOpen]);

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 2500);
    return () => window.clearTimeout(id);
  }, [toast]);

  const placeBid = () => {
    if (isEndedOverall) {
      setToast("Auction ended");
      return;
    }
    if (typeof window !== "undefined" && !isLoggedIn()) {
      openAuthModal();
      return;
    }
    if (!Number.isFinite(bidAmount) || bidAmount <= 0) {
      setToast("Enter a valid positive bid amount");
      return;
    }
    const existingBidValues = [
      currentBid,
      ...bidHistory.map((bid) => parseLkr(bid.amount)),
    ];
    if (existingBidValues.includes(bidAmount)) {
      setToast("This bid amount already exists. Enter a unique bid.");
      return;
    }
    setToast(`Bid placed: ${formatLkr(bidAmount)}`);
  };

  // eslint-disable-next-line react-hooks/preserve-manual-memoization
  const bidHistory = useMemo(() => {
    const history = [];
    for (let i = 0, price = currentBid; i < 5; i++) {
      price = price - increment;
      if (price < basePrice * 0.85) break;
      history.push({
        user: `Bidder${(item.id.charCodeAt(0) + i) % 100}`,
        amount: formatLkr(price),
        time: `${(i + 1) * 3}m ago`,
      });
    }
    return history;
  }, [currentBid, increment, basePrice, item.id]);

  const detailsRows = useMemo(() => {
    const blocked = new Set(["seller", "views", "bids", "watching"]);
    const base = item.fullDetails?.length ? item.fullDetails : [];
    const filtered = base.filter(
      (detail) => !blocked.has(detail.label.trim().toLowerCase()),
    );

    const defaults: Array<{ label: string; value: string }> = [
      { label: "Brand", value: item.brand },
      { label: "Category", value: item.category },
      { label: "Condition", value: "Excellent" },
      { label: "Authenticity", value: "Verified" },
      { label: "Warranty Status", value: "12 months coverage" },
      { label: "Case Material", value: "Stainless Steel" },
      { label: "Movement", value: "Automatic" },
      { label: "Origin", value: "Swiss Made" },
    ];

    const seen = new Set(
      filtered.map((detail) => detail.label.trim().toLowerCase()),
    );
    const withDefaults = [
      ...filtered,
      ...defaults.filter(
        (detail) => !seen.has(detail.label.trim().toLowerCase()),
      ),
    ];

    return withDefaults.length ? withDefaults : defaults;
  }, [item.fullDetails, item.brand, item.category]);
  const isHotTag = item.tag?.toLowerCase() === "hot";
  const normalizeImage = useCallback((src: string) => {
    try {
      const url = new URL(src);
      if (url.hostname.includes("unsplash.com")) {
        url.searchParams.set("fm", "png");
        url.searchParams.set("q", "80");
        return url.toString();
      }
    } catch {
      // ignore invalid URLs; fall back to original
    }
    return src;
  }, []);

  const imageList = useMemo(() => {
    const list = (item.images?.length ? item.images : [item.image])
      .filter((image): image is string => Boolean(image))
      .map(normalizeImage);
    return list.length ? list : ["https://placehold.co/900x700?text=No+Image"];
  }, [item.image, item.images, normalizeImage]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    imageList.forEach((src) => {
      if (!src || preloadedImagesRef.current.has(src)) return;
      const img = new window.Image();
      img.src = src;
      preloadedImagesRef.current.add(src);
    });
  }, [imageList]);

  const handlePrevImage = () => {
    setActiveImageIndex((prev) =>
      prev === 0 ? imageList.length - 1 : prev - 1,
    );
  };

  const handleNextImage = () => {
    setActiveImageIndex((prev) =>
      prev === imageList.length - 1 ? 0 : prev + 1,
    );
  };

  if (!mounted || !isOpen) return null;

  return createPortal(
    <>
      <div
        className="fixed inset-0 z-[9999] bg-black/60 backdrop-blur-md animate-[fadeIn_200ms_ease-out]"
        onClick={onCloseAction}
      />

      <div
        className="fixed inset-2 z-[10000] flex items-center justify-center pointer-events-none sm:inset-4"
        onClick={onCloseAction}
      >
        <div
          className="relative w-full max-w-[calc(100vw-16px)] sm:max-w-6xl overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-[0_50px_200px_rgba(15,23,42,0.15)] dark:border-slate-200/10 dark:bg-slate-900 dark:shadow-[0_50px_200px_rgba(0,0,0,0.6)] pointer-events-auto animate-[modalIn_250ms_ease-out] transition-colors duration-300 flex flex-col"
          style={{ maxHeight: "calc(100vh - 24px)", height: "min(calc(100vh - 32px), 820px)" }}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            <div className="absolute -left-40 -top-40 h-[500px] w-[500px] rounded-full bg-[#0F828C]/[0.07] blur-[180px]" />
            <div className="absolute -right-40 top-0 h-[500px] w-[500px] rounded-full bg-[#78B9B5]/[0.07] blur-[180px]" />
            <div className="absolute -bottom-40 left-1/3 h-[400px] w-[400px] rounded-full bg-[#320A6B]/[0.05] blur-[150px]" />
          </div>

          {/* Header */}
          <div className="relative flex items-center justify-between gap-4 border-b border-gray-200 dark:border-slate-200/10 px-5 py-4 sm:px-6 flex-shrink-0">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-lg bg-gray-100 dark:bg-slate-800 px-2.5 py-1 text-xs font-bold text-gray-700 dark:text-slate-300">
                  {item.id}
                </span>
                <span
                  className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold ${
                    isHotTag
                      ? "bg-gradient-to-r from-amber-400/25 to-yellow-400/25 border border-amber-400/40 text-amber-600 dark:text-amber-400"
                      : "bg-gradient-to-r from-[#0F828C]/20 to-[#78B9B5]/20 border border-[#0F828C]/30 text-[#0F828C]"
                  }`}
                >
                  {isHotTag && <Flame className="h-3.5 w-3.5" />}
                  {item.tag}
                </span>
                <LiveCountdownInline endAt={item.endAt} size="sm" showIcon />
                {isEndedOverall && (
                  <span className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold ${
                    item.userWon
                      ? "bg-gradient-to-r from-emerald-400/25 to-green-400/25 border border-emerald-400/40 text-emerald-600 dark:text-emerald-400"
                      : "bg-gradient-to-r from-gray-400/25 to-slate-400/25 border border-gray-400/40 text-gray-600 dark:text-gray-400"
                  }`}>
                    {item.userWon ? "You Won" : "Ended"}
                  </span>
                )}
              </div>
              <h2 className="mt-2 truncate text-lg font-black text-gray-900 dark:text-white sm:text-xl">
                {item.title}
              </h2>
              {item.subtitle && (
                <p className="mt-1 text-xs font-semibold text-gray-600 dark:text-white/60">
                  {item.subtitle}
                </p>
              )}
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 px-2.5 py-1 text-[11px] font-semibold text-gray-700 dark:text-slate-200">
                  <Eye className="h-3.5 w-3.5" />
                  {watchers} Watching
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 px-2.5 py-1 text-[11px] font-semibold text-gray-700 dark:text-slate-200">
                  <TrendingUp className="h-3.5 w-3.5" />
                  {totalBids} Bids
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                className="grid h-11 w-11 place-items-center rounded-xl border-2 border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-gray-600 dark:text-slate-400 transition hover:bg-gray-100 dark:hover:bg-slate-700 hover:text-gray-900 dark:hover:text-slate-200"
                aria-label="Share"
              >
                <Share2 className="h-5 w-5" />
              </button>
              <button
                className="grid h-11 w-11 place-items-center rounded-xl border-2 border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-gray-600 dark:text-slate-400 transition hover:bg-gray-100 dark:hover:bg-slate-700 hover:text-gray-900 dark:hover:text-slate-200"
                onClick={onCloseAction}
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Content — fills remaining space, no outer scroll */}
          <div className="relative flex-1 min-h-0 p-5 sm:p-6">
            <div className="grid gap-5 h-full lg:grid-cols-[1.2fr_0.8fr]">
              {/* ── Left: Image panel — fixed height, never scrolls ── */}
              <div className="relative overflow-hidden rounded-2xl border-2 border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 flex flex-col">
                <div className="relative p-5 flex-1 flex flex-col min-h-0">
                  {/* Image fills available space */}
                  <div className="relative overflow-hidden rounded-2xl aspect-[4/3] sm:aspect-[16/10] lg:aspect-auto lg:flex-1 lg:min-h-0">
                    <div className="pointer-events-none absolute inset-0">
                      <div className="absolute left-[20%] top-[20%] h-40 w-40 rounded-full bg-[#0F828C]/20 blur-3xl" />
                      <div className="absolute right-[20%] bottom-[20%] h-40 w-40 rounded-full bg-[#78B9B5]/15 blur-3xl" />
                    </div>
                    {loadedSrc !== imageList[activeImageIndex] && (
                      <div className="absolute inset-0 animate-pulse bg-gray-100 dark:bg-slate-700 rounded-2xl" />
                    )}
                    <Image
                      key={imageList[activeImageIndex]}
                      src={imageList[activeImageIndex]}
                      alt={item.title}
                      fill
                      priority
                      className={`object-contain transition-all duration-500 ${
                        loadedSrc === imageList[activeImageIndex]
                          ? "opacity-100 scale-100"
                          : "opacity-0 scale-95"
                      }`}
                      onLoadingComplete={() => setLoadedSrc(imageList[activeImageIndex])}
                      onError={() => setLoadedSrc(imageList[activeImageIndex])}
                    />

                    {imageList.length > 1 && (
                      <>
                        <button
                          type="button"
                          onClick={handlePrevImage}
                          className="absolute left-3 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-white/30 bg-black/30 text-white transition hover:bg-black/50"
                          aria-label="Previous image"
                        >
                          <ChevronLeft className="h-5 w-5" />
                        </button>
                        <button
                          type="button"
                          onClick={handleNextImage}
                          className="absolute right-3 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-white/30 bg-black/30 text-white transition hover:bg-black/50"
                          aria-label="Next image"
                        >
                          <ChevronRight className="h-5 w-5" />
                        </button>
                      </>
                    )}
                  </div>

                  <div className="mt-4 flex-shrink-0">
                    <div className="flex w-full items-center justify-center gap-2 overflow-x-auto pb-1">
                      {imageList.slice(0, 5).map((src, index) => {
                        const isActive = index === activeImageIndex;
                        return (
                          <button
                            key={`${src}-${index}`}
                            type="button"
                            onClick={() => setActiveImageIndex(index)}
                            className={`relative h-16 w-16 flex-shrink-0 overflow-hidden rounded-xl border transition ${
                              isActive
                                ? "border-[#78B9B5] shadow-[0_0_0_2px_rgba(15,130,140,0.45),0_0_18px_rgba(120,185,181,0.5)]"
                                : "border-gray-200 dark:border-slate-700 hover:border-[#0F828C]/60"
                            }`}
                            aria-label={`View image ${index + 1}`}
                          >
                            <Image
                              src={src}
                              alt={`${item.title} thumbnail ${index + 1}`}
                              fill
                              className="object-cover"
                            />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Navigation removed */}
              </div>

              {/* ── Right: Bid / Details panel — only this panel scrolls ── */}
              <div className="flex flex-col gap-4 min-h-0">
                {/* Scrollable panel — themed scrollbar, only this scrolls */}
                <div className="lot-panel-scroll flex-1 min-h-0 overflow-y-auto rounded-2xl border-2 border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-4">
                  <div className="space-y-4 animate-[fadeIn_200ms_ease-out]">
                    <div className="rounded-2xl border border-slate-200/70 dark:border-white/10 bg-slate-50/80 dark:bg-white/[0.03] p-4">
                      <div className="text-sm font-bold text-gray-900 dark:text-white mb-2">
                        About This Lot
                      </div>
                      <p className="text-sm text-gray-600 dark:text-white/60 leading-relaxed">
                        {item.description ??
                          "Premium authenticated collectible in excellent condition. Place your bid and secure this verified lot."}
                      </p>
                    </div>
                    {/* Market Price Card */}
                    <div className="rounded-2xl border border-[#0F828C]/30 bg-gradient-to-br from-[#0F828C]/25 via-[#0F828C]/15 to-[#78B9B5]/20 dark:border-[#78B9B5]/50 dark:bg-slate-800/70 p-4">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-gray-600 dark:text-slate-200">
                          Market Price
                        </span>
                        <span className="flex items-center gap-1.5 text-xs text-[#0F828C] dark:text-[#78B9B5]">
                          <span className="relative flex h-2 w-2">
                            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#0F828C] dark:bg-[#78B9B5] opacity-75" />
                            <span className="relative inline-flex h-2 w-2 rounded-full bg-[#0F828C] dark:bg-[#78B9B5]" />
                          </span>
                          Live
                        </span>
                      </div>
                      <div className="mt-2 text-3xl font-black text-gray-900 dark:text-white">
                        {item.price}
                      </div>
                    </div>

                    <div className="space-y-3">
                      <div className="relative flex items-center rounded-xl border-2 border-[#78B9B5]/60 dark:border-[#0F828C]/60 bg-gradient-to-r from-[#0F828C]/10 via-[#78B9B5]/10 to-transparent dark:from-[#0F828C]/15 dark:via-[#78B9B5]/10 dark:to-slate-800 px-3 py-2">
                        <span className="pointer-events-none absolute left-3 top-1/2 flex -translate-y-1/2 items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-[#0F828C] dark:text-[#78B9B5]">
                          LKR
                          <span className="h-4 w-px bg-[#0F828C]/40 dark:bg-[#78B9B5]/40" />
                        </span>
                        <input
                          value={bidAmount ? formatLkr(bidAmount) : ""}
                          onChange={(e) =>
                            setBidAmount(parseLkr(e.target.value))
                          }
                          className="h-10 w-full bg-transparent pl-14 pr-2 text-left text-base font-semibold text-gray-900 dark:text-white outline-none placeholder:text-gray-400 dark:placeholder:text-slate-400 disabled:cursor-not-allowed disabled:text-gray-400 dark:disabled:text-slate-500"
                          placeholder={isEndedOverall ? "Auction ended" : "Enter LKR amount"}
                          inputMode="numeric"
                          disabled={isEndedOverall}
                        />
                      </div>
                      <div className="text-xs text-gray-500 dark:text-slate-400">
                        Any positive amount • Duplicates are not allowed
                      </div>
                    </div>

                    <BidButton
                      onClick={placeBid}
                      className="w-full py-4 text-base sm:h-14 sm:w-full"
                      labelClassName="text-base"
                      label={isEndedOverall ? "Ended" : "Bid"}
                      disabled={isEndedOverall}
                    />

                    <div className="grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        className="flex items-center justify-center gap-2 rounded-xl border border-gray-300 dark:border-slate-600 bg-transparent px-4 py-2.5 text-sm font-semibold text-gray-800 dark:text-white transition hover:border-[#0F828C]/60 hover:text-[#0F828C] dark:hover:text-[#78B9B5]"
                      >
                        <Heart className="h-4 w-4" />
                        Add to Wishlist
                      </button>
                      <button
                        type="button"
                        className="flex items-center justify-center gap-2 rounded-xl border border-gray-300 dark:border-slate-600 bg-transparent px-4 py-2.5 text-sm font-semibold text-gray-800 dark:text-white transition hover:border-[#0F828C]/60 hover:text-[#0F828C] dark:hover:text-[#78B9B5]"
                      >
                        <Bell className="h-4 w-4" />
                        Set Alert
                      </button>
                    </div>

                    <div className="rounded-2xl border border-gray-200 dark:border-slate-700/40 bg-white dark:bg-slate-900/80 p-4">
                      <div className="text-sm font-bold text-gray-900 dark:text-white mb-3">
                        Product Details
                      </div>
                      <div className="space-y-2 text-sm">
                        {detailsRows.map((detail, index) => (
                          <div
                            key={`${detail.label}-${index}`}
                            className="text-gray-700 dark:text-slate-200"
                          >
                            <span className="text-gray-500 dark:text-slate-400">
                              {detail.label}:
                            </span>{" "}
                            <span className="font-semibold text-gray-900 dark:text-white">
                              {detail.value}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {item.conditionsOfBusiness && (
                      <div className="rounded-xl border border-amber-300/40 bg-amber-50/70 dark:border-amber-500/30 dark:bg-amber-500/10 p-4">
                        <div className="text-sm font-bold text-amber-700 dark:text-amber-300 mb-1">
                          Conditions Of Business
                        </div>
                        <p className="text-sm text-gray-700 dark:text-slate-300 leading-relaxed">
                          {item.conditionsOfBusiness}
                        </p>
                      </div>
                    )}

                    <div className="rounded-2xl border border-gray-200 dark:border-slate-700/40 bg-white dark:bg-slate-900/80 p-4">
                      <div className="text-sm font-bold text-gray-900 dark:text-white mb-3">
                        Guarantee
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-sm text-gray-700 dark:text-slate-200">
                        <span className="inline-flex items-center gap-2">
                          <BadgeCheck className="h-4 w-4 text-emerald-500 dark:text-emerald-400" />
                          <span>Authentic Product</span>
                        </span>
                        <span className="inline-flex items-center gap-2">
                          <ShieldCheck className="h-4 w-4 text-cyan-500 dark:text-cyan-400" />
                          <span>Warranty Included</span>
                        </span>
                        <span className="inline-flex items-center gap-2">
                          <Lock className="h-4 w-4 text-amber-500 dark:text-amber-400" />
                          <span>Secure Payment</span>
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* <div className="hidden flex-shrink-0 items-center justify-center gap-4 text-xs text-gray-500 dark:text-slate-400 sm:flex">
                  <span className="flex items-center gap-1">
                    <Shield className="h-3.5 w-3.5 text-[#0F828C]" />
                    Secure
                  </span>
                  <span className="flex items-center gap-1">
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#78B9B5]" />
                    Verified
                  </span>
                  <span className="flex items-center gap-1">
                    <Zap className="h-3.5 w-3.5 text-[#065084]" />
                    Instant
                  </span>
                </div> */}
              </div>
            </div>
          </div>

          {/* Footer */}
          {/* <div className="relative flex-shrink-0 flex items-center justify-between border-t border-gray-200 dark:border-slate-700 px-5 py-3 sm:px-6">
            <span className="text-xs text-gray-500 dark:text-slate-400">
              Press ESC to close
            </span>
            <span className="text-xs text-gray-500 dark:text-slate-400">
              Premium Auctions
            </span>
          </div> */}
        </div>
      </div>

      {toast && (
        <div className="fixed left-1/2 top-8 z-[10001] -translate-x-1/2 animate-[slideDown_200ms_ease-out]">
          <div className="rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-5 py-3 text-sm font-semibold text-gray-900 dark:text-white shadow-[0_20px_60px_rgba(15,23,42,0.15)] backdrop-blur-xl">
            {toast}
          </div>
        </div>
      )}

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
        @keyframes slideDown {
          from {
            opacity: 0;
            transform: translate(-50%, -20px);
          }
          to {
            opacity: 1;
            transform: translate(-50%, 0);
          }
        }

        /* Themed scrollbar — only applied to the right panel */
        .lot-panel-scroll {
          scrollbar-width: thin;
          scrollbar-color: #0f828c40 transparent;
        }
        .lot-panel-scroll::-webkit-scrollbar {
          width: 5px;
        }
        .lot-panel-scroll::-webkit-scrollbar-track {
          background: transparent;
        }
        .lot-panel-scroll::-webkit-scrollbar-thumb {
          background: linear-gradient(180deg, #0f828c80, #78b9b580);
          border-radius: 999px;
        }
        .lot-panel-scroll::-webkit-scrollbar-thumb:hover {
          background: linear-gradient(180deg, #0f828c, #78b9b5);
        }

        /* Dark mode scrollbar */
        .dark .lot-panel-scroll {
          scrollbar-color: #78b9b540 transparent;
        }
        .dark .lot-panel-scroll::-webkit-scrollbar-thumb {
          background: linear-gradient(180deg, #0f828c60, #78b9b560);
        }
        .dark .lot-panel-scroll::-webkit-scrollbar-thumb:hover {
          background: linear-gradient(180deg, #0f828c, #78b9b5);
        }
      `}</style>
    </>,
    document.body,
  );
}
