"use client";

import Image from "next/image";
import { type MouseEvent, useEffect, useMemo, useState } from "react";
import { Eye, TrendingUp, Flame, Users, Timer, Heart } from "lucide-react";
import type { LotItem as Item } from "./LotDetailModal";
import { isLoggedIn } from "@/lib/api";
import { useTokenBalance } from "@/lib/tokenBalance";
import BidButton from "./BidButton";
import BidAmountInput from "./BidAmountInput";

type Props = {
  item: Item;
  active?: boolean;
  onClickAction?: () => void;
  showWatchlist?: boolean;
  className?: string;
  mobileCompact?: boolean;
};

function parseLkr(value: string) {
  const num = Number(String(value).replace(/[^\d]/g, ""));
  return Number.isFinite(num) ? num : 0;
}

function formatLkr(n: number) {
  return `${Math.max(0, Math.round(n)).toLocaleString("en-US")}`;
}

function splitPrice(price: string) {
  const cleaned = String(price ?? "").trim();
  const m = cleaned.match(/^([A-Za-z]{3})\s*(.+)$/);
  if (m) {
    return { currency: m[1].toUpperCase(), amount: m[2] };
  }
  const numeric = parseLkr(cleaned);
  return {
    currency: "LKR",
    amount: Math.max(0, Math.round(numeric)).toLocaleString("en-US"),
  };
}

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
  const totalSeconds = Math.floor(left / 1000);
  const dd = Math.floor(totalSeconds / 86400);
  const hh = Math.floor((totalSeconds % 86400) / 3600);
  const mm = Math.floor((totalSeconds % 3600) / 60);
  const ss = totalSeconds % 60;
  const pad = (x: number) => String(x).padStart(2, "0");
  const timeText = `${dd}D ${pad(hh)}H ${pad(mm)}M ${pad(ss)}S`;

  const redThreshold = 30 * 60 * 1000;
  const yellowThreshold = 60 * 60 * 1000;
  const isRed = left <= redThreshold;
  const isYellow = left <= yellowThreshold && left > redThreshold;

  const colors = ended
    ? "bg-white/5 border-white/10 text-white/50"
    : isRed
      ? "bg-rose-500/10 border-rose-500/30 text-rose-500"
      : isYellow
        ? "bg-amber-500/10 border-amber-500/30 text-amber-500"
        : "bg-emerald-500/10 border-emerald-500/30 text-emerald-500";

  const dotColor = ended
    ? "bg-white/40"
    : isRed
      ? "bg-rose-500"
      : isYellow
        ? "bg-amber-500"
        : "bg-emerald-500";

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
  onClickAction,
  showWatchlist = false,
  className = "",
  mobileCompact = false,
}: Props) {
  const stats = getItemStats(item);
  const priceParts = useMemo(() => splitPrice(item.price), [item.price]);
  const isHotTag = item.tag?.toLowerCase() === "hot";
  const showHotChip = stats.isHot && !isHotTag;
  const tokenCostPerBid = 5;
  const { balance: tokensLeft, adjustBalance } = useTokenBalance();
  const [bidCount, setBidCount] = useState(stats.bids);
  const [bidInput, setBidInput] = useState(0);
  const [bidError, setBidError] = useState<string | null>(null);
  const [bidSuccess, setBidSuccess] = useState<string | null>(null);
  const [now, setNow] = useState(0);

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
    (item as Item & { status?: string }).status?.toLowerCase() === "ended";
  const isEndedOverall = isEnded || isStatusEnded;

  useEffect(() => {
    if (isEndedOverall) setBidInput(0);
  }, [isEndedOverall]);

  useEffect(() => {
    const id = window.setTimeout(() => {
      setBidInput(0);
      setBidError(null);
      setBidSuccess(null);
      setBidCount(stats.bids);
    }, 0);
    return () => window.clearTimeout(id);
  }, [item.id, stats.bids]);

  useEffect(() => {
    if (!bidSuccess) return;
    const id = window.setTimeout(() => setBidSuccess(null), 2500);
    return () => window.clearTimeout(id);
  }, [bidSuccess]);

  const openAuthModal = () => {
    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("open-auth-modal", { detail: { mode: "login" } }),
      );
    }
  };

  const handleQuickBid = (e: MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (isEndedOverall) return;
    const bidAmount = bidInput;

    if (!Number.isFinite(bidAmount) || bidAmount <= 0) {
      setBidError("Enter a valid bid amount.");
      return;
    }
    setBidError(null);
    setBidSuccess(null);

    if (!isLoggedIn()) {
      openAuthModal();
      return;
    }

    if (tokensLeft < tokenCostPerBid) {
      setBidError("Not enough tokens to place a bid.");
      return;
    }

    adjustBalance(-tokenCostPerBid);
    setBidInput(0);
    setBidCount((prev) => prev + 1);
    setBidSuccess(`Bid placed: ${formatLkr(bidAmount)}`);
  };

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onClickAction}
      onKeyDown={(e) => {
        if ((e.key === "Enter" || e.key === " ") && onClickAction) {
          e.preventDefault();
          onClickAction();
        }
      }}
      className={`group relative flex h-full w-full flex-col overflow-hidden rounded-2xl border-2 text-left transition-all duration-300 ${active
          ? "border-[#0F828C]/50 bg-[#0F828C]/5 shadow-[0_0_30px_rgba(15,130,140,0.15)]"
          : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50 shadow-sm dark:border-white/10 dark:bg-[#0c1220] dark:hover:border-white/20 dark:hover:bg-[#0e1424]"
        } ${className} cursor-pointer`}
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
            <div className="flex items-center gap-2" aria-hidden="true" />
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

        <div
          className={`lot-tags-row mt-3 flex gap-1.5 ${
            mobileCompact ? "hidden sm:flex" : ""
          }`}
        >
          {(() => {
            const tags: Array<{
              key: string;
              label: string;
              className: string;
              icon?: React.ReactNode;
            }> = [];

            if (stats.isTrending) {
              tags.push({
                key: "trending",
                label: "Trending",
                className:
                  "inline-flex items-center gap-1 rounded-lg bg-[#78B9B5]/20 px-2 py-1 text-[10px] font-semibold text-[#0F828C] dark:text-cyan-400",
                icon: <TrendingUp className="h-3 w-3" />,
              });
            }

            tags.push({
              key: "brand",
              label: item.brand,
              className:
                "rounded-lg bg-slate-100 px-2 py-1 text-[10px] font-semibold text-slate-600 dark:bg-white/10 dark:text-white/60",
            });
            tags.push({
              key: "category",
              label: item.category,
              className:
                "rounded-lg bg-slate-100 px-2 py-1 text-[10px] font-semibold text-slate-600 dark:bg-white/10 dark:text-white/60",
            });

            if (showHotChip) {
              tags.push({
                key: "hot-chip",
                label: "Hot",
                className:
                  "inline-flex items-center gap-1 rounded-lg border border-amber-400/40 bg-gradient-to-r from-amber-400/25 to-yellow-400/25 px-2 py-1 text-[10px] font-semibold text-amber-600 dark:text-amber-400",
                icon: <Flame className="h-3 w-3" />,
              });
            }

            if (item.tag) {
              tags.push({
                key: "tag",
                label: item.tag,
                className: `inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-semibold ${
                  isHotTag
                    ? "bg-gradient-to-r from-amber-400/25 to-yellow-400/25 border border-amber-400/40 text-amber-600 dark:text-amber-400"
                    : "bg-gradient-to-r from-[#0F828C]/20 to-[#78B9B5]/20 border border-[#0F828C]/30 text-[#0F828C] dark:text-emerald-400"
                }`,
                icon: isHotTag ? <Flame className="h-3 w-3" /> : undefined,
              });
            }

            const visible = tags.slice(0, 3);
            const hiddenCount = Math.max(0, tags.length - visible.length);

            return (
              <>
                {visible.map((tag) => (
                  <span key={tag.key} className={tag.className}>
                    {tag.icon}
                    {tag.label}
                  </span>
                ))}
                {hiddenCount > 0 && (
                  <span className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-[10px] font-semibold text-slate-500 dark:border-white/10 dark:bg-white/5 dark:text-white/60">
                    +{hiddenCount}
                  </span>
                )}
              </>
            );
          })()}
        </div>

        <div
          className={`lot-image-wrap relative w-full overflow-hidden rounded-xl border border-slate-200 bg-gradient-to-br from-white via-slate-50 to-white dark:border-white/10 dark:from-[#0b1220] dark:via-[#0a0f1b] dark:to-[#0a0d16] ${
            mobileCompact
              ? "mt-3 h-36"
              : "mt-4 h-44 lg:h-48 xl:h-52"
          }`}
        >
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
          {isEnded || isStatusEnded ? (
            <>
              <div className="lot-ended-pill pointer-events-none absolute inset-0 z-30 hidden items-center justify-center">
                <span className="rounded-full border border-white/20 bg-black/55 px-4 py-1.5 text-xs font-semibold uppercase tracking-wide text-white backdrop-blur-sm">
                  Ended
                </span>
              </div>
              <div className="lot-ended-ribbon pointer-events-none absolute inset-0 z-30">
                <div className="absolute right-0 top-0 h-[86px] w-[86px] overflow-hidden">
                  <div className="absolute right-[-28px] top-[20px] w-[120px] rotate-45 bg-rose-600 py-1.5 text-center text-[10px] font-black uppercase tracking-[0.14em] text-white shadow-md">
                    Ended
                  </div>
                </div>
              </div>
            </>
          ) : null}
          <div className="absolute inset-0 flex items-center justify-center bg-black/0 opacity-0 transition-all duration-300 group-hover:bg-black/40 group-hover:opacity-100">
            <span className="rounded-xl bg-white/10 border border-white/20 px-4 py-2 text-xs font-semibold text-white backdrop-blur-sm">
              View Details
            </span>
          </div>
        </div>

        {mobileCompact ? (
          <div className="mt-auto space-y-1.5 pt-3">
            <div className="line-clamp-2 min-h-[2.5rem] text-[13px] font-bold leading-5 text-slate-900 dark:text-white">
              {item.title}
            </div>
            <div>
              <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-white/40">
                Market Price
              </div>
              <div className="mt-0.5 flex items-baseline gap-2 leading-tight">
                <div className="text-base font-black text-slate-900 dark:text-white">
                  {priceParts.currency}
                </div>
                <div className="text-[1.15rem] font-black text-slate-900 dark:text-white">
                  {priceParts.amount}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="mt-4 flex items-center justify-between">
            <div>
              <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-white/40">
                Market Price
              </div>
              <div className="mt-0.5 flex items-baseline gap-2 leading-tight">
                <div className="text-lg font-black text-slate-900 dark:text-white">
                  {priceParts.currency}
                </div>
                <div className="text-[1.75rem] font-black text-slate-900 dark:text-white">
                  {priceParts.amount}
                </div>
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
                {bidCount}
              </span>
            </div>
          </div>
        )}

        {/* {!mobileCompact && (
          <div className="mt-3 h-1 w-full rounded-full bg-slate-200 overflow-hidden dark:bg-white/10">
            <div
              className={`h-full rounded-full transition-all duration-500 ${active
                  ? "bg-gradient-to-r from-[#0F828C] to-[#78B9B5]"
                  : "bg-slate-300 group-hover:bg-slate-400 dark:bg-white/20 dark:group-hover:bg-white/30"
                }`}
              style={{ width: `${30 + stats.bids * 3}%` }}
            />
          </div>
        )} */}

        <div className={`mt-3 ${mobileCompact ? "space-y-1.5" : "space-y-2"}`}>
          <div className="flex items-center gap-2" data-bid-row>
            <BidAmountInput
              value={bidInput}
              onChange={(value) => {
                setBidInput(value);
                if (bidError) setBidError(null);
                if (bidSuccess) setBidSuccess(null);
              }}
              onClick={(e) => e.stopPropagation()}
              onKeyDown={(e) => {
                e.stopPropagation();
                if (e.key === "Enter") {
                  e.preventDefault();
                  const row = e.currentTarget.closest("[data-bid-row]");
                  const btn =
                    row?.querySelector<HTMLButtonElement>("[data-quick-bid]");
                  btn?.click();
                }
              }}
              ariaLabel={`Enter bid amount for ${item.title}`}
              disabled={isEndedOverall}
              wrapperClassName="flex-1"
              inputClassName={`h-10 w-full rounded-xl border-2 border-slate-200 bg-white px-3 pl-14 text-sm font-bold text-slate-900 outline-none transition focus:border-[#0F828C]/50 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400 dark:border-white/10 dark:bg-[#0f1627] dark:text-white dark:disabled:bg-white/5 dark:disabled:text-white/40 ${mobileCompact ? "text-xs" : ""}`}
              prefixClassName="text-slate-500"
              dividerClassName="bg-slate-300/80 dark:bg-white/20"
              placeholder="Enter amount"
            />
            <BidButton
              data-quick-bid
              onClick={handleQuickBid}
              className="h-10 px-3 text-xs"
              iconClassName="h-3.5 w-3.5"
              labelClassName="text-xs"
              ended={isEndedOverall}
              disabled={isEndedOverall}
            />
          </div>
          {bidError && (
            <div className="text-[11px] font-semibold text-rose-500">
              {bidError}
            </div>
          )}
          {bidSuccess && (
            <div className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-300">
              {bidSuccess}
            </div>
          )}
          <div className="flex items-center gap-2 text-[11px] font-semibold text-slate-500 dark:text-white/50">
            <span>{tokensLeft} tokens remaining</span>
            <span className="text-slate-300 dark:text-white/20">•</span>
            <span>{tokenCostPerBid} tokens per bid</span>
          </div>
        </div>
      </div>
      <style jsx>{`
        @media (max-width: 480px) {
          .lot-tags-row {
            flex-wrap: nowrap;
            overflow: hidden;
            height: 26px;
          }

          .lot-image-wrap {
            height: 160px !important;
            flex-shrink: 0;
          }

          .lot-ended-ribbon {
            display: none;
          }

          .lot-ended-pill {
            display: flex;
          }
        }
      `}</style>
    </div>
  );
}
