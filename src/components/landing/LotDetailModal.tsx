"use client";

import Image from "next/image";
import { useEffect, useState, useMemo } from "react";
import { createPortal } from "react-dom";
import {
    X,
    Gavel,
    Heart,
    Share2,
    Shield,
    Award,
    TrendingUp,
    Users,
    Clock,
    ChevronLeft,
    ChevronRight,
    Plus,
    Minus,
    Sparkles,
    Eye,
    CheckCircle2,
    Zap,
    ArrowRight,
    Timer,
} from "lucide-react";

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
    const [now, setNow] = useState(() => Date.now());

    const endMs = useMemo(() => {
        if (!endAt) return null;
        const d = endAt instanceof Date ? endAt : new Date(endAt);
        const t = d.getTime();
        return Number.isFinite(t) ? t : null;
    }, [endAt]);

    useEffect(() => {
        if (!endMs) return;
        const id = window.setInterval(() => setNow(Date.now()), 1000);
        return () => window.clearInterval(id);
    }, [endMs]);

    if (!endMs) return null;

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
            ? "bg-rose-500/10 border-rose-500/30 text-rose-400"
            : warn
                ? "bg-amber-500/10 border-amber-500/30 text-amber-400"
                : "bg-emerald-500/10 border-emerald-500/30 text-emerald-400";

    const dotColor = ended ? "bg-white/40" : danger ? "bg-rose-400" : warn ? "bg-amber-400" : "bg-emerald-400";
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
};

type ModalProps = {
    item: LotItem;
    isOpen: boolean;
    onClose: () => void;
    onPrev?: () => void;
    onNext?: () => void;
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
    onClose,
    onPrev,
    onNext,
    showNavigation = false,
    currentIndex = 0,
    totalItems = 1,
}: ModalProps) {
    const [mounted, setMounted] = useState(false);
    const [activeTab, setActiveTab] = useState<"bid" | "details" | "history">("bid");
    const [toast, setToast] = useState<string | null>(null);
    const [isWatchlisted, setIsWatchlisted] = useState(false);
    const [imageLoaded, setImageLoaded] = useState(false);

    useEffect(() => setMounted(true), []);

    useEffect(() => {
        setImageLoaded(false);
        setActiveTab("bid");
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
        setBidAmount(currentBid + increment);
    }, [item.id, currentBid, increment]);

    useEffect(() => {
        if (!isOpen) return;
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") onClose();
            if (e.key === "ArrowLeft" && onPrev) onPrev();
            if (e.key === "ArrowRight" && onNext) onNext();
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [isOpen, onClose, onPrev, onNext]);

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

    if (!mounted || !isOpen) return null;

    return createPortal(
        <>
            <div
                className="fixed inset-0 z-[9999] bg-black/80 backdrop-blur-md animate-[fadeIn_200ms_ease-out]"
                onClick={onClose}
            />

            <div
                className="fixed inset-4 z-[10000] flex items-center justify-center pointer-events-none"
                onClick={onClose}
            >
                <div
                    className="relative w-full max-w-6xl max-h-[calc(100vh-32px)] overflow-hidden rounded-3xl border border-white/10 bg-[#080c14] shadow-[0_50px_200px_rgba(0,0,0,0.9)] pointer-events-auto animate-[modalIn_250ms_ease-out]"
                    onClick={(e) => e.stopPropagation()}
                >
                    <div className="pointer-events-none absolute inset-0 overflow-hidden">
                        <div className="absolute -left-40 -top-40 h-[500px] w-[500px] rounded-full bg-emerald-500/[0.07] blur-[180px]" />
                        <div className="absolute -right-40 top-0 h-[500px] w-[500px] rounded-full bg-cyan-500/[0.07] blur-[180px]" />
                        <div className="absolute -bottom-40 left-1/3 h-[400px] w-[400px] rounded-full bg-violet-500/[0.05] blur-[150px]" />
                    </div>

                    {/* Header */}
                    <div className="relative flex items-center justify-between gap-4 border-b border-white/10 px-5 py-4 sm:px-6">
                        <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                                <span className="rounded-lg bg-white/10 px-2.5 py-1 text-xs font-bold text-white/70">{item.id}</span>
                                <span className="rounded-lg bg-gradient-to-r from-emerald-500/20 to-cyan-500/20 border border-emerald-500/30 px-2.5 py-1 text-xs font-bold text-emerald-400">{item.tag}</span>
                                <LiveCountdownInline endAt={item.endAt} size="sm" showIcon />
                            </div>
                            <h2 className="mt-2 truncate text-lg font-black text-white sm:text-xl">{item.title}</h2>
                            <p className="truncate text-sm text-white/50">{item.subtitle}</p>
                        </div>

                        <div className="flex items-center gap-2">
                            <button onClick={toggleWatchlist} className={`grid h-11 w-11 place-items-center rounded-xl border-2 transition-all ${isWatchlisted ? "border-rose-500/40 bg-rose-500/10 text-rose-400" : "border-white/10 bg-white/5 text-white/60 hover:bg-white/10 hover:text-white"}`} aria-label="Toggle watchlist">
                                <Heart className={`h-5 w-5 ${isWatchlisted ? "fill-current" : ""}`} />
                            </button>
                            <button className="grid h-11 w-11 place-items-center rounded-xl border-2 border-white/10 bg-white/5 text-white/60 transition hover:bg-white/10 hover:text-white" aria-label="Share">
                                <Share2 className="h-5 w-5" />
                            </button>
                            <button className="grid h-11 w-11 place-items-center rounded-xl border-2 border-white/10 bg-white/5 text-white/60 transition hover:bg-white/10 hover:text-white" onClick={onClose} aria-label="Close">
                                <X className="h-5 w-5" />
                            </button>
                        </div>
                    </div>

                    {/* Content */}
                    <div className="relative max-h-[calc(100vh-180px)] overflow-y-auto">
                        <div className="grid gap-5 p-5 sm:p-6 lg:grid-cols-[1.2fr_0.8fr]">
                            {/* Image */}
                            <div className="relative overflow-hidden rounded-2xl border-2 border-white/10 bg-[#0c1220]">
                                <div className="h-1 w-full bg-gradient-to-r from-emerald-500 via-cyan-500 to-violet-500" />
                                <div className="relative p-6">
                                    <div className="relative aspect-square w-full overflow-hidden rounded-xl">
                                        <div className="pointer-events-none absolute inset-0">
                                            <div className="absolute left-[20%] top-[20%] h-40 w-40 rounded-full bg-emerald-500/20 blur-3xl" />
                                            <div className="absolute right-[20%] bottom-[20%] h-40 w-40 rounded-full bg-cyan-500/15 blur-3xl" />
                                        </div>
                                        {!imageLoaded && <div className="absolute inset-0 animate-pulse bg-white/5 rounded-xl" />}
                                        <Image src={item.image} alt={item.title} fill priority className={`object-contain drop-shadow-[0_30px_80px_rgba(0,0,0,0.6)] transition-all duration-500 ${imageLoaded ? "opacity-100 scale-100" : "opacity-0 scale-95"}`} onLoad={() => setImageLoaded(true)} />
                                    </div>
                                    <div className="mt-4 flex items-center justify-between">
                                        <div className="flex items-center gap-4 text-xs text-white/40">
                                            <span className="flex items-center gap-1.5"><Eye className="h-3.5 w-3.5" />{watchers} watching</span>
                                            <span className="flex items-center gap-1.5"><TrendingUp className="h-3.5 w-3.5" />{totalBids} bids</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <span className="rounded-lg bg-white/10 px-2.5 py-1 text-[10px] font-bold text-white/60">{item.brand}</span>
                                            <span className="rounded-lg bg-white/10 px-2.5 py-1 text-[10px] font-bold text-white/60">{item.category}</span>
                                        </div>
                                    </div>
                                </div>
                                {showNavigation && (
                                    <div className="flex items-center justify-between border-t border-white/10 px-4 py-3">
                                        <button onClick={onPrev} className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm text-white/70 transition hover:bg-white/10"><ChevronLeft className="h-4 w-4" />Previous</button>
                                        <span className="text-sm text-white/40">{currentIndex + 1} of {totalItems}</span>
                                        <button onClick={onNext} className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm text-white/70 transition hover:bg-white/10">Next<ChevronRight className="h-4 w-4" /></button>
                                    </div>
                                )}
                            </div>

                            {/* Bid Panel */}
                            <div className="flex flex-col gap-4">
                                <div className="flex gap-1 rounded-xl bg-white/5 p-1">
                                    {(["bid", "details", "history"] as const).map((tab) => (
                                        <button key={tab} onClick={() => setActiveTab(tab)} className={`flex-1 rounded-lg py-2.5 text-sm font-semibold transition-all ${activeTab === tab ? "bg-white/10 text-white shadow" : "text-white/50 hover:text-white/70"}`}>
                                            {tab.charAt(0).toUpperCase() + tab.slice(1)}
                                        </button>
                                    ))}
                                </div>

                                <div className="flex-1 rounded-2xl border-2 border-white/10 bg-[#0c1220] p-4">
                                    {activeTab === "bid" && (
                                        <div className="space-y-4 animate-[fadeIn_200ms_ease-out]">
                                            <div className="rounded-xl bg-gradient-to-r from-emerald-500/10 to-cyan-500/10 border border-emerald-500/30 p-4">
                                                <div className="flex items-center justify-between">
                                                    <span className="text-xs font-semibold text-white/50">Current Bid</span>
                                                    <span className="flex items-center gap-1.5 text-xs text-emerald-400">
                                                        <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" /><span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" /></span>
                                                        Live
                                                    </span>
                                                </div>
                                                <div className="mt-2 text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400">{formatLkr(currentBid)}</div>
                                                <div className="mt-2 flex items-center gap-4 text-xs text-white/50">
                                                    <span className="flex items-center gap-1"><Users className="h-3.5 w-3.5" />{bidders} bidders</span>
                                                    <span className="flex items-center gap-1"><TrendingUp className="h-3.5 w-3.5" />{totalBids} bids</span>
                                                </div>
                                            </div>

                                            <div className={`flex items-center gap-3 rounded-xl p-3 ${reserveMet ? "bg-emerald-500/10 border border-emerald-500/30" : "bg-amber-500/10 border border-amber-500/30"}`}>
                                                {reserveMet ? <CheckCircle2 className="h-5 w-5 text-emerald-400" /> : <Clock className="h-5 w-5 text-amber-400" />}
                                                <div>
                                                    <div className={`text-sm font-bold ${reserveMet ? "text-emerald-400" : "text-amber-400"}`}>Reserve {reserveMet ? "Met" : "Not Met"}</div>
                                                    <div className="text-xs text-white/50">Reserve price: {formatLkr(reservePrice)}</div>
                                                </div>
                                            </div>

                                            <div className="space-y-3">
                                                <div className="text-sm font-semibold text-white">Your Bid</div>
                                                <div className="flex items-center gap-2">
                                                    <button type="button" onClick={() => setBidAmount((v) => Math.max(currentBid + increment, v - increment))} className="grid h-12 w-12 shrink-0 place-items-center rounded-xl border-2 border-white/10 bg-white/5 text-white/70 transition hover:bg-white/10"><Minus className="h-5 w-5" /></button>
                                                    <input value={bidAmount ? formatLkr(bidAmount) : ""} onChange={(e) => setBidAmount(parseLkr(e.target.value))} className="h-12 flex-1 rounded-xl border-2 border-white/10 bg-white/5 px-4 text-center text-lg font-bold text-white outline-none transition focus:border-emerald-500/50" placeholder={formatLkr(currentBid + increment)} inputMode="numeric" />
                                                    <button type="button" onClick={() => setBidAmount((v) => v + increment)} className="grid h-12 w-12 shrink-0 place-items-center rounded-xl border-2 border-white/10 bg-white/5 text-white/70 transition hover:bg-white/10"><Plus className="h-5 w-5" /></button>
                                                </div>
                                                <div className="flex flex-wrap gap-2">
                                                    {[1, 2, 3, 5].map((m) => (
                                                        <button key={m} type="button" onClick={() => setBidAmount(currentBid + increment * m)} className={`flex-1 min-w-[70px] rounded-xl border px-3 py-2.5 text-xs font-bold transition ${m === 5 ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20" : "border-white/10 bg-white/5 text-white/70 hover:bg-white/10"}`}>+{m}x</button>
                                                    ))}
                                                </div>
                                                <div className="text-xs text-white/40">Min: {formatLkr(currentBid + increment)} • Increment: {formatLkr(increment)}</div>
                                            </div>

                                            <button type="button" onClick={placeBid} className="group relative w-full overflow-hidden rounded-xl py-4 font-bold text-white shadow-lg transition-all hover:scale-[1.02] active:scale-[0.98]">
                                                <div className="absolute inset-0 bg-gradient-to-r from-emerald-500 via-emerald-400 to-cyan-500" />
                                                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
                                                <span className="relative flex items-center justify-center gap-2"><Gavel className="h-5 w-5" />Place Bid<ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" /></span>
                                            </button>
                                        </div>
                                    )}

                                    {activeTab === "details" && (
                                        <div className="space-y-4 animate-[fadeIn_200ms_ease-out]">
                                            <div className="grid grid-cols-2 gap-3">
                                                <div className="rounded-xl border border-white/10 bg-white/5 p-3"><div className="flex items-center gap-2 text-white/40"><Award className="h-4 w-4" /><span className="text-xs">Brand</span></div><div className="mt-1 text-sm font-bold text-white">{item.brand}</div></div>
                                                <div className="rounded-xl border border-white/10 bg-white/5 p-3"><div className="flex items-center gap-2 text-white/40"><Sparkles className="h-4 w-4" /><span className="text-xs">Category</span></div><div className="mt-1 text-sm font-bold text-white">{item.category}</div></div>
                                                <div className="rounded-xl border border-white/10 bg-white/5 p-3"><div className="flex items-center gap-2 text-white/40"><Shield className="h-4 w-4" /><span className="text-xs">Condition</span></div><div className="mt-1 text-sm font-bold text-white">Excellent</div></div>
                                                <div className="rounded-xl border border-white/10 bg-white/5 p-3"><div className="flex items-center gap-2 text-white/40"><CheckCircle2 className="h-4 w-4" /><span className="text-xs">Authenticity</span></div><div className="mt-1 text-sm font-bold text-white">Verified</div></div>
                                            </div>
                                            <div className="rounded-xl border border-white/10 bg-white/5 p-4"><div className="text-sm font-bold text-white mb-2">Description</div><p className="text-sm text-white/60 leading-relaxed">Premium {item.brand} timepiece in excellent condition. Comes with original box, papers, and 2-year warranty. Authenticated by our expert team.</p></div>
                                            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4"><div className="flex items-center gap-2 text-emerald-400"><Shield className="h-5 w-5" /><span className="font-bold">Buyer Protection</span></div><p className="mt-2 text-sm text-white/60">Full refund if item not as described. Secure escrow payment.</p></div>
                                        </div>
                                    )}

                                    {activeTab === "history" && (
                                        <div className="space-y-3 animate-[fadeIn_200ms_ease-out]">
                                            <div className="text-sm text-white/50">Recent bid activity</div>
                                            {bidHistory.map((bid, i) => (
                                                <div key={i} className={`flex items-center justify-between rounded-xl p-3 ${i === 0 ? "bg-emerald-500/10 border border-emerald-500/30" : "bg-white/5 border border-white/10"}`}>
                                                    <div className="flex items-center gap-3">
                                                        <div className={`grid h-9 w-9 place-items-center rounded-lg ${i === 0 ? "bg-emerald-500/20 text-emerald-400" : "bg-white/10 text-white/50"}`}><Gavel className="h-4 w-4" /></div>
                                                        <div><div className={`text-sm font-semibold ${i === 0 ? "text-emerald-400" : "text-white/80"}`}>{bid.user}</div><div className="text-xs text-white/40">{bid.time}</div></div>
                                                    </div>
                                                    <div className={`text-sm font-bold ${i === 0 ? "text-emerald-400" : "text-white/70"}`}>{bid.amount}</div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>

                                <div className="flex items-center justify-center gap-4 text-xs text-white/40">
                                    <span className="flex items-center gap-1"><Shield className="h-3.5 w-3.5 text-emerald-400" />Secure</span>
                                    <span className="flex items-center gap-1"><CheckCircle2 className="h-3.5 w-3.5 text-cyan-400" />Verified</span>
                                    <span className="flex items-center gap-1"><Zap className="h-3.5 w-3.5 text-amber-400" />Instant</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="relative flex items-center justify-between border-t border-white/10 px-5 py-3 sm:px-6">
                        <span className="text-xs text-white/40">Press ESC to close {showNavigation && "• ← → to navigate"}</span>
                        <span className="text-xs text-white/40">Premium Auctions</span>
                    </div>
                </div>
            </div>

            {toast && (
                <div className="fixed left-1/2 top-8 z-[10001] -translate-x-1/2 animate-[slideDown_200ms_ease-out]">
                    <div className="rounded-xl border border-white/10 bg-[#080c14] px-5 py-3 text-sm font-semibold text-white shadow-[0_20px_60px_rgba(0,0,0,0.5)] backdrop-blur-xl">{toast}</div>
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
