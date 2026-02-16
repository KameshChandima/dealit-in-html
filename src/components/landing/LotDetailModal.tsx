"use client";

import { X, Gavel, Heart, Share2, Shield, Award, TrendingUp, Users, Clock, ChevronLeft, ChevronRight, Plus, Minus, Eye, CheckCircle2, Zap, ArrowRight, Timer } from "lucide-react";
import Image from "next/image";
import { useEffect, useState, useMemo } from "react";
import { createPortal } from "react-dom";
import { isLoggedIn } from "@/lib/api";
import { formatBidRange } from "@/lib/bidRange";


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

    const danger = left <= 2 * 60 * 1000;
    const warn = left <= 10 * 60 * 1000;

    const colors = ended
        ? "bg-slate-100 border-slate-200 text-slate-500"
        : danger
            ? "bg-[#320A6B]/10 border-[#320A6B]/30 text-[#320A6B]"
            : warn
                ? "bg-[#065084]/10 border-[#065084]/30 text-[#065084]"
                : "bg-[#0F828C]/10 border-[#0F828C]/30 text-[#0F828C]";

    const dotColor = ended ? "bg-slate-400/60" : danger ? "bg-[#320A6B]" : warn ? "bg-[#065084]" : "bg-[#0F828C]";
    const sizeClass = size === "sm" ? "px-3 py-1.5 text-xs" : "px-4 py-2 text-sm";

    return (
        <div className={`inline-flex items-center gap-2 rounded-xl border ${colors} ${sizeClass}`}>
            <span className="relative flex h-2 w-2">
                <span className={`absolute inline-flex h-full w-full rounded-full ${dotColor} ${!ended ? "animate-ping" : ""} opacity-60`} />
                <span className={`relative inline-flex h-2 w-2 rounded-full ${dotColor}`} />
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
    price: string;
    tag: string;
    brand: string;
    category: string;
    image: string;
    endAt?: string | number | Date;
    fullDetails?: Array<{ label: string; value: string }>;
    conditionsOfBusiness?: string;
};

type ModalProps = {
    item: LotItem;
    isOpen: boolean;
    onCloseAction: () => void;
    onPrevAction?: () => void;
    onNextAction?: () => void;
    showNavigation?: boolean;
    currentIndex?: number;
    totalItems?: number;
};

// ============================================================
// Utility Functions
// ============================================================
function parseLkr(value: string) {
    const num = Number(String(value).replace(/[^\d]/g, ""));
    return Number.isFinite(num) ? num : 0;
}

function formatLkr(n: number) {
    return `LKR ${Math.max(0, Math.round(n)).toLocaleString("en-US")}`;
}

// ============================================================
// Main Component
// ============================================================
export default function LotDetailModal({
    item,
    isOpen,
    onCloseAction,
    onPrevAction,
    onNextAction,
    showNavigation = false,
    currentIndex = 0,
    totalItems = 1,
}: ModalProps) {
    const openAuthModal = () => {
        if (typeof window !== "undefined") {
            window.dispatchEvent(
                new CustomEvent("open-auth-modal", { detail: { mode: "login" } })
            );
        }
    };
    const [mounted] = useState(() => typeof window !== "undefined");
    const [activeTab, setActiveTab] = useState<"bid" | "details" | "history">("bid");
    const [toast, setToast] = useState<string | null>(null);
    const [isWatchlisted, setIsWatchlisted] = useState(false);
    const [imageLoaded, setImageLoaded] = useState(false);

    useEffect(() => {
        // Reset image + tab asynchronously when the item changes so we don't
        // call setState directly in the effect body.
        const id = setTimeout(() => {
            setImageLoaded(false);
            setActiveTab("bid");
        }, 0);
        return () => clearTimeout(id);
    }, [item.id]);

    const basePrice = useMemo(() => parseLkr(item.price), [item.price]);

    const currentBid = useMemo(() => {
        const seed = Array.from(item.id).reduce((a, c) => a + c.charCodeAt(0), 0);
        const jitter = ((seed % 18) - 6) / 100;
        return Math.round(basePrice * (1 + jitter));
    }, [basePrice, item.id]);

    const reservePrice = useMemo(() => Math.round(currentBid * 1.08), [currentBid]);
    const reserveMet = currentBid >= reservePrice;

    const increment = useMemo(() => {
        if (currentBid < 1_000_000) return 25_000;
        if (currentBid < 2_000_000) return 50_000;
        if (currentBid < 5_000_000) return 100_000;
        return 150_000;
    }, [currentBid]);

    const bidders = useMemo(() => {
        const seed = Array.from(item.id).reduce((a, c) => a * 31 + c.charCodeAt(0), 7);
        return 12 + (seed % 87);
    }, [item.id]);

    const watchers = useMemo(() => bidders + Math.floor(bidders * 0.6), [bidders]);
    const totalBids = useMemo(() => {
        const seed = Array.from(item.id).reduce((a, c) => a + c.charCodeAt(0), 0);
        return 8 + (seed % 25);
    }, [item.id]);

    const [bidAmount, setBidAmount] = useState<number>(() => currentBid + increment);

    useEffect(() => {
        // Reset bid amount asynchronously when the item or pricing changes
        // so we don't call setState directly in the effect body.
        const id = setTimeout(() => setBidAmount(currentBid + increment), 0);
        return () => clearTimeout(id);
    }, [item.id, currentBid, increment]);

    useEffect(() => {
        if (!isOpen) return;
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") onCloseAction();
            if (e.key === "ArrowLeft" && onPrevAction) onPrevAction();
            if (e.key === "ArrowRight" && onNextAction) onNextAction();
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [isOpen, onCloseAction, onPrevAction, onNextAction]);

    useEffect(() => {
        if (!isOpen) return;
        const prev = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        return () => { document.body.style.overflow = prev; };
    }, [isOpen]);

    useEffect(() => {
        if (!toast) return;
        const id = window.setTimeout(() => setToast(null), 2500);
        return () => window.clearTimeout(id);
    }, [toast]);

    const placeBid = () => {
        if (typeof window !== "undefined" && !isLoggedIn()) {
            openAuthModal();
            return;
        }
        const minBid = currentBid + increment;
        if (bidAmount < minBid) {
            setToast(`Minimum bid is ${formatLkr(minBid)}`);
            return;
        }
        setToast(`Bid placed: ${formatLkr(bidAmount)}`);
    };

    const toggleWatchlist = () => {
        setIsWatchlisted(!isWatchlisted);
        setToast(isWatchlisted ? "Removed from watchlist" : "Added to watchlist");
    };

    const bidHistory = useMemo(() => {
        const history = [];
        let price = currentBid;
        for (let i = 0; i < 5; i++) {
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

    const detailsRows = useMemo(
        () =>
            item.fullDetails?.length
                ? item.fullDetails
                : [
                    { label: "Brand", value: item.brand },
                    { label: "Category", value: item.category },
                    { label: "Condition", value: "Excellent" },
                    { label: "Authenticity", value: "Verified" },
                ],
        [item.fullDetails, item.brand, item.category]
    );

    if (!mounted || !isOpen) return null;

    return createPortal(
        <>
    <div
        className="fixed inset-0 z-[9999] bg-black/60 backdrop-blur-md animate-[fadeIn_200ms_ease-out]"
        onClick={onCloseAction}
    />

    <div
        className="fixed inset-4 z-[10000] flex items-center justify-center pointer-events-none"
        onClick={onCloseAction}
    >
        <div
            className="relative w-full max-w-6xl max-h-[calc(100vh-32px)] overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-[0_50px_200px_rgba(15,23,42,0.15)] dark:border-slate-200/10 dark:bg-slate-900 dark:shadow-[0_50px_200px_rgba(0,0,0,0.6)] pointer-events-auto animate-[modalIn_250ms_ease-out] transition-colors duration-300"
            onClick={(e) => e.stopPropagation()}
        >
            <div className="pointer-events-none absolute inset-0 overflow-hidden">
                <div className="absolute -left-40 -top-40 h-[500px] w-[500px] rounded-full bg-[#0F828C]/[0.07] blur-[180px]" />
                <div className="absolute -right-40 top-0 h-[500px] w-[500px] rounded-full bg-[#78B9B5]/[0.07] blur-[180px]" />
                <div className="absolute -bottom-40 left-1/3 h-[400px] w-[400px] rounded-full bg-[#320A6B]/[0.05] blur-[150px]" />
            </div>

            {/* Header */}
            <div className="relative flex items-center justify-between gap-4 border-b border-gray-200 dark:border-slate-200/10 px-5 py-4 sm:px-6">
                <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-lg bg-gray-100 dark:bg-slate-800 px-2.5 py-1 text-xs font-bold text-gray-700 dark:text-slate-300">{item.id}</span>
                        <span className="rounded-lg bg-gradient-to-r from-[#0F828C]/20 to-[#78B9B5]/20 border border-[#0F828C]/30 px-2.5 py-1 text-xs font-bold text-[#0F828C]">{item.tag}</span>
                        <LiveCountdownInline endAt={item.endAt} size="sm" showIcon />
                    </div>
                    <h2 className="mt-2 truncate text-lg font-black text-gray-900 dark:text-white sm:text-xl">{item.title}</h2>
                    <p className="truncate text-sm text-gray-600 dark:text-slate-400">{item.subtitle}</p>
                </div>

                <div className="flex items-center gap-2">
                    <button onClick={toggleWatchlist} className={`grid h-11 w-11 place-items-center rounded-xl border-2 transition-all ${isWatchlisted ? "border-[#320A6B]/40 bg-[#320A6B]/10 text-[#320A6B]" : "border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-gray-600 dark:text-slate-400 hover:bg-gray-100 dark:hover:bg-slate-700 hover:text-gray-900 dark:hover:text-slate-200"}`} aria-label="Toggle watchlist">
                        <Heart className={`h-5 w-5 ${isWatchlisted ? "fill-current" : ""}`} />
                    </button>
                    <button className="grid h-11 w-11 place-items-center rounded-xl border-2 border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-gray-600 dark:text-slate-400 transition hover:bg-gray-100 dark:hover:bg-slate-700 hover:text-gray-900 dark:hover:text-slate-200" aria-label="Share">
                        <Share2 className="h-5 w-5" />
                    </button>
                    <button className="grid h-11 w-11 place-items-center rounded-xl border-2 border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-gray-600 dark:text-slate-400 transition hover:bg-gray-100 dark:hover:bg-slate-700 hover:text-gray-900 dark:hover:text-slate-200" onClick={onCloseAction} aria-label="Close">
                        <X className="h-5 w-5" />
                    </button>
                </div>
            </div>

            {/* Content */}
            <div className="relative max-h-[calc(100vh-180px)] overflow-y-auto">
                <div className="grid gap-5 p-5 sm:p-6 lg:grid-cols-[1.2fr_0.8fr]">
                    {/* Image */}
                    <div className="relative overflow-hidden rounded-2xl border-2 border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800">
                        <div className="h-1 w-full bg-gradient-to-r from-[#0F828C] via-[#78B9B5] to-[#320A6B]" />
                        <div className="relative p-6">
                            <div className="relative aspect-square w-full overflow-hidden rounded-xl">
                                <div className="pointer-events-none absolute inset-0">
                                    <div className="absolute left-[20%] top-[20%] h-40 w-40 rounded-full bg-[#0F828C]/20 blur-3xl" />
                                    <div className="absolute right-[20%] bottom-[20%] h-40 w-40 rounded-full bg-[#78B9B5]/15 blur-3xl" />
                                </div>
                                {!imageLoaded && <div className="absolute inset-0 animate-pulse bg-gray-100 dark:bg-slate-700 rounded-xl" />}
                                <Image src={item.image} alt={item.title} fill priority className={`object-contain drop-shadow-[0_30px_80px_rgba(0,0,0,0.6)] transition-all duration-500 ${imageLoaded ? "opacity-100 scale-100" : "opacity-0 scale-95"}`} onLoad={() => setImageLoaded(true)} />
                            </div>
                            <div className="mt-4 flex items-center justify-between">
                                <div className="flex items-center gap-4 text-xs text-gray-500 dark:text-slate-400">
                                    <span className="flex items-center gap-1.5"><Eye className="h-3.5 w-3.5" />{watchers} watching</span>
                                    <span className="flex items-center gap-1.5"><TrendingUp className="h-3.5 w-3.5" />{totalBids} bids</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="rounded-lg bg-gray-100 dark:bg-slate-700 px-2.5 py-1 text-[10px] font-bold text-gray-600 dark:text-slate-300">{item.brand}</span>
                                    <span className="rounded-lg bg-gray-100 dark:bg-slate-700 px-2.5 py-1 text-[10px] font-bold text-gray-600 dark:text-slate-300">{item.category}</span>
                                </div>
                            </div>
                        </div>
                        {showNavigation && (
                            <div className="flex items-center justify-between border-t border-gray-200 dark:border-slate-700 px-4 py-3">
                                <button onClick={onPrevAction} className="flex items-center gap-2 rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 px-4 py-2 text-sm text-gray-700 dark:text-slate-300 transition hover:bg-gray-100 dark:hover:bg-slate-700"><ChevronLeft className="h-4 w-4" />Previous</button>
                                <span className="text-sm text-gray-500 dark:text-slate-400">{currentIndex + 1} of {totalItems}</span>
                                <button onClick={onNextAction} className="flex items-center gap-2 rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 px-4 py-2 text-sm text-gray-700 dark:text-slate-300 transition hover:bg-gray-100 dark:hover:bg-slate-700">Next<ChevronRight className="h-4 w-4" /></button>
                            </div>
                        )}
                    </div>

                    {/* Bid Panel */}
                    <div className="flex flex-col gap-4">
                        <div className="flex gap-1 rounded-xl bg-gray-100 dark:bg-slate-800 p-1">
                            {(["bid", "details", "history"] as const).map((tab) => (
                                <button key={tab} onClick={() => setActiveTab(tab)} className={`flex-1 rounded-lg py-2.5 text-sm font-semibold transition-all ${activeTab === tab ? "bg-white dark:bg-slate-700 text-gray-900 dark:text-white shadow" : "text-gray-500 dark:text-slate-400 hover:text-gray-700 dark:hover:text-slate-300"}`}>
                                    {tab.charAt(0).toUpperCase() + tab.slice(1)}
                                </button>
                            ))}
                        </div>

                        <div className="flex-1 rounded-2xl border-2 border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-4">
                            {activeTab === "bid" && (
                                <div className="space-y-4 animate-[fadeIn_200ms_ease-out]">
                                    <div className="rounded-xl bg-gradient-to-r from-[#0F828C]/10 to-[#78B9B5]/10 border border-[#0F828C]/30 p-4">
                                        <div className="flex items-center justify-between">
                                            <span className="text-xs font-semibold text-gray-600 dark:text-slate-300">Current Bid Range</span>
                                            <span className="flex items-center gap-1.5 text-xs text-[#0F828C]">
                                                <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#0F828C] opacity-75" /><span className="relative inline-flex h-2 w-2 rounded-full bg-[#0F828C]" /></span>
                                                Live
                                            </span>
                                        </div>
                                        <div className="mt-2 text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-[#0F828C] to-[#78B9B5]">{formatBidRange(currentBid)}</div>
                                        <div className="mt-2 flex items-center gap-4 text-xs text-gray-600 dark:text-slate-400">
                                            <span className="flex items-center gap-1"><Users className="h-3.5 w-3.5" />{bidders} bidders</span>
                                            <span className="flex items-center gap-1"><TrendingUp className="h-3.5 w-3.5" />{totalBids} bids</span>
                                        </div>
                                    </div>

                                    <div className={`flex items-center gap-3 rounded-xl p-3 ${reserveMet ? "bg-[#0F828C]/10 border border-[#0F828C]/30" : "bg-[#065084]/10 border border-[#065084]/30"}`}>
                                        {reserveMet ? <CheckCircle2 className="h-5 w-5 text-[#0F828C]" /> : <Clock className="h-5 w-5 text-[#065084]" />}
                                        <div>
                                            <div className={`text-sm font-bold ${reserveMet ? "text-[#0F828C]" : "text-[#065084]"}`}>Reserve {reserveMet ? "Met" : "Not Met"}</div>
                                            <div className="text-xs text-gray-500 dark:text-slate-400">Reserve price: {formatLkr(reservePrice)}</div>
                                        </div>
                                    </div>

                                    <div className="space-y-3">
                                        <div className="text-sm font-semibold text-gray-900 dark:text-white">Your Bid</div>
                                        <div className="flex items-center gap-2">
                                            <button type="button" onClick={() => setBidAmount((v) => Math.max(currentBid + increment, v - increment))} className="grid h-12 w-12 shrink-0 place-items-center rounded-xl border-2 border-gray-200 dark:border-slate-600 bg-gray-50 dark:bg-slate-700 text-gray-700 dark:text-slate-300 transition hover:bg-gray-100 dark:hover:bg-slate-600"><Minus className="h-5 w-5" /></button>
                                            <input value={bidAmount ? formatLkr(bidAmount) : ""} onChange={(e) => setBidAmount(parseLkr(e.target.value))} className="h-12 flex-1 rounded-xl border-2 border-gray-200 dark:border-slate-600 bg-gray-50 dark:bg-slate-700 px-4 text-center text-lg font-bold text-gray-900 dark:text-white outline-none transition focus:border-[#0F828C]/50" placeholder={formatLkr(currentBid + increment)} inputMode="numeric" />
                                            <button type="button" onClick={() => setBidAmount((v) => v + increment)} className="grid h-12 w-12 shrink-0 place-items-center rounded-xl border-2 border-gray-200 dark:border-slate-600 bg-gray-50 dark:bg-slate-700 text-gray-700 dark:text-slate-300 transition hover:bg-gray-100 dark:hover:bg-slate-600"><Plus className="h-5 w-5" /></button>
                                        </div>
                                        <div className="flex flex-wrap gap-2">
                                            {[1, 2, 3, 5].map((m) => (
                                                <button key={m} type="button" onClick={() => setBidAmount(currentBid + increment * m)} className={`flex-1 min-w-[70px] rounded-xl border px-3 py-2.5 text-xs font-bold transition ${m === 5 ? "border-[#0F828C]/30 bg-[#0F828C]/10 text-[#0F828C] hover:bg-[#0F828C]/20" : "border-gray-200 dark:border-slate-600 bg-gray-50 dark:bg-slate-700 text-gray-700 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-600"}`}>+{m}x</button>
                                            ))}
                                        </div>
                                        <div className="text-xs text-gray-500 dark:text-slate-400">Min: {formatLkr(currentBid + increment)} • Increment: {formatLkr(increment)}</div>
                                    </div>

                                    <button type="button" onClick={placeBid} className="group relative w-full overflow-hidden rounded-xl py-4 font-bold text-white shadow-lg transition-all hover:scale-[1.02] active:scale-[0.98]">
                                        <div className="absolute inset-0 bg-gradient-to-r from-[#0F828C] via-[#0F828C] to-[#78B9B5]" />
                                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
                                        <span className="relative flex items-center justify-center gap-2"><Gavel className="h-5 w-5" />Place Bid<ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" /></span>
                                    </button>
                                </div>
                            )}

                            {activeTab === "details" && (
                                <div className="space-y-4 animate-[fadeIn_200ms_ease-out]">
                                    <div className="rounded-xl border border-gray-200 dark:border-slate-600 bg-gray-50 dark:bg-slate-700 p-1.5">
                                        {detailsRows.map((detail, index) => (
                                            <div
                                                key={`${detail.label}-${index}`}
                                                className={`grid grid-cols-[minmax(120px,0.9fr)_1.1fr] gap-3 px-3 py-2.5 ${index < detailsRows.length - 1 ? "border-b border-gray-200 dark:border-slate-600" : ""}`}
                                            >
                                                <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-slate-400">
                                                    <Award className="h-3.5 w-3.5" />
                                                    <span>{detail.label}</span>
                                                </div>
                                                <div className="text-sm font-bold text-gray-900 dark:text-white break-words">
                                                    {detail.value}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                    <div className="rounded-xl border border-gray-200 dark:border-slate-600 bg-gray-50 dark:bg-slate-700 p-4"><div className="text-sm font-bold text-gray-900 dark:text-white mb-2">Description</div><p className="text-sm text-gray-600 dark:text-slate-400 leading-relaxed">Premium {item.brand} timepiece in excellent condition. Comes with original box, papers, and 2-year warranty. Authenticated by our expert team.</p></div>
                                    {item.conditionsOfBusiness && (
                                        <div className="rounded-xl border border-amber-300/40 bg-amber-50/70 dark:border-amber-500/30 dark:bg-amber-500/10 p-4">
                                            <div className="text-sm font-bold text-amber-700 dark:text-amber-300 mb-1">Conditions Of Business</div>
                                            <p className="text-sm text-gray-700 dark:text-slate-300 leading-relaxed">{item.conditionsOfBusiness}</p>
                                        </div>
                                    )}
                                    <div className="rounded-xl border border-[#0F828C]/30 bg-[#0F828C]/10 p-4"><div className="flex items-center gap-2 text-[#0F828C]"><Shield className="h-5 w-5" /><span className="font-bold">Buyer Protection</span></div><p className="mt-2 text-sm text-gray-600 dark:text-slate-400">Full refund if item not as described. Secure escrow payment.</p></div>
                                </div>
                            )}

                            {activeTab === "history" && (
                                <div className="space-y-3 animate-[fadeIn_200ms_ease-out]">
                                    <div className="text-sm text-gray-500 dark:text-slate-400">Recent bid activity</div>
                                    {bidHistory.map((bid, i) => (
                                        <div key={i} className={`flex items-center justify-between rounded-xl p-3 ${i === 0 ? "bg-[#0F828C]/10 border border-[#0F828C]/30" : "bg-gray-50 dark:bg-slate-700 border border-gray-200 dark:border-slate-600"}`}>
                                            <div className="flex items-center gap-3">
                                                <div className={`grid h-9 w-9 place-items-center rounded-lg ${i === 0 ? "bg-[#0F828C]/20 text-[#0F828C]" : "bg-gray-100 dark:bg-slate-600 text-gray-500 dark:text-slate-400"}`}><Gavel className="h-4 w-4" /></div>
                                                <div><div className={`text-sm font-semibold ${i === 0 ? "text-[#0F828C]" : "text-gray-700 dark:text-slate-300"}`}>{bid.user}</div><div className="text-xs text-gray-500 dark:text-slate-400">{bid.time}</div></div>
                                            </div>
                                            <div className={`text-sm font-bold ${i === 0 ? "text-[#0F828C]" : "text-gray-700 dark:text-slate-300"}`}>{bid.amount}</div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        <div className="flex items-center justify-center gap-4 text-xs text-gray-500 dark:text-slate-400">
                            <span className="flex items-center gap-1"><Shield className="h-3.5 w-3.5 text-[#0F828C]" />Secure</span>
                            <span className="flex items-center gap-1"><CheckCircle2 className="h-3.5 w-3.5 text-[#78B9B5]" />Verified</span>
                            <span className="flex items-center gap-1"><Zap className="h-3.5 w-3.5 text-[#065084]" />Instant</span>
                        </div>
                    </div>
                </div>
            </div>

            <div className="relative flex items-center justify-between border-t border-gray-200 dark:border-slate-700 px-5 py-3 sm:px-6">
                <span className="text-xs text-gray-500 dark:text-slate-400">Press ESC to close {showNavigation && "• ← → to navigate"}</span>
                <span className="text-xs text-gray-500 dark:text-slate-400">Premium Auctions</span>
            </div>
        </div>
    </div>

    {toast && (
        <div className="fixed left-1/2 top-8 z-[10001] -translate-x-1/2 animate-[slideDown_200ms_ease-out]">
            <div className="rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-5 py-3 text-sm font-semibold text-gray-900 dark:text-white shadow-[0_20px_60px_rgba(15,23,42,0.15)] backdrop-blur-xl">{toast}</div>
        </div>
    )}

    <style jsx global>{`
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes modalIn { from { opacity: 0; transform: scale(0.95) translateY(10px); } to { opacity: 1; transform: scale(1) translateY(0); } }
        @keyframes slideDown { from { opacity: 0; transform: translate(-50%, -20px); } to { opacity: 1; transform: translate(-50%, 0); } }
    `}</style>
</>,
        document.body
    );
}
