"use client";

import LotDetailModal, { type LotItem } from "./LotDetailModal";
import { isLoggedIn } from "@/lib/api";
import {
  ChevronLeft,
  ChevronRight,
  Users,
  TrendingUp,
  Eye,
  Sparkles,
  Info,
} from "lucide-react";
import Image from "next/image";
import React, {
  useEffect,
  useMemo,
  useState,
  useCallback,
  useRef,
} from "react";
import { createPortal } from "react-dom";
import BidButton from "./BidButton";

export type Item = LotItem;

type HeroSectionProps = {
  current: Item;
  active: number;
  total: number;
  onPrevAction: () => void;
  onNextAction: () => void;
};

// ============================================================
// Animated Countdown
// ============================================================
function LiveCountdown({ endAt }: { endAt?: string | number | Date }) {
  const [mounted, setMounted] = useState(false);
  const [now, setNow] = useState(0);
  const lastTickRef = useRef(0);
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
      const current = Date.now();
      setNow(current);
    }, 0);
    if (!endMs) return () => window.clearTimeout(tick);
    lastTickRef.current = Date.now();
    const id = window.setInterval(() => {
      const current = Date.now();
      lastTickRef.current = current;
      setNow(current);
    }, 1000);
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

  const redThreshold = 30 * 60 * 1000;
  const yellowThreshold = 60 * 60 * 1000;
  const isRed = left <= redThreshold;
  const isYellow = left <= yellowThreshold && left > redThreshold;

  const dotColor = ended
    ? "bg-slate-400 dark:bg-white/30"
    : isRed
    ? "bg-rose-500"
    : isYellow
    ? "bg-amber-500"
    : "bg-emerald-500";

  const textColor = ended
    ? "text-slate-400 dark:text-white/40"
    : isRed
    ? "text-rose-500"
    : isYellow
    ? "text-amber-500 dark:text-amber-400"
    : "text-emerald-600 dark:text-emerald-400";

  const endLabel = new Date(endMs).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });

  return (
    <div className="flex items-center gap-3">
      <span className="relative flex h-3 w-3">
        <span
          className={`absolute inline-flex h-full w-full rounded-full ${dotColor} opacity-75 motion-safe:animate-ping`}
        />
        <span
          className={`relative inline-flex h-3 w-3 rounded-full ${dotColor}`}
        />
      </span>
      <div className="flex flex-col">
        <div className={`flex items-baseline gap-1 font-mono ${textColor}`}>
          {hh > 0 && (
            <>
              <span className="text-2xl font-black tabular-nums">
                {pad(hh)}
              </span>
              <span className="text-sm opacity-60">h</span>
            </>
          )}
          <span className="text-2xl font-black tabular-nums">{pad(mm)}</span>
          <span className="text-sm opacity-60">m</span>
          <span className="text-2xl font-black tabular-nums">{pad(ss)}</span>
          <span className="text-sm opacity-60">s</span>
        </div>
        <span className="text-[11px] font-semibold uppercase tracking-widest text-slate-400 dark:text-white/45">
          {ended ? "Ended" : "Ends"} {endLabel}
        </span>
      </div>
    </div>
  );
}

function CountdownSeekbar({ endAt }: { endAt?: string | number | Date }) {
  const [mounted, setMounted] = useState(false);
  const [now, setNow] = useState(0);
  const [initialRemaining, setInitialRemaining] = useState<number | null>(null);
  const lastTickRef = useRef(0);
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
      const current = Date.now();
      setNow(current);
      if (initialRemaining === null) {
        setInitialRemaining(Math.max(0, endMs - current));
      }
    }, 0);
    if (!endMs) return () => window.clearTimeout(tick);
    lastTickRef.current = Date.now();
    const id = window.setInterval(() => {
      const current = Date.now();
      lastTickRef.current = current;
      if (initialRemaining === null) {
        setInitialRemaining(Math.max(0, endMs - current));
      }
      setNow(current);
    }, 1000);
    return () => {
      window.clearInterval(id);
      window.clearTimeout(tick);
    };
  }, [endMs, initialRemaining]);

  if (!mounted || !endMs) return null;

  const left = Math.max(0, endMs - now);
  const ended = left <= 0;
  const redThreshold = 30 * 60 * 1000;
  const yellowThreshold = 60 * 60 * 1000;
  const isRed = left <= redThreshold;
  const isYellow = left <= yellowThreshold && left > redThreshold;

  const barColor = ended
    ? "bg-slate-400 dark:bg-white/30"
    : isRed
    ? "bg-rose-500"
    : isYellow
    ? "bg-amber-500"
    : "bg-emerald-500";

  const progress =
    (initialRemaining ?? left) > 0
      ? Math.min(100, Math.max(0, (1 - left / (initialRemaining ?? left)) * 100))
      : 100;

  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
      <div
        className={`h-full transition-all duration-700 ${barColor}`}
        style={{ width: `${progress}%` }}
      />
    </div>
  );
}

// ============================================================
// Simple Quick Bid
// ============================================================
function QuickBidInput({
  inputAmount,
  onInputChange,
  onSubmit,
  inlineError,
  warningText,
  tokensLeft,
  tokenCostPerBid,
}: {
  inputAmount: string;
  onInputChange: (value: string) => void;
  onSubmit: () => void;
  inlineError: string;
  warningText: string;
  tokensLeft: number;
  tokenCostPerBid: number;
}) {
  const [infoOpen, setInfoOpen] = useState(false);
  const infoRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!infoOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (!infoRef.current) return;
      if (infoRef.current.contains(event.target as Node)) return;
      setInfoOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [infoOpen]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") onSubmit();
  };

  return (
    <div className="flex flex-col gap-3">
      <div
        className={`flex w-full flex-wrap items-center gap-2 rounded-2xl border px-3 py-3 sm:flex-nowrap sm:gap-3 transition-colors duration-300 ${
          inlineError
            ? "border-rose-400/60 bg-rose-500/10"
            : "border-slate-300 bg-slate-200/70 dark:border-white/10 dark:bg-[#0b111a]/70"
        }`}
      >
        <div className="flex h-12 min-w-0 flex-1 items-center gap-2 rounded-xl border border-slate-300 bg-slate-50 dark:border-white/10 dark:bg-black/40 px-3 text-sm font-semibold text-slate-500 dark:text-white/70 sm:h-14 transition-colors duration-300">
          <span className="rounded-lg bg-[#0F828C]/15 dark:bg-white/10 px-2.5 py-1 text-[11px] font-bold uppercase tracking-widest text-[#0F828C] dark:text-emerald-300">
            LKR
          </span>
          <input
            type="text"
            inputMode="decimal"
            className="h-full min-w-0 flex-1 bg-transparent text-base font-bold text-slate-800 dark:text-white outline-none placeholder:text-slate-400 dark:placeholder:text-white/35 sm:text-lg transition-colors duration-300"
            value={inputAmount}
            onChange={(e) => onInputChange(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Enter amount"
          />
        </div>

        <BidButton
          onClick={onSubmit}
          className="h-12 w-full px-6 text-sm sm:h-14 sm:w-[200px]"
          iconClassName="h-5 w-5 transition-transform group-hover:rotate-[-12deg]"
        />

        <div ref={infoRef} className="relative">
          <button
            type="button"
            onClick={() => setInfoOpen((open) => !open)}
            className="flex h-12 w-12 items-center justify-center rounded-xl border border-slate-300 bg-slate-50 text-slate-500 transition hover:border-slate-400 hover:text-slate-700 dark:border-white/10 dark:bg-black/40 dark:text-white/70 dark:hover:border-white/20 dark:hover:text-white sm:h-14 sm:w-14"
            aria-label="Bid info"
            aria-expanded={infoOpen}
          >
            <Info className="h-5 w-5" />
          </button>
          {infoOpen && (
            <div className="absolute right-0 top-[110%] z-20 w-64 rounded-2xl border border-slate-300 bg-slate-50 text-slate-600 dark:border-white/10 dark:bg-[#0b111a] dark:text-white/70 p-3 text-xs shadow-2xl transition-colors duration-300">
              Minimum bid is 1.00. Duplicate bids are rejected. Tokens are
              consumed per bid.
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-white/50">
        <span className="rounded-full border border-slate-300/70 bg-slate-200/70 px-2.5 py-1 font-semibold text-slate-600 dark:border-white/10 dark:bg-white/5 dark:text-white/60">
          {tokensLeft} tokens remaining
        </span>
        <span className="rounded-full border border-slate-300/70 bg-slate-200/70 px-2.5 py-1 font-semibold text-slate-600 dark:border-white/10 dark:bg-white/5 dark:text-white/60">
          {tokenCostPerBid} tokens per bid
        </span>
      </div>

      {warningText && (
        <p className="text-xs font-semibold text-amber-600 dark:text-amber-300">
          {warningText}
        </p>
      )}

      {/* Reserve space for error so layout doesn't shift */}
      <div className="min-h-[1rem]">
        {inlineError && (
          <p className="text-xs font-semibold text-rose-500 dark:text-rose-400">
            {inlineError}
          </p>
        )}
      </div>
    </div>
  );
}

function FloatingParticles() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {[...Array(6)].map((_, i) => (
        <div
          key={i}
          className="floating-particle absolute h-2 w-2 rounded-full bg-[#0F828C]/20 dark:bg-[#0F828C]/30"
          style={{
            left: `${15 + i * 15}%`,
            top: `${20 + (i % 3) * 25}%`,
            animation: `float ${4 + i * 0.5}s ease-in-out infinite`,
            animationDelay: `${i * 0.5}s`,
          }}
        />
      ))}
      {[...Array(4)].map((_, i) => (
        <div
          key={`cyan-${i}`}
          className="floating-particle absolute h-1.5 w-1.5 rounded-full bg-[#78B9B5]/15 dark:bg-[#78B9B5]/25"
          style={{
            right: `${10 + i * 20}%`,
            bottom: `${15 + i * 20}%`,
            animation: `float ${5 + i * 0.7}s ease-in-out infinite reverse`,
            animationDelay: `${i * 0.3}s`,
          }}
        />
      ))}
    </div>
  );
}

// ============================================================
// HeroSection
// ============================================================
export default function HeroSection({
  current,
  active,
  total,
  onPrevAction,
  onNextAction,
}: HeroSectionProps) {
  const openAuthModal = useCallback((mode: "login" | "signup" | "quick") => {
    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("open-auth-modal", { detail: { mode } }),
      );
    }
  }, []);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [isInteracting, setIsInteracting] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [now, setNow] = useState(0);
  const preloadedImagesRef = useRef<Set<string>>(new Set());

  const hasMounted = useRef(false);

  const endAt = useMemo(() => {
    if (!current.endAt) return undefined;
    const d =
      current.endAt instanceof Date ? current.endAt : new Date(current.endAt);
    const t = d.getTime();
    return Number.isFinite(t) ? t : undefined;
  }, [current.endAt]);

  useEffect(() => {
    if (!endAt) return;
    setNow(Date.now());
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [endAt]);

  const isEnded = useMemo(() => {
    if (!endAt) return false;
    return endAt <= now;
  }, [endAt, now]);

  const normalizeHeroImage = useCallback((src: string) => {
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

  const heroImages = useMemo(() => {
    const list = current.images?.length ? current.images : [current.image];
    return list.map(normalizeHeroImage).filter(Boolean);
  }, [current.image, current.images, normalizeHeroImage]);

  const [imageIndex, setImageIndex] = useState(0);

  const heroImage = useMemo(
    () => heroImages[imageIndex] ?? normalizeHeroImage(current.image),
    [heroImages, imageIndex, current.image, normalizeHeroImage],
  );

  const handlePrevImage = useCallback(() => {
    if (heroImages.length > 1) {
      setImageIndex(
        (prev) => (prev - 1 + heroImages.length) % heroImages.length,
      );
      return;
    }
    onPrevAction();
  }, [heroImages.length, onPrevAction]);

  const handleNextImage = useCallback(() => {
    if (heroImages.length > 1) {
      setImageIndex((prev) => (prev + 1) % heroImages.length);
      return;
    }
    onNextAction();
  }, [heroImages.length, onNextAction]);

  useEffect(() => {
    if (detailsOpen || isInteracting) return;
    const id = window.setInterval(() => handleNextImage(), 6000);
    return () => window.clearInterval(id);
  }, [detailsOpen, isInteracting, handleNextImage]);

  useEffect(() => {
    if (!hasMounted.current) {
      hasMounted.current = true;
      return;
    }
    const resetId = window.setTimeout(() => {
      setImageLoaded(false);
      setImageError(false);
      setIsTransitioning(true);
    }, 0);
    const transitionId = window.setTimeout(
      () => setIsTransitioning(false),
      100,
    );
    return () => {
      window.clearTimeout(resetId);
      window.clearTimeout(transitionId);
    };
  }, [current.id]);

  useEffect(() => {
    setImageIndex(0);
  }, [current.id, heroImages.length]);

  useEffect(() => {
    setImageLoaded(false);
    setImageError(false);
  }, [heroImage]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    heroImages.forEach((src) => {
      if (!src || preloadedImagesRef.current.has(src)) return;
      const img = new window.Image();
      img.src = src;
      preloadedImagesRef.current.add(src);
    });
  }, [heroImages]);

  const bidders = useMemo(() => {
    const seed = Array.from(current.id).reduce(
      (a, c) => a * 31 + c.charCodeAt(0),
      7,
    );
    return 12 + (seed % 87);
  }, [current.id]);

  const watchers = useMemo(
    () => bidders + Math.floor(bidders * 0.6),
    [bidders],
  );

  const winningChance = useMemo(() => {
    const pressure = bidders + watchers * 0.6;
    const chance = 100 / Math.max(1, pressure / 12);
    return Math.min(85, Math.max(5, Math.round(chance)));
  }, [bidders, watchers]);

  const itemWithEndAt = useMemo(
    () => ({ ...current, endAt }),
    [current, endAt],
  );
  const tokenCostPerBid = 5;
  const [tokensLeft, setTokensLeft] = useState<number>(50);
  const [existingBids, setExistingBids] = useState<number[]>([100, 150, 200]);
  const [inputAmount, setInputAmount] = useState("");
  const [inlineError, setInlineError] = useState("");
  const [duplicateWarning, setDuplicateWarning] = useState("");
  const [resultOpen, setResultOpen] = useState(false);
  const [resultState, setResultState] = useState<{
    type: "success" | "error";
    title: string;
    message: string;
    tokensSpent: number;
    tokensAfter: number;
  } | null>(null);
  const resultModalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (resultOpen) {
      resultModalRef.current?.focus({ preventScroll: true });
    }
  }, [resultOpen]);

  useEffect(() => {
    const onEsc = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (resultOpen) setResultOpen(false);
    };
    window.addEventListener("keydown", onEsc);
    return () => window.removeEventListener("keydown", onEsc);
  }, [resultOpen]);

  useEffect(() => {
    if (!resultOpen) return;
    const modal = resultModalRef.current;
    if (!modal) return;

    const getFocusable = () =>
      Array.from(
        modal.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((el) => !el.hasAttribute("disabled") && el.tabIndex !== -1);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Tab") return;
      const focusable = getFocusable();
      if (focusable.length === 0) {
        event.preventDefault();
        modal.focus();
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement as HTMLElement | null;

      if (event.shiftKey) {
        if (!active || active === first || !modal.contains(active)) {
          event.preventDefault();
          last.focus();
        }
      } else if (!active || active === last || !modal.contains(active)) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [resultOpen]);

  const validateAmount = useCallback((amount: string) => {
    const parsed = Number.parseFloat(amount.trim());
    if (!Number.isFinite(parsed) || parsed <= 0) {
      return { ok: false as const, value: null };
    }
    return { ok: true as const, value: Number(parsed) };
  }, []);

  const hasEnoughTokens = useCallback(
    (balance: number) => balance >= tokenCostPerBid,
    [tokenCostPerBid],
  );

  const isDuplicateBid = useCallback((amount: number, bids: number[]) => {
    const normalized = Number(amount);
    return bids.some((bid) => Number(bid) === normalized);
  }, []);

  const placeBid = useCallback(() => {
    const checked = validateAmount(inputAmount);
    if (!checked.ok || checked.value === null) {
      setInlineError("Please enter a valid positive bid amount.");
      return;
    }
    const bidAmount = checked.value;

    if (!hasEnoughTokens(tokensLeft)) {
      setResultState({
        type: "error",
        title: "Bid failed",
        message: "Not enough tokens to place a bid.",
        tokensSpent: 0,
        tokensAfter: tokensLeft,
      });
      setResultOpen(true);
      return;
    }

    if (isDuplicateBid(bidAmount, existingBids)) {
      const newBalance = tokensLeft - tokenCostPerBid;
      setTokensLeft(newBalance);
      setResultState({
        type: "error",
        title: "Duplicate bid",
        message: "This bid amount already exists. Please enter a unique bid.",
        tokensSpent: tokenCostPerBid,
        tokensAfter: newBalance,
      });
      setResultOpen(true);
      return;
    }

    const newBalance = tokensLeft - tokenCostPerBid;
    setTokensLeft(newBalance);
    setExistingBids((prev) => [...prev, bidAmount]);
    setInputAmount("");
    setInlineError("");
    setResultState({
      type: "success",
      title: "Bid placed successfully!",
      message: "Your bid has been recorded.",
      tokensSpent: tokenCostPerBid,
      tokensAfter: newBalance,
    });
    setResultOpen(true);
  }, [
    existingBids,
    hasEnoughTokens,
    inputAmount,
    isDuplicateBid,
    tokenCostPerBid,
    tokensLeft,
    validateAmount,
  ]);

  const handleSubmitBid = useCallback(() => {
    if (typeof window !== "undefined" && !isLoggedIn()) {
      openAuthModal("login");
      return;
    }
    setInlineError("");
    placeBid();
  }, [openAuthModal, placeBid]);

  useEffect(() => {
    const id = window.setTimeout(() => {
      const checked = validateAmount(inputAmount);
      if (!checked.ok || checked.value === null) {
        setDuplicateWarning("");
        return;
      }
      if (isDuplicateBid(checked.value, existingBids)) {
        setDuplicateWarning(
          "This amount already exists — tokens will still be charged.",
        );
        return;
      }
      setDuplicateWarning("");
    }, 350);
    return () => window.clearTimeout(id);
  }, [existingBids, inputAmount, isDuplicateBid, validateAmount]);

  return (
    <>
      <section
        className="relative px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-10 transition-colors duration-300"
        onMouseEnter={() => setIsInteracting(true)}
        onMouseLeave={() => setIsInteracting(false)}
        onFocusCapture={() => setIsInteracting(true)}
        onBlurCapture={(e) => {
          const next = e.relatedTarget as HTMLElement | null;
          if (!next || !e.currentTarget.contains(next)) setIsInteracting(false);
        }}
        onTouchStart={() => setIsInteracting(true)}
        onTouchEnd={() => window.setTimeout(() => setIsInteracting(false), 800)}
      >
        {/* ========== MAIN CURVED CONTAINER ========== */}
        <div className="relative mx-auto max-w-[1600px]">
          {/* Animated gradient border */}
          <div
            className="absolute -inset-[2px] rounded-[36px] bg-gradient-to-r from-[#0F828C] via-[#78B9B5] to-[#320A6B] opacity-30 dark:opacity-40 sm:rounded-[44px]"
            style={{
              backgroundSize: "300% 100%",
              animation: "gradientShift 8s linear infinite",
            }}
          />

          {/* Outer glow */}
          <div className="absolute -inset-4 rounded-[50px] bg-gradient-to-r from-[#0F828C]/10 via-[#78B9B5]/8 to-[#320A6B]/10 dark:from-[#0F828C]/20 dark:via-[#78B9B5]/15 dark:to-[#320A6B]/20 blur-2xl" />

          <div className="relative overflow-hidden rounded-[34px] border border-slate-300 bg-slate-100/95 shadow-[0_30px_80px_rgba(15,130,140,0.14),0_10px_40px_rgba(0,0,0,0.12)] dark:border-white/10 dark:bg-[#0b111a]/95 dark:shadow-[0_30px_120px_rgba(0,0,0,0.45)] sm:rounded-[42px] transition-all duration-300">
            {/* Background effects */}
            <div className="pointer-events-none absolute inset-0">
              <div className="absolute -left-1/4 -top-1/4 h-[600px] w-[600px] rounded-full bg-[#0F828C]/10 dark:bg-[#0F828C]/12 blur-[120px]" />
              <div className="absolute -right-1/4 top-0 h-[500px] w-[500px] rounded-full bg-[#78B9B5]/12 dark:bg-[#78B9B5]/10 blur-[100px]" />
              <div className="absolute -bottom-1/4 left-1/3 h-[400px] w-[400px] rounded-full bg-[#320A6B]/8 dark:bg-[#320A6B]/14 blur-[100px]" />
              <div
                className="absolute inset-0 opacity-[0.07] dark:opacity-[0.06]"
                style={{
                  backgroundImage: `linear-gradient(rgba(15,130,140,0.2) 1px, transparent 1px), linear-gradient(90deg, rgba(15,130,140,0.2) 1px, transparent 1px)`,
                  backgroundSize: "50px 50px",
                }}
              />
              <div className="absolute inset-0 bg-slate-900/[0.03] dark:hidden" />
            </div>

            {/* Floating particles */}
            <FloatingParticles />

            {/* Content */}
            <div className="relative p-6 sm:p-8 lg:p-10">
              {/* ========== ROW 1: Text + LARGE Image ========== */}
              <div className="grid gap-6 lg:min-h-[560px] lg:grid-cols-[1.05fr,1fr] lg:items-stretch">
                {/* LEFT: Text Content */}
                <div className="order-2 flex h-full flex-col lg:order-1">
                  {/* Live badge — fixed height container prevents layout shift */}
                  <div className="mb-3 h-9 flex items-center">
                    <span
                      className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-bold uppercase tracking-[0.2em] transition-all duration-700 ${
                        isTransitioning ? "opacity-0" : "opacity-100"
                      } ${
                        isEnded
                          ? "border-red-500/30 bg-red-500/10 text-red-700 dark:text-red-300"
                          : "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                      }`}
                    >
                      {isEnded ? (
                        <Eye className="h-3.5 w-3.5" />
                      ) : (
                        <Sparkles className="h-3.5 w-3.5 animate-pulse" />
                      )}
                      {isEnded ? "Auction Ended" : "Premium Hot Deal"}
                    </span>
                  </div>

                  {/* Title — fixed height so layout stays stable */}
                  <h1
                    key={current.id}
                    className={`line-clamp-3 text-3xl font-black leading-[1.05] tracking-tight text-slate-900 dark:text-white sm:text-4xl lg:text-5xl xl:text-6xl transition-all duration-700 delay-100 ${
                      isTransitioning ? "opacity-0" : "opacity-100"
                    }`}
                  >
                    {current.title}
                  </h1>

                  {/* Description — fixed height container */}
                  <p
                    className={`mt-3 max-w-2xl text-base leading-relaxed text-slate-600 dark:text-white/60 transition-all duration-700 delay-200 sm:text-lg lg:text-2xl lg:leading-relaxed ${
                      isTransitioning ? "opacity-0" : "opacity-100"
                    }`}
                  >
                    {current.description ??
                      "Premium authenticated collectible in excellent condition. Place your bid and secure this verified lot."}
                  </p>

                  {/* QuickBid — keep near the bottom but above the shared stats row */}
                  <div className="mt-auto pt-4">
                    <div className="w-full">
                      <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-slate-500 dark:text-white/50">
                        {/* <div className="flex items-center gap-2">
                          <span className="uppercase tracking-[0.2em] text-[10px] text-slate-400 dark:text-white/40">
                            Market Price
                          </span>
                          <span className="text-sm font-bold text-slate-800 dark:text-white">
                            {current.price}
                          </span>
                        </div> */}
                        {/* <span className="rounded-full border border-amber-400/40 bg-amber-500/10 px-2.5 py-1 text-amber-600 transition-colors duration-300 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300">
                          {bidders} Bids
                        </span> */}
                      </div>
                      <QuickBidInput
                        inputAmount={inputAmount}
                        onInputChange={setInputAmount}
                        onSubmit={handleSubmitBid}
                        inlineError={inlineError}
                        warningText={duplicateWarning}
                        tokensLeft={tokensLeft}
                        tokenCostPerBid={tokenCostPerBid}
                      />
                    </div>
                  </div>
                </div>

                {/* RIGHT: LARGE Image Card */}
                <div className="order-1 h-full lg:order-2">
                  {/* Countdown — frameless, no border/bg */}
                  <div className="mb-3 flex flex-col gap-2">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="text-[10px] font-semibold uppercase tracking-widest text-amber-500 dark:text-amber-300">
                          Limited Time Left
                        </p>
                        <LiveCountdown endAt={endAt} />
                      </div>
                      <div className="flex items-center gap-2 text-xs font-semibold">
                        <span className="rounded-full border border-slate-300 bg-slate-200/70 dark:border-slate-400/30 dark:bg-white/5 px-3 py-1 text-slate-700 dark:text-slate-200 transition-colors duration-300">
                          {current.brand}
                        </span>
                        <span className="rounded-full border border-slate-300 bg-slate-200/70 dark:border-slate-400/30 dark:bg-white/5 px-3 py-1 text-slate-700 dark:text-slate-200 transition-colors duration-300">
                          {current.category}
                        </span>
                      </div>
                    </div>
                    <CountdownSeekbar endAt={endAt} />
                  </div>

                  <div className="relative">
                    {/* Image glow */}
                    <div className="absolute -inset-4 rounded-[32px] bg-gradient-to-br from-[#0F828C]/20 via-[#78B9B5]/15 to-[#320A6B]/20 blur-2xl" />

                    {/* Image container — frameless */}
                    <div className="group relative mb-2 overflow-hidden rounded-[28px]">
                      <button
                        type="button"
                        onClick={() => setDetailsOpen(true)}
                        className="relative block h-[320px] w-full cursor-pointer bg-transparent outline-none sm:h-[380px] lg:h-[440px]"
                        aria-label="View lot details"
                      >
                        <div className="pointer-events-none absolute inset-0">
                          <div className="absolute left-1/4 top-1/4 h-36 w-36 rounded-full bg-[#0F828C]/30 blur-[80px]" />
                          <div className="absolute bottom-1/4 right-1/4 h-36 w-36 rounded-full bg-[#78B9B5]/20 blur-[80px]" />
                        </div>

                        {!imageLoaded && !imageError && (
                          <div className="absolute inset-0 rounded-[28px] bg-white/10 animate-pulse" />
                        )}

                        {imageError && (
                          <div className="absolute inset-0 flex items-center justify-center text-sm font-semibold text-white/60">
                            Image unavailable
                          </div>
                        )}

                        {!imageError && (
                          <div
                            className={`absolute inset-0 transition-all duration-700 ${
                              imageLoaded
                                ? "scale-100 opacity-100"
                                : "scale-95 opacity-0"
                            }`}
                          >
                            <Image
                              key={`${current.id}-${imageIndex}`}
                              src={heroImage}
                              alt={current.title}
                              fill
                              priority
                              className="object-contain p-4 drop-shadow-[0_20px_60px_rgba(0,0,0,0.6)] transition-transform duration-700 group-hover:scale-105 sm:p-6"
                              onLoadingComplete={() => setImageLoaded(true)}
                              onError={() => {
                                setImageError(true);
                                setImageLoaded(true);
                              }}
                              sizes="(max-width: 1024px) 100vw, 45vw"
                            />
                          </div>
                        )}

                        {/* View Details hover overlay */}
                        <div className="absolute inset-0 flex items-center justify-center rounded-xl bg-black/0 opacity-0 transition-all duration-300 group-hover:bg-black/35 group-hover:opacity-100">
                          <span className="flex items-center gap-2 rounded-2xl border border-white/25 bg-white/10 px-6 py-3 text-sm font-bold text-white backdrop-blur-md transition-transform duration-300 group-hover:scale-100 scale-95">
                            <Eye className="h-4 w-4" />
                            View Details
                          </span>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={(event) => {
                          event.stopPropagation();
                          handlePrevImage();
                        }}
                        className="absolute left-3 top-1/2 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/30 bg-black/40 text-white opacity-0 transition-opacity duration-200 hover:bg-black/55 group-hover:opacity-100"
                        aria-label="Previous image"
                      >
                        <ChevronLeft className="h-5 w-5" />
                      </button>
                      <button
                        type="button"
                        onClick={(event) => {
                          event.stopPropagation();
                          handleNextImage();
                        }}
                        className="absolute right-3 top-1/2 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/30 bg-black/40 text-white opacity-0 transition-opacity duration-200 hover:bg-black/55 group-hover:opacity-100"
                        aria-label="Next image"
                      >
                        <ChevronRight className="h-5 w-5" />
                      </button>

                      {isEnded && (
                        <div className="absolute inset-0 bg-black/20 backdrop-blur-[1px] z-20" />
                      )}

                      {isEnded && (
                        <div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center">
                          {/* First strip */}
                          <div className="absolute w-[160%] rotate-12 bg-yellow-400/90 py-1.5 shadow-xl">
                            <div
                              className="absolute inset-0 opacity-50"
                              style={{
                                backgroundImage:
                                  "repeating-linear-gradient(45deg, black 0px, black 10px, transparent 10px, transparent 20px)",
                              }}
                            />
                            <div className="relative flex justify-center gap-6">
                              {Array.from({ length: 5 }).map((_, i) => (
                                <span
                                  key={`top-${i}`}
                                  className="text-xs sm:text-sm font-black tracking-widest text-black"
                                >
                                  ENDED
                                </span>
                              ))}
                            </div>
                          </div>

                          {/* Second strip */}
                          <div className="absolute w-[160%] -rotate-12 bg-yellow-400/90 py-1.5 shadow-xl">
                            <div
                              className="absolute inset-0 opacity-50"
                              style={{
                                backgroundImage:
                                  "repeating-linear-gradient(45deg, black 0px, black 10px, transparent 10px, transparent 20px)",
                              }}
                            />
                            <div className="relative flex justify-center gap-6">
                              {Array.from({ length: 5 }).map((_, i) => (
                                <span
                                  key={`bottom-${i}`}
                                  className="text-xs sm:text-sm font-black tracking-widest text-black"
                                >
                                  ENDED
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="mt-2 flex items-center justify-center gap-2">
                      {Array.from({
                        length: heroImages.length > 1 ? heroImages.length : total,
                      }).map((_, index) => (
                        <span
                          key={`dot-${index}`}
                          className={`h-2 w-2 rounded-full transition-all duration-300 ${
                            index ===
                            (heroImages.length > 1 ? imageIndex : active)
                              ? "bg-emerald-500 shadow-[0_0_0_4px_rgba(16,185,129,0.25)]"
                              : "bg-white/25"
                          }`}
                        />
                      ))}
                    </div>

                    {/* Bottom Section removed (moved to shared stats row) */}
                  </div>
                </div>
              </div>

              {/* Stats (left) + Market Price (right) aligned to image width */}
              <div
                className={`mt-3 grid gap-3 lg:grid-cols-[1.05fr,1fr] lg:items-stretch transition-all duration-700 delay-300 ${
                  isTransitioning ? "opacity-0" : "opacity-100"
                }`}
              >
                <div className="grid grid-cols-3 items-stretch gap-3">
                  <div className="flex min-h-[72px] min-w-0 items-center gap-3 rounded-2xl border border-slate-300 bg-slate-200/90 px-4 py-3 transition-colors duration-300 dark:border-white/10 dark:bg-black/50 dark:backdrop-blur-md">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15">
                      <TrendingUp className="h-5 w-5 text-emerald-600 dark:text-emerald-300" />
                    </div>
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-500 dark:text-white/40">
                        Winning Chance
                      </p>
                      <p className="text-lg font-bold text-slate-800 dark:text-white">
                        {winningChance}%
                      </p>
                    </div>
                  </div>

                  <div className="flex min-h-[72px] min-w-0 items-center gap-3 rounded-2xl border border-slate-300 bg-slate-200/90 px-4 py-3 transition-colors duration-300 dark:border-white/10 dark:bg-black/50 dark:backdrop-blur-md">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cyan-500/15">
                      <Users className="h-5 w-5 text-cyan-600 dark:text-cyan-300" />
                    </div>
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-500 dark:text-white/40">
                        Bidders
                      </p>
                      <p className="text-lg font-bold text-slate-800 dark:text-white">
                        {bidders}
                      </p>
                    </div>
                  </div>

                  <div className="flex min-h-[72px] min-w-0 items-center gap-3 rounded-2xl border border-slate-300 bg-slate-200/90 px-4 py-3 transition-colors duration-300 dark:border-white/10 dark:bg-black/50 dark:backdrop-blur-md">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-500/15">
                      <Eye className="h-5 w-5 text-violet-600 dark:text-violet-300" />
                    </div>
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-500 dark:text-white/40">
                        Watching
                      </p>
                      <p className="text-lg font-bold text-slate-800 dark:text-white">
                        {watchers}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex min-h-[72px] min-w-0 items-center justify-between gap-3 rounded-2xl border border-slate-300 bg-slate-200/90 px-4 py-3 transition-colors duration-300 dark:border-white/10 dark:bg-black/50 dark:backdrop-blur-md">
                  <div className="min-w-0">
                    <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-500 dark:text-white/40">
                      Market Price
                    </p>
                    <p className="mt-1 truncate text-2xl font-black text-slate-900 transition-colors duration-300 dark:text-white">
                      {current.price}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2 text-xs font-semibold">
                    <span className="rounded-full border border-amber-400/40 bg-amber-500/10 px-3 py-1 text-amber-600 transition-colors duration-300 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300">
                      {bidders} Bids
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Global animations */}
        <style jsx global>{`
          @keyframes gradientShift {
            0% {
              background-position: 0% 50%;
            }
            50% {
              background-position: 100% 50%;
            }
            100% {
              background-position: 0% 50%;
            }
          }
          @media (prefers-reduced-motion: no-preference) {
            @keyframes float {
              0%,
              100% {
                transform: translateY(0) scale(1);
                opacity: 0.3;
              }
              50% {
                transform: translateY(-20px) scale(1.2);
                opacity: 0.6;
              }
            }
          }
          @media (prefers-reduced-motion: reduce) {
            .floating-particle {
              animation: none !important;
            }
          }
        `}</style>
      </section>

      {typeof window !== "undefined" &&
        createPortal(
          <>
            {resultOpen && resultState && (
              <div className="fixed inset-0 z-[220] flex items-center justify-center p-4">
                <button
                  type="button"
                  aria-label="Close result"
                  onClick={() => setResultOpen(false)}
                  className="absolute inset-0 backdrop-blur-sm"
                />
                <div
                  ref={resultModalRef}
                  tabIndex={-1}
                  role="dialog"
                  aria-modal="true"
                  aria-labelledby="bid-result-title"
                  onClick={(e) => e.stopPropagation()}
                  className="relative w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl outline-none dark:border-white/10 dark:bg-[#0b1220]"
                >
                  <h3
                    id="bid-result-title"
                    className={`text-lg font-extrabold ${
                      resultState.type === "success"
                        ? "text-emerald-600 dark:text-emerald-400"
                        : "text-rose-600 dark:text-rose-400"
                    }`}
                  >
                    {resultState.title}
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 dark:text-white/65">
                    {resultState.message}
                  </p>
                  <button
                    type="button"
                    onClick={() => setResultOpen(false)}
                    className="mt-5 w-full rounded-xl bg-gradient-to-r from-[#0F828C] to-[#78B9B5] px-4 py-2.5 text-sm font-bold text-white"
                  >
                    Close
                  </button>
                </div>
              </div>
            )}
          </>,
          document.body,
        )}

      {typeof window !== "undefined" && (
        <LotDetailModal
          item={itemWithEndAt}
          isOpen={detailsOpen}
          onCloseAction={() => setDetailsOpen(false)}
        />
      )}
    </>
  );
}
