"use client";

import LotDetailModal, { type LotItem } from "./LotDetailModal";
import { isLoggedIn } from "@/lib/api";
import {
  ChevronLeft,
  ChevronRight,
  Gavel,
  Users,
  TrendingUp,
  BadgeCheck,
  Eye,
  Shield,
  Clock4,
  ArrowDown,
  Flame,
  ArrowRight,
  Play,
  Clock,
  Sparkles,
  Info,
} from "lucide-react";
import Image from "next/image";
import { createPortal } from "react-dom";
import React, {
  useEffect,
  useMemo,
  useState,
  useCallback,
  useRef,
} from "react";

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

  const redThreshold = 30 * 60 * 1000;
  const yellowThreshold = 60 * 60 * 1000;
  const isRed = left <= redThreshold;
  const isYellow = left <= yellowThreshold && left > redThreshold;

  const dotColor = ended
    ? "bg-gray-300 dark:bg-white/30"
    : isRed
    ? "bg-rose-500"
    : isYellow
    ? "bg-amber-500"
    : "bg-emerald-500";
  const textColor = ended
    ? "text-gray-400 dark:text-white/40"
    : isRed
    ? "text-rose-500"
    : isYellow
    ? "text-amber-500"
    : "text-emerald-500";

  const endLabel = new Date(endMs).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });

  return (
    <div className="flex items-center gap-3">
      <span className="relative flex h-3 w-3">
        <span
          className={`absolute inline-flex h-full w-full animate-ping rounded-full ${dotColor} opacity-75`}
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
        <span className="text-[11px] font-semibold uppercase tracking-widest text-slate-500 dark:text-slate-400">
          {ended ? "Ended" : "Ends"} {endLabel}
        </span>
      </div>
    </div>
  );
}

// ============================================================
// Utils
// ============================================================
function parseLkr(value: string) {
  const num = Number(String(value).replace(/[^\d]/g, ""));
  return Number.isFinite(num) ? num : 0;
}

// ============================================================
// Simple Quick Bid
// ============================================================
function QuickBidInput({
  inputAmount,
  onInputChange,
  onSubmit,
  inlineError,
  tokensLeft,
}: {
  inputAmount: string;
  onInputChange: (value: string) => void;
  onSubmit: () => void;
  inlineError: string;
  tokensLeft: number;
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
    <div className="flex flex-col gap-3 sm:gap-4">
      <div className="flex w-full flex-wrap items-center gap-2 sm:flex-nowrap sm:gap-3">
        <div className="relative order-1 min-w-0 flex-1">
          <div
            className={`relative flex h-12 items-center rounded-xl border bg-white dark:bg-black/50 outline transition-all sm:h-14 ${
              inlineError
                ? "border-rose-400 dark:border-rose-500/50"
                : "border-gray-200 focus-within:border-[#0F828C]/50 dark:border-white/10"
            }`}
          >
            <span className="border-r border-gray-200 dark:border-white/10 px-3 text-xs font-bold text-[#0F828C] sm:px-4 sm:text-sm">
              BID
            </span>
            <input
              type="text"
              inputMode="decimal"
              className="h-full min-w-0 flex-1 bg-transparent px-3 text-center text-lg font-bold text-gray-900 outline-none placeholder:text-gray-400 dark:text-emerald-400 dark:placeholder:text-white/30 sm:text-xl"
              value={inputAmount}
              onChange={(e) => onInputChange(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Enter amount"
            />
          </div>
        </div>

        <div className="order-3 flex w-full items-center gap-2 sm:order-2 sm:w-auto sm:shrink-0">
          <button
            type="button"
            onClick={onSubmit}
            className="group relative inline-flex h-12 w-full items-center justify-center gap-2.5 overflow-hidden rounded-2xl bg-gradient-to-r from-[#0F828C] to-[#78B9B5] px-8 font-bold text-white shadow-xl shadow-[#0F828C]/20 transition-all hover:shadow-2xl hover:shadow-[#0F828C]/30 active:scale-[0.98] sm:h-14 sm:w-[240px]"
          >
            <Gavel className="h-5 w-5 transition-transform group-hover:rotate-[-12deg]" />
            <span>Bid</span>
            <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
          </button>
        </div>

        <div
          ref={infoRef}
          className="group relative order-2 flex w-auto shrink-0 justify-start sm:order-3"
        >
          <button
            type="button"
            onClick={() => setInfoOpen((open) => !open)}
            className="grid h-12 w-12 place-items-center rounded-lg border border-slate-900 bg-white text-slate-500 transition-all hover:border-[#0F828C]/40 hover:text-[#0F828C] dark:border-white/10 dark:bg-white/5 dark:text-white/60 dark:hover:border-emerald-500/30 dark:hover:text-emerald-400 sm:h-9 sm:w-9 sm:border-slate-200"
            aria-label="Bid info"
            aria-expanded={infoOpen}
          >
            <Info className="h-5 w-5 sm:h-4 sm:w-4" />
          </button>
          <div
            className={`pointer-events-none absolute right-0 top-[calc(100%+8px)] z-20 w-[240px] rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 shadow-lg transition-all dark:border-white/10 dark:bg-slate-900 dark:text-white/70 ${
              infoOpen ? "opacity-100" : "opacity-0 group-hover:opacity-100"
            }`}
          >
            <div>Lowest unique bid wins</div>
            <div className="mt-1 text-[11px] font-medium">
              If multiple users place the same bid, it is disqualified
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between px-1 text-xs">
        <span className="min-h-4 text-rose-500">{inlineError}</span>
        <span className="font-semibold text-slate-600 dark:text-white/60">
          Tokens left: {tokensLeft}
        </span>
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
          className="absolute h-2 w-2 rounded-full bg-[#0F828C]/30"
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
          className="absolute h-1.5 w-1.5 rounded-full bg-[#78B9B5]/25"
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

  // Track whether this is the very first mount
  const hasMounted = useRef(false);

  const endAt = useMemo(() => {
    if (!current.endAt) return undefined;
    const d =
      current.endAt instanceof Date ? current.endAt : new Date(current.endAt);
    const t = d.getTime();
    return Number.isFinite(t) ? t : undefined;
  }, [current.endAt]);

  useEffect(() => {
    if (detailsOpen || isInteracting) return;
    const id = window.setInterval(() => onNextAction(), 6000);
    return () => window.clearInterval(id);
  }, [detailsOpen, isInteracting, onNextAction]);

  // FIX: skip on first mount so the initial image is not wiped out.
  // On subsequent slide changes, reset state cleanly without rAF.
  useEffect(() => {
    if (!hasMounted.current) {
      hasMounted.current = true;
      return; // first mount — do nothing, let onLoad set imageLoaded naturally
    }

    // Slide changed — reset for the new image (async to avoid sync setState in effect)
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

  const basePrice = useMemo(() => parseLkr(current.price), [current.price]);
  const currentBid = useMemo(() => {
    const seed = Array.from(current.id).reduce(
      (a, c) => a + c.charCodeAt(0),
      0,
    );
    const jitter = ((seed % 18) - 6) / 100;
    return Math.round(basePrice * (1 + jitter));
  }, [basePrice, current.id]);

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
    // Simple demo heuristic: higher with fewer bidders/watchers.
    const pressure = bidders + watchers * 0.6;
    const chance = 100 / Math.max(1, pressure / 12);
    return Math.min(85, Math.max(5, Math.round(chance)));
  }, [bidders, watchers]);

  const itemWithEndAt = useMemo(
    () => ({ ...current, endAt }),
    [current, endAt],
  );
  const currentRangeStep = useMemo(() => {
    if (currentBid < 200_000) return 2_500;
    if (currentBid < 5_000_000) return 5_000;
    return 10_000;
  }, [currentBid]);
  const currentRangeMin = useMemo(
    () => Math.floor(currentBid / currentRangeStep) * currentRangeStep,
    [currentBid, currentRangeStep],
  );
  const currentRangeMax = useMemo(
    () => currentRangeMin + currentRangeStep,
    [currentRangeMin, currentRangeStep],
  );
  const tokenCostPerBid = 5;
  const [tokensLeft, setTokensLeft] = useState<number>(50);
  const [existingBids, setExistingBids] = useState<number[]>([100, 150, 200]);
  const [inputAmount, setInputAmount] = useState("");
  const [inlineError, setInlineError] = useState("");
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

  // validateAmount(): amount must be a positive number.
  const validateAmount = useCallback((amount: string) => {
    const parsed = Number.parseFloat(amount.trim());
    if (!Number.isFinite(parsed) || parsed <= 0) {
      return { ok: false as const, value: null };
    }
    return { ok: true as const, value: Number(parsed) };
  }, []);

  // hasEnoughTokens(): token sufficiency check.
  const hasEnoughTokens = useCallback(
    (balance: number) => balance >= tokenCostPerBid,
    [tokenCostPerBid],
  );

  // isDuplicateBid(): exact uniqueness by normalized numeric value.
  const isDuplicateBid = useCallback((amount: number, bids: number[]) => {
    const normalized = Number(amount);
    return bids.some((bid) => Number(bid) === normalized);
  }, []);

  // placeBid(): runs validation, token check, duplicate check, and final placement.
  const placeBid = useCallback(() => {
    const checked = validateAmount(inputAmount);
    if (!checked.ok || checked.value === null) {
      setInlineError("Please enter a valid positive bid amount.");
      return;
    }
    const bidAmount = checked.value;
    if (bidAmount < currentRangeMin || bidAmount >= currentRangeMax) {
      setInlineError(
        `Bid must be in current range ${currentRangeMin.toLocaleString("en-US")} - ${(
          currentRangeMax - 1
        ).toLocaleString("en-US")}.`,
      );
      return;
    }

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
    currentRangeMin,
    currentRangeMax,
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
            className="absolute -inset-[2px] rounded-[36px] bg-gradient-to-r from-[#0F828C] via-[#78B9B5] to-[#320A6B] opacity-60 sm:rounded-[44px]"
            style={{
              backgroundSize: "300% 100%",
              animation: "gradientShift 8s linear infinite",
            }}
          />

          {/* Outer glow */}
          <div className="absolute -inset-4 rounded-[50px] bg-gradient-to-r from-[#0F828C]/20 via-[#78B9B5]/20 to-[#320A6B]/20 blur-2xl" />

          {/* Main content container */}
          <div className="relative overflow-hidden rounded-[34px] bg-gradient-to-br from-white via-slate-50 to-white sm:rounded-[42px] dark:from-[#0a0f18] dark:via-[#080c14] dark:to-[#060910] transition-colors duration-300">
            {/* Animated top accent line */}
            <div
              className="h-1 w-full bg-gradient-to-r from-[#0F828C] via-[#78B9B5] to-[#320A6B]"
              style={{
                backgroundSize: "200% 100%",
                animation: "gradientShift 4s linear infinite",
              }}
            />

            {/* Background effects */}
            <div className="pointer-events-none absolute inset-0">
              <div className="absolute -left-1/4 -top-1/4 h-[600px] w-[600px] rounded-full bg-[#0F828C]/5 blur-[120px] dark:bg-emerald-500/10" />
              <div className="absolute -right-1/4 top-0 h-[500px] w-[500px] rounded-full bg-[#78B9B5]/4 blur-[100px] dark:bg-cyan-500/8" />
              <div className="absolute -bottom-1/4 left-1/3 h-[400px] w-[400px] rounded-full bg-[#320A6B]/4 blur-[100px] dark:bg-violet-500/8" />
              {/* Grid pattern */}
              <div
                className="absolute inset-0 opacity-[0.03] dark:opacity-[0.015]"
                style={{
                  backgroundImage: `linear-gradient(rgba(6,80,132,0.35) 1px, transparent 1px), linear-gradient(90deg, rgba(6,80,132,0.35) 1px, transparent 1px)`,
                  backgroundSize: "50px 50px",
                }}
              />
              <div
                className="absolute inset-0 opacity-0 dark:opacity-[0.015]"
                style={{
                  backgroundImage: `linear-gradient(rgba(255,255,255,1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,1) 1px, transparent 1px)`,
                  backgroundSize: "50px 50px",
                }}
              />
            </div>

            {/* Floating particles */}
            <FloatingParticles />

            {/* Content */}
            <div className="relative p-5 sm:p-8 lg:p-10">
              {/* ========== ROW 1: Text + LARGE Image ========== */}
              <div className="grid items-center gap-6 lg:grid-cols-[1fr,1.2fr] lg:gap-10">
                {/* LEFT: Text Content */}
                <div className="order-2 lg:order-1">
                  {/* Live badge */}
                  <div
                    className={`mb-4 transition-all duration-700 ${
                      isTransitioning
                        ? "translate-y-4 opacity-0"
                        : "translate-y-0 opacity-100"
                    }`}
                  >
                    <span className="inline-flex items-center gap-2.5 rounded-full border border-[#0F828C]/30 bg-[#0F828C]/10 px-4 py-2 text-xs font-bold uppercase tracking-widest text-[#0F828C]">
                      <Sparkles className="h-3.5 w-3.5 animate-pulse" />
                      Premium Hot Deal
                    </span>
                  </div>

                  {/* Title */}
                  <div
                    key={current.id}
                    className={`transition-all duration-700 delay-100 ${
                      isTransitioning
                        ? "translate-y-4 opacity-0"
                        : "translate-y-0 opacity-100"
                    }`}
                  >
                    <h1 className="text-3xl font-black leading-[1.1] tracking-tight text-slate-900 sm:text-4xl lg:text-5xl xl:text-6xl dark:text-white transition-colors duration-300">
                      {current.title}
                      <span className="mt-2 block bg-gradient-to-r from-[#0F828C] via-[#78B9B5] to-[#320A6B] bg-clip-text text-transparent dark:from-emerald-400 dark:via-cyan-400 dark:to-violet-400">
                        {current.subtitle}
                      </span>
                    </h1>
                  </div>

                  {/* Description */}
                  <p
                    className={`mt-4 max-w-lg text-base leading-relaxed text-slate-600 transition-all duration-700 delay-200 sm:text-lg dark:text-white/50 ${
                      isTransitioning
                        ? "translate-y-4 opacity-0"
                        : "translate-y-0 opacity-100"
                    }`}
                  >
                    Premium authenticated timepiece with real-time bidding.
                    Place your bid and secure this verified lot.
                  </p>

                  {/* Stats */}
                  <div
                    className={`mt-6 grid grid-cols-2 gap-3 transition-all duration-700 delay-300 sm:flex sm:gap-6 ${
                      isTransitioning
                        ? "translate-y-4 opacity-0"
                        : "translate-y-0 opacity-100"
                    }`}
                  >
                    {/* Winning Chance - full width on mobile */}
                    <div className="col-span-2 flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm dark:border-white/5 dark:bg-white/[0.02] transition-colors">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0F828C]/10">
                        <TrendingUp className="h-5 w-5 text-[#0F828C] dark:text-emerald-400" />
                      </div>
                      <div className="flex-1">
                        <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-500 dark:text-white/40">
                          Your Winning Chance
                        </p>
                        <div className="mt-1 flex items-center gap-2">
                          <p className="text-lg font-bold text-slate-900 dark:text-white shrink-0">
                            {winningChance}%
                          </p>
                          <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-[#0F828C] to-[#78B9B5]"
                              style={{ width: `${winningChance}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Bidders */}
                    <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm dark:border-white/5 dark:bg-white/[0.02] transition-colors">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#78B9B5]/10">
                        <Users className="h-5 w-5 text-[#78B9B5] dark:text-cyan-400" />
                      </div>
                      <div>
                        <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-500 dark:text-white/40">
                          Bidders
                        </p>
                        <p className="text-lg font-bold text-slate-900 dark:text-white">
                          {bidders}
                        </p>
                      </div>
                    </div>

                    {/* Watching */}
                    <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm dark:border-white/5 dark:bg-white/[0.02] transition-colors">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#320A6B]/10">
                        <Eye className="h-5 w-5 text-[#320A6B] dark:text-violet-400" />
                      </div>
                      <div>
                        <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-500 dark:text-white/40">
                          Watching
                        </p>
                        <p className="text-lg font-bold text-slate-900 dark:text-white">
                          {watchers}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Trust badges
                  <div className="mt-5 flex flex-wrap items-center gap-4 text-xs text-slate-500 dark:text-white/40">
                    <span className="flex items-center gap-1.5">
                      <Flame className="h-4 w-4 text-[#0F828C] dark:text-emerald-400" />
                      Hot Deal of the Week • Premium
                    </span>
                    <span className="h-1 w-1 rounded-full bg-slate-300 dark:bg-white/20" />
                    <span className="flex items-center gap-1.5">
                      <Clock4 className="h-4 w-4 text-[#78B9B5] dark:text-cyan-400" />
                      Limited Hours Deal • Limited
                    </span>
                    <span className="h-1 w-1 rounded-full bg-slate-300 dark:bg-white/20" />
                    <span className="flex items-center gap-1.5">
                      <ArrowDown className="h-4 w-4 text-[#065084] dark:text-amber-400" />
                      Lowest unique bid wins • Unique
                    </span>
                  </div> */}
                </div>

                {/* RIGHT: LARGE Image Card */}
                <div className="order-1 lg:order-2">
                  <div className="relative">
                    {/* Image glow */}
                    <div className="absolute -inset-4 rounded-[32px] bg-gradient-to-br from-[#0F828C]/20 via-[#78B9B5]/15 to-[#320A6B]/20 blur-2xl" />

                    {/* Image container */}
                    <div className="relative overflow-hidden rounded-[28px] border border-slate-200 bg-gradient-to-br from-white via-slate-50 to-white shadow-lg dark:border-white/10 dark:from-[#0b1220] dark:via-[#0a0f1b] dark:to-[#0a0d16] transition-colors">
                      {/* Top bar */}
                      <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-5 py-3 dark:border-slate-700/50 dark:bg-slate-800/90">
                        <LiveCountdown endAt={endAt} />
                        <div className="flex gap-2">
                          <span className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:bg-slate-700/80 dark:text-slate-200">
                            {current.brand}
                          </span>
                          <span className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:bg-slate-700/80 dark:text-slate-200">
                            {current.category}
                          </span>
                        </div>
                      </div>

                      {/* Image area */}
                      <button
                        type="button"
                        onClick={() => setDetailsOpen(true)}
                        className="group relative block h-[320px] w-full cursor-pointer bg-gradient-to-br from-white via-slate-50 to-white dark:from-[#0b1220] dark:via-[#0a0f1b] dark:to-[#0a0d16] outline-none sm:h-[380px] lg:h-[440px] transition-colors"
                        aria-label="View lot details"
                      >
                        {/* Ambient light */}
                        <div className="pointer-events-none absolute inset-0">
                          <div className="absolute left-1/4 top-1/4 h-40 w-40 rounded-full bg-[#0F828C]/30 blur-[80px] transition-all duration-700 group-hover:scale-125 group-hover:bg-[#0F828C]/40" />
                          <div className="absolute bottom-1/4 right-1/4 h-40 w-40 rounded-full bg-[#78B9B5]/20 blur-[80px] transition-all duration-700 group-hover:scale-125 group-hover:bg-[#78B9B5]/30" />
                        </div>

                        {/* Loading skeleton - only while not yet loaded and no error */}
                        {!imageLoaded && !imageError && (
                          <div className="absolute inset-0 flex items-center justify-center">
                            <div className="h-32 w-32 animate-pulse rounded-full bg-slate-200 dark:bg-white/5" />
                          </div>
                        )}

                        {/* Error fallback */}
                        {imageError && (
                          <div className="absolute inset-0 flex items-center justify-center text-sm font-semibold text-slate-500 dark:text-white/60">
                            Image unavailable
                          </div>
                        )}

                        {/* Image — key on current.id so Next.js fully remounts & re-fires onLoad */}
                        {!imageError && (
                          <div
                            className={`absolute inset-0 transition-all duration-700 ${
                              imageLoaded
                                ? "scale-100 opacity-100"
                                : "scale-90 opacity-0"
                            }`}
                          >
                            <Image
                              key={current.id}
                              src={current.image}
                              alt={current.title}
                              fill
                              priority
                              className="object-contain p-6 drop-shadow-[0_20px_60px_rgba(0,0,0,0.5)] transition-transform duration-700 group-hover:scale-110 sm:p-8"
                              onLoad={() => setImageLoaded(true)}
                              onError={() => {
                                setImageError(true);
                                setImageLoaded(true);
                              }}
                              sizes="(max-width: 1024px) 100vw, 55vw"
                            />
                          </div>
                        )}

                        {/* Hover overlay */}
                        <div className="absolute inset-0 flex items-center justify-center bg-black/0 opacity-0 transition-all duration-300 group-hover:bg-black/30 group-hover:opacity-100">
                          <span className="flex items-center gap-2 rounded-2xl border border-white/30 bg-white/10 px-6 py-4 text-sm font-semibold text-white backdrop-blur-lg">
                            <Eye className="h-5 w-5" />
                            View Details
                          </span>
                        </div>
                      </button>

                      {/* Bottom bar */}
                      <div className="flex items-center justify-between border-t border-slate-200 bg-slate-100 px-5 py-4 dark:border-slate-700/50 dark:bg-slate-800/90">
                        <div>
                          <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-500 dark:text-slate-400">
                            Market Price
                          </p>
                          <p className="mt-0.5 text-2xl font-black text-slate-900 dark:text-white">
                            {current.price}
                          </p>
                        </div>
                        <span className="flex items-center gap-2 rounded-xl border border-[#0F828C]/30 bg-[#0F828C]/10 px-4 py-2 text-sm font-bold text-[#0F828C] dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-400">
                          <BadgeCheck className="h-5 w-5" />
                          Verified
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* ========== ROW 2: Quick Bid ========== */}
              <div className="mt-8 flex justify-center">
                <div className="mx-auto w-full max-w-xl">
                  <QuickBidInput
                    inputAmount={inputAmount}
                    onInputChange={setInputAmount}
                    onSubmit={handleSubmitBid}
                    inlineError={inlineError}
                    tokensLeft={tokensLeft}
                  />
                </div>
              </div>

              {/* ========== ROW 3: CTA Buttons ========== */}
              <div className="mx-auto mt-6 flex w-full max-w-xl flex-col gap-3 sm:max-w-none sm:flex-row sm:items-center sm:justify-center">
                <button
                  type="button"
                  onClick={() => setDetailsOpen(true)}
                  className="group relative inline-flex w-full items-center justify-center gap-2.5 overflow-hidden rounded-2xl bg-gradient-to-r from-[#0F828C] to-[#78B9B5] px-8 py-4 font-bold text-white shadow-xl shadow-[#0F828C]/20 transition-all hover:shadow-2xl hover:shadow-[#0F828C]/30 active:scale-[0.98] sm:w-auto"
                >
                  <Gavel className="h-5 w-5" />
                  <span>View Full Details</span>
                  <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
                  <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (typeof window !== "undefined") {
                      window.dispatchEvent(
                        new CustomEvent("open-products-gallery"),
                      );
                    }
                  }}
                  className="group inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-[#0F828C]/30 bg-[#0F828C]/10 px-6 py-4 font-semibold text-[#0F828C] transition-all hover:border-[#0F828C]/40 hover:bg-[#0F828C]/15 hover:text-[#0F828C] sm:w-auto"
                >
                  <Play className="h-5 w-5" />
                  Explore Auctions
                  <ChevronRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
                </button>
              </div>

              {/* ========== ROW 4: Navigation ========== */}
              {total > 1 && (
                <div className="mt-6 flex items-center justify-center gap-4">
                  <button
                    onClick={onPrevAction}
                    className="grid h-12 w-12 place-items-center rounded-xl border border-gray-800/10 bg-gray-800/5 text-gray-800/60 transition-all hover:border-gray-800/20 hover:bg-gray-800/10 hover:text-gray-800 active:scale-95 dark:border-white/10 dark:bg-white/5 dark:text-white/60 dark:hover:border-white/20 dark:hover:bg-white/10 dark:hover:text-white"
                    aria-label="Previous"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>

                  <div className="flex items-center gap-2">
                    {Array.from({ length: total }).map((_, i) => (
                      <button
                        key={i}
                        onClick={() => {
                          const diff = i - active;
                          if (diff > 0)
                            for (let j = 0; j < diff; j++) onNextAction();
                          else for (let j = 0; j < -diff; j++) onPrevAction();
                        }}
                        className={`h-2.5 rounded-full transition-all duration-300 ${
                          i === active
                            ? "w-10 bg-gradient-to-r from-[#0F828C] to-[#78B9B5] dark:from-emerald-400 dark:to-cyan-400"
                            : "w-2.5 bg-gray-800/20 hover:bg-gray-800/40 dark:bg-white/20 dark:hover:bg-white/40"
                        }`}
                        aria-label={`Go to slide ${i + 1}`}
                      />
                    ))}
                  </div>

                  <button
                    onClick={onNextAction}
                    className="grid h-12 w-12 place-items-center rounded-xl border border-gray-800/10 bg-gray-800/5 text-gray-800/60 transition-all hover:border-gray-800/20 hover:bg-gray-800/10 hover:text-gray-800 active:scale-95 dark:border-white/10 dark:bg-white/5 dark:text-white/60 dark:hover:border-white/20 dark:hover:bg-white/10 dark:hover:text-white"
                    aria-label="Next"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </div>
              )}

              {/* ========== ROW 5: Trust Indicators ========== */}
              <div className="mt-6 hidden flex-wrap items-center justify-center gap-6 text-sm text-slate-600 dark:text-slate-400 sm:flex">
                <span className="flex items-center gap-2">
                  <Shield className="h-5 w-5 text-[#0F828C]/70" />
                  Secure Bidding
                </span>
                <span className="h-1 w-1 rounded-full bg-slate-300 dark:bg-white/20" />
                <span className="flex items-center gap-2">
                  <BadgeCheck className="h-5 w-5 text-[#78B9B5]/70" />
                  Verified Sellers
                </span>
                <span className="h-1 w-1 rounded-full bg-slate-300 dark:bg-white/20" />
                <span className="flex items-center gap-2">
                  <Clock className="h-5 w-5 text-[#320A6B]/70" />
                  Real-time Updates
                </span>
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
                  onClick={(e) => e.stopPropagation()}
                  className="relative w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl outline-none dark:border-white/10 dark:bg-[#0b1220]"
                >
                  <h3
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
                  <div className="mt-4 space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-white/10 dark:bg-white/[0.03]">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-slate-500 dark:text-white/50">Tokens spent</span>
                      <span className="font-bold text-slate-900 dark:text-white">
                        {resultState.tokensSpent}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-slate-500 dark:text-white/50">Tokens left</span>
                      <span className="font-bold text-slate-900 dark:text-white">
                        {resultState.tokensAfter}
                      </span>
                    </div>
                  </div>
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
          onPrevAction={onPrevAction}
          onNextAction={onNextAction}
          showNavigation
          currentIndex={active}
          totalItems={total}
        />
      )}
    </>
  );
}
