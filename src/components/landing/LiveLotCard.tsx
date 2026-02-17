"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { Eye, TrendingUp, Flame, Users, Timer, Heart } from "lucide-react";
import type { LotItem as Item } from "./LotDetailModal";
import { formatBidRange } from "@/lib/bidRange";

type Props = {
  item: Item;
  active?: boolean;
  onClick?: () => void;
  showWatchlist?: boolean;
  className?: string;
  mobileCompact?: boolean;
};

function LiveCountdownInline({
  endAt,
  showIcon = false,
  showStatus = false,
  compact = false,
}: {
  endAt?: string | number | Date;
  showIcon?: boolean;
  showStatus?: boolean;
  compact?: boolean;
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

  const danger = left <= 2 * 60 * 1000;
  const warn = left <= 10 * 60 * 1000;

  const colors = ended
    ? "bg-white/5 border-white/10 text-white/50"
    : danger
      ? "bg-[#320A6B]/10 border-[#320A6B]/30 text-[#320A6B]"
      : warn
        ? "bg-[#065084]/10 border-[#065084]/30 text-[#065084]"
        : "bg-[#0F828C]/10 border-[#0F828C]/30 text-[#0F828C]";

  const dotColor = ended
    ? "bg-white/40"
    : danger
      ? "bg-[#320A6B]"
      : warn
        ? "bg-[#065084]"
        : "bg-[#0F828C]";

  return (
    <div
      className={`inline-flex items-center gap-2 rounded-xl border ${compact ? "px-2 py-1 text-[11px]" : "px-3 py-1.5 text-xs"} ${colors}`}
    >
      <span className="relative flex h-2 w-2">
        <span
          className={`absolute inline-flex h-full w-full rounded-full ${dotColor} ${!ended ? "animate-ping" : ""} opacity-60`}
        />
        <span
          className={`relative inline-flex h-2 w-2 rounded-full ${dotColor}`}
        />
      </span>
      {showIcon && <Timer className="h-3.5 w-3.5" />}
      <span className="font-bold">{ended ? "Ended" : timeText}</span>
      {showStatus && (
        <span className="text-[10px] opacity-70">
          {ended ? "Closed" : "Live"}
        </span>
      )}
    </div>
  );
}

export function getItemStats(item: Item) {
  const seed = Array.from(item.id).reduce((a, c) => a + c.charCodeAt(0), 0);
  return {
    bidders: 8 + (seed % 45),
    watchers: 20 + (seed % 80),
    bids: 5 + (seed % 20),
    isHot: seed % 3 === 0,
    isTrending: seed % 4 === 0,
  };
}

export default function LiveLotCard({
  item,
  active = false,
  onClick,
  showWatchlist = false,
  className = "",
  mobileCompact = false,
}: Props) {
  const stats = getItemStats(item);

  return (
    <button
      type="button"
      onClick={onClick}
      className={`group relative flex h-full w-full flex-col overflow-hidden rounded-2xl border-2 text-left transition-all duration-300 ${active
          ? "border-[#0F828C]/50 bg-[#0F828C]/5 shadow-[0_0_30px_rgba(15,130,140,0.15)]"
          : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50 shadow-sm dark:border-white/10 dark:bg-[#0c1220] dark:hover:border-white/20 dark:hover:bg-[#0e1424]"
        } ${className}`}
    >
      <div
        className={`h-1 w-full bg-gradient-to-r ${active
            ? "from-[#0F828C] via-[#78B9B5] to-[#0F828C]"
            : "from-white/10 via-white/20 to-white/10"
          }`}
      />

      <div className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
        <div className="absolute -left-10 -top-10 h-32 w-32 rounded-full bg-[#0F828C]/10 blur-3xl" />
        <div className="absolute -right-10 -bottom-10 h-32 w-32 rounded-full bg-[#78B9B5]/10 blur-3xl" />
      </div>

      <div className={`relative flex h-full flex-col ${mobileCompact ? "p-3" : "p-4"}`}>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className={`flex items-center gap-2 ${mobileCompact ? "hidden sm:flex" : ""}`}>
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider dark:text-white/50">
                {item.id}
              </span>
              {stats.isHot && (
                <span className={`${mobileCompact ? "hidden sm:inline-flex" : "inline-flex"} items-center gap-1 rounded bg-[#320A6B]/20 px-1.5 py-0.5 text-[9px] font-bold text-[#320A6B] dark:text-rose-400`}>
                  <Flame className="h-3 w-3" />
                  Hot
                </span>
              )}
              {stats.isTrending && (
                <span className={`${mobileCompact ? "hidden sm:inline-flex" : "inline-flex"} items-center gap-1 rounded bg-[#78B9B5]/20 px-1.5 py-0.5 text-[9px] font-bold text-[#78B9B5] dark:text-cyan-400`}>
                  <TrendingUp className="h-3 w-3" />
                  Trending
                </span>
              )}
            </div>
            <h3 className={`mt-2 font-bold text-slate-900 group-hover:text-[#0F828C] transition-colors dark:text-white dark:group-hover:text-emerald-100 ${mobileCompact ? "hidden" : "line-clamp-1 text-base"}`}>
              {item.title}
            </h3>
            {item.subtitle && !mobileCompact && (
              <p className="mt-0.5 text-xs text-slate-500 dark:text-white/50 line-clamp-1">
                {item.subtitle}
              </p>
            )}
          </div>
          <div className={`flex items-center gap-2 ${mobileCompact ? "flex-row" : "flex-col items-end"}`}>
            <LiveCountdownInline endAt={item.endAt} showIcon={false} showStatus={false} compact={mobileCompact} />
            {showWatchlist && (
              <div className={`grid place-items-center rounded-xl border border-slate-200 bg-white text-slate-500 transition hover:border-rose-300 hover:bg-rose-50 hover:text-rose-500 dark:border-white/10 dark:bg-white/5 dark:text-white/60 dark:hover:bg-rose-500/10 ${mobileCompact ? "h-7 w-7" : "h-9 w-9"}`}>
                <Heart className="h-4 w-4" />
              </div>
            )}
          </div>
        </div>

        <div className={`mt-3 flex flex-wrap gap-1.5 ${mobileCompact ? "hidden sm:flex" : ""}`}>
          <span className="rounded-lg bg-slate-100 px-2 py-1 text-[10px] font-semibold text-slate-600 dark:bg-white/10 dark:text-white/60">
            {item.brand}
          </span>
          <span className="rounded-lg bg-slate-100 px-2 py-1 text-[10px] font-semibold text-slate-600 dark:bg-white/10 dark:text-white/60">
            {item.category}
          </span>
          {item.tag && (
            <span className="rounded-lg bg-gradient-to-r from-[#0F828C]/20 to-[#78B9B5]/20 border border-[#0F828C]/30 px-2 py-1 text-[10px] font-semibold text-[#0F828C] dark:text-emerald-400">
              {item.tag}
            </span>
          )}
        </div>

        <div className={`relative ${mobileCompact ? "mt-3 aspect-[4/3]" : "mt-4 aspect-[4/3]"} w-full overflow-hidden rounded-xl border border-slate-200 bg-gradient-to-br from-white via-slate-50 to-white dark:border-white/10 dark:from-[#0b1220] dark:via-[#0a0f1b] dark:to-[#0a0d16]`}>
          <div className="pointer-events-none absolute inset-0">
            <div className="absolute left-[20%] top-[20%] h-20 w-20 rounded-full bg-[#0F828C]/15 blur-2xl" />
            <div className="absolute right-[20%] bottom-[20%] h-20 w-20 rounded-full bg-[#78B9B5]/10 blur-2xl" />
          </div>
          <Image
            src={item.image}
            alt={item.title}
            fill
            className="object-contain p-4 drop-shadow-[0_15px_40px_rgba(0,0,0,0.5)] transition-transform duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 flex items-center justify-center bg-black/0 opacity-0 transition-all duration-300 group-hover:bg-black/40 group-hover:opacity-100">
            <span className="rounded-xl bg-white/10 border border-white/20 px-4 py-2 text-xs font-semibold text-white backdrop-blur-sm">
              View Details
            </span>
          </div>
        </div>

        {mobileCompact ? (
          <div className="mt-3 mt-auto space-y-1.5">
            <div className="line-clamp-2 min-h-[2.5rem] text-[13px] font-bold leading-5 text-slate-900 dark:text-white">
              {item.title}
            </div>
            <div>
              <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-white/40">
                Bid Range
              </div>
              <div className="mt-0.5 text-base font-black text-slate-900 dark:text-white">
                {formatBidRange(item.price)}
              </div>
            </div>
          </div>
        ) : (
          <div className="mt-4 mt-auto flex items-center justify-between">
            <div>
              <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-white/40">
                Current Bid
              </div>
              <div className="mt-0.5 text-lg font-black text-slate-900 dark:text-white">
                {formatBidRange(item.price)}
              </div>
            </div>
            <div className="flex items-center gap-3 text-[10px] text-slate-500 dark:text-white/40">
              <span className="flex items-center gap-1">
                <Users className="h-3.5 w-3.5" />
                {stats.bidders}
              </span>
              <span className="flex items-center gap-1">
                <Eye className="h-3.5 w-3.5" />
                {stats.watchers}
              </span>
              <span className="flex items-center gap-1">
                <TrendingUp className="h-3.5 w-3.5" />
                {stats.bids}
              </span>
            </div>
          </div>
        )}

        {!mobileCompact && (
          <div className="mt-3 h-1 w-full rounded-full bg-slate-200 overflow-hidden dark:bg-white/10">
            <div
              className={`h-full rounded-full transition-all duration-500 ${active
                  ? "bg-gradient-to-r from-[#0F828C] to-[#78B9B5]"
                  : "bg-slate-300 group-hover:bg-slate-400 dark:bg-white/20 dark:group-hover:bg-white/30"
                }`}
              style={{ width: `${30 + stats.bids * 3}%` }}
            />
          </div>
        )}
      </div>
    </button>
  );
}
