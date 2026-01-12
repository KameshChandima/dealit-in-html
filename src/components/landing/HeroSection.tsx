"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import {
    ChevronLeft,
    ChevronRight,
    Gavel,
    Users,
    TrendingUp,
    BadgeCheck,
    Eye,
    Shield,
    Zap,
    ArrowRight,
    Play,
    Clock,
    Timer,
} from "lucide-react";

import LotDetailModal, { type LotItem } from "./LotDetailModal";

export type Item = LotItem;

type HeroSectionProps = {
    current: Item;
    active: number;
    total: number;
    onPrev: () => void;
    onNext: () => void;
};

// ============================================================
// Inline LiveCountdown
// ============================================================
function LiveCountdownInline({
    endAt,
    size = "md",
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

    const dotColor = ended
        ? "bg-white/40"
        : danger
            ? "bg-rose-400"
            : warn
                ? "bg-amber-400"
                : "bg-emerald-400";

    const sizeClass = size === "sm" ? "px-3 py-1.5 text-xs" : "px-4 py-2 text-sm";

    return (
        <div className={`inline-flex items-center gap-2 rounded-xl border ${colors} ${sizeClass}`}>
            <span className="relative flex h-2 w-2">
                <span
                    className={`absolute inline-flex h-full w-full rounded-full ${dotColor} ${!ended ? "animate-ping" : ""
                        } opacity-60`}
                />
                <span className={`relative inline-flex h-2 w-2 rounded-full ${dotColor}`} />
            </span>
            {showIcon && <Timer className="h-4 w-4" />}
            <span className="font-bold">{ended ? "Ended" : timeText}</span>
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
function formatLkr(n: number) {
    return `LKR ${Math.max(0, Math.round(n)).toLocaleString("en-US")}`;
}

// ============================================================
// Stat Card
// ============================================================
function StatCard({
    icon,
    label,
    value,
    accent,
}: {
    icon: React.ReactNode;
    label: string;
    value: string;
    accent: "emerald" | "cyan" | "violet";
}) {
    const styles =
        {
            emerald: {
                bg: "from-emerald-500/10 to-emerald-500/5",
                border: "border-emerald-500/20",
                iconBg: "bg-emerald-500/20 text-emerald-400",
            },
            cyan: {
                bg: "from-cyan-500/10 to-cyan-500/5",
                border: "border-cyan-500/20",
                iconBg: "bg-cyan-500/20 text-cyan-400",
            },
            violet: {
                bg: "from-violet-500/10 to-violet-500/5",
                border: "border-violet-500/20",
                iconBg: "bg-violet-500/20 text-violet-400",
            },
        }[accent];

    return (
        <div className={`rounded-2xl border ${styles.border} bg-gradient-to-br ${styles.bg} p-3 sm:p-4`}>
            <div className="flex items-center gap-2">
                <div className={`grid h-9 w-9 place-items-center rounded-xl ${styles.iconBg}`}>{icon}</div>
                <span className="text-xs text-white/50">{label}</span>
            </div>
            <div className="mt-2 text-base font-black text-white sm:text-lg">{value}</div>
        </div>
    );
}

// ============================================================
// HeroSection (default export + typed props) ✅
// ============================================================
export default function HeroSection({
    current,
    active,
    total,
    onPrev,
    onNext,
}: HeroSectionProps) {
    const [mounted, setMounted] = useState(false);
    const [detailsOpen, setDetailsOpen] = useState(false);
    const [imageLoaded, setImageLoaded] = useState(false);

    const endTimesRef = useRef<Record<string, number>>({});
    const getEndTime = (id: string) => {
        if (!endTimesRef.current[id]) {
            const seed = Array.from(id).reduce((a, c) => a + c.charCodeAt(0), 0);
            const minutes = 10 + (seed % 46);
            endTimesRef.current[id] = Date.now() + minutes * 60 * 1000;
        }
        return endTimesRef.current[id];
    };

    useEffect(() => setMounted(true), []);

    useEffect(() => {
        if (detailsOpen) return;
        const id = window.setInterval(() => onNext(), 6000);
        return () => window.clearInterval(id);
    }, [detailsOpen, onNext]);

    useEffect(() => setImageLoaded(false), [current.id]);

    const basePrice = useMemo(() => parseLkr(current.price), [current.price]);
    const currentBid = useMemo(() => {
        const seed = Array.from(current.id).reduce((a, c) => a + c.charCodeAt(0), 0);
        const jitter = ((seed % 18) - 6) / 100;
        return Math.round(basePrice * (1 + jitter));
    }, [basePrice, current.id]);

    const increment = useMemo(() => {
        if (currentBid < 1_000_000) return 25_000;
        if (currentBid < 2_000_000) return 50_000;
        if (currentBid < 5_000_000) return 100_000;
        return 150_000;
    }, [currentBid]);

    const bidders = useMemo(() => {
        const seed = Array.from(current.id).reduce((a, c) => a * 31 + c.charCodeAt(0), 7);
        return 12 + (seed % 87);
    }, [current.id]);

    const watchers = useMemo(() => bidders + Math.floor(bidders * 0.6), [bidders]);

    const endAt = useMemo(
        () => current.endAt ?? getEndTime(current.id),
        [current.endAt, current.id]
    );

    const itemWithEndAt = useMemo(() => ({ ...current, endAt }), [current, endAt]);

    return (
        <>
            <section className="relative overflow-hidden">
                <div className="pointer-events-none absolute inset-0">
                    <div className="absolute -left-40 -top-40 h-[700px] w-[700px] rounded-full bg-emerald-500/[0.08] blur-[200px]" />
                    <div className="absolute -right-40 top-20 h-[700px] w-[700px] rounded-full bg-cyan-500/[0.08] blur-[200px]" />
                    <div className="absolute -bottom-40 left-1/3 h-[600px] w-[600px] rounded-full bg-violet-500/[0.05] blur-[180px]" />
                    <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.01)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.01)_1px,transparent_1px)] bg-[size:50px_50px]" />
                </div>

                <div className="relative px-4 py-10 sm:px-6 sm:py-16 lg:px-8">
                    <div className="mx-auto max-w-7xl">
                        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
                            {/* Left */}
                            <div className="order-2 lg:order-1">
                                <div className="inline-flex items-center gap-2.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-4 py-2">
                                    <span className="relative flex h-2.5 w-2.5">
                                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                                        <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400" />
                                    </span>
                                    <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                                        {current.tag} • Live Auction
                                    </span>
                                </div>

                                <div key={current.id} className="mt-6 animate-[heroFadeIn_400ms_ease-out]">
                                    <h1 className="text-4xl font-black leading-[1.1] tracking-tight text-white sm:text-5xl lg:text-6xl">
                                        {current.title}
                                        <span className="block bg-gradient-to-r from-white/60 to-white/40 bg-clip-text text-transparent">
                                            {current.subtitle}
                                        </span>
                                    </h1>
                                    <p className="mt-6 max-w-lg text-base leading-relaxed text-white/50 sm:text-lg">
                                        Bid on verified premium timepieces with real-time updates. Place quick bids, track time
                                        left, and win authenticated lots.
                                    </p>
                                </div>

                                <div className="mt-8 grid grid-cols-3 gap-3 sm:gap-4">
                                    <StatCard
                                        icon={<TrendingUp className="h-5 w-5" />}
                                        label="Current Bid"
                                        value={formatLkr(currentBid)}
                                        accent="emerald"
                                    />
                                    <StatCard
                                        icon={<Users className="h-5 w-5" />}
                                        label="Bidders"
                                        value={`${bidders}`}
                                        accent="cyan"
                                    />
                                    <StatCard
                                        icon={<Eye className="h-5 w-5" />}
                                        label="Watching"
                                        value={`${watchers}`}
                                        accent="violet"
                                    />
                                </div>

                                <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                                    <button
                                        type="button"
                                        onClick={() => setDetailsOpen(true)}
                                        className="group relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-2xl px-8 py-4 font-bold text-white shadow-lg transition-all hover:scale-[1.02] active:scale-[0.98]"
                                    >
                                        <div className="absolute inset-0 bg-gradient-to-r from-emerald-500 via-emerald-400 to-cyan-500" />
                                        <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
                                        <Gavel className="relative h-5 w-5" />
                                        <span className="relative">Place Bid</span>
                                        <ArrowRight className="relative h-5 w-5 transition-transform group-hover:translate-x-1" />
                                    </button>

                                    <Link
                                        href="/auctions"
                                        className="group inline-flex items-center justify-center gap-2 rounded-2xl border-2 border-white/10 bg-white/5 px-6 py-4 font-semibold text-white/80 transition-all hover:border-white/20 hover:bg-white/10"
                                    >
                                        <Play className="h-5 w-5" />
                                        Explore Auctions
                                        <ChevronRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
                                    </Link>
                                </div>

                                <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-white/40">
                                    <span className="flex items-center gap-1.5">
                                        <Zap className="h-4 w-4 text-amber-400" />
                                        Min bid:{" "}
                                        <span className="font-semibold text-white/60">{formatLkr(currentBid + increment)}</span>
                                    </span>
                                    <span className="h-1 w-1 rounded-full bg-white/20" />
                                    <span className="flex items-center gap-1.5">
                                        <Shield className="h-4 w-4 text-emerald-400" />
                                        Verified seller
                                    </span>
                                </div>
                            </div>

                            {/* Right */}
                            <div className="order-1 lg:order-2">
                                <div className="relative">
                                    <div className="absolute -inset-4 rounded-[40px] bg-gradient-to-r from-emerald-500/20 via-cyan-500/20 to-violet-500/20 blur-2xl opacity-50" />

                                    <div className="relative overflow-hidden rounded-3xl border-2 border-white/10 bg-[#0c1220] shadow-[0_30px_100px_rgba(0,0,0,0.5)]">
                                        <div className="h-1.5 w-full bg-gradient-to-r from-emerald-500 via-cyan-500 to-violet-500" />

                                        <div className="relative p-6 sm:p-8">
                                            <div className="mb-4 flex items-center justify-between">
                                                <LiveCountdownInline endAt={endAt} size="md" />
                                                <div className="flex items-center gap-2">
                                                    <span className="rounded-lg bg-white/10 px-2.5 py-1 text-[10px] font-bold text-white/60">
                                                        {current.brand}
                                                    </span>
                                                    <span className="rounded-lg bg-white/10 px-2.5 py-1 text-[10px] font-bold text-white/60">
                                                        {current.category}
                                                    </span>
                                                </div>
                                            </div>

                                            <button
                                                type="button"
                                                onClick={() => setDetailsOpen(true)}
                                                className="group relative aspect-square w-full cursor-pointer outline-none"
                                                aria-label="View lot details"
                                            >
                                                <div className="pointer-events-none absolute inset-0">
                                                    <div className="absolute left-[15%] top-[15%] h-40 w-40 rounded-full bg-emerald-500/20 blur-3xl transition-all duration-500 group-hover:bg-emerald-500/30" />
                                                    <div className="absolute bottom-[15%] right-[15%] h-40 w-40 rounded-full bg-cyan-500/15 blur-3xl transition-all duration-500 group-hover:bg-cyan-500/25" />
                                                    <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_35%_30%,rgba(255,255,255,0.08),transparent_60%)]" />
                                                </div>

                                                {!imageLoaded && (
                                                    <div className="absolute inset-0 flex items-center justify-center">
                                                        <div className="h-3/4 w-3/4 animate-pulse rounded-2xl bg-white/5" />
                                                    </div>
                                                )}

                                                <div
                                                    key={current.id}
                                                    className={`absolute inset-0 transition-all duration-500 ${imageLoaded ? "opacity-100" : "opacity-0"
                                                        }`}
                                                >
                                                    <Image
                                                        src={current.image}
                                                        alt={current.title}
                                                        fill
                                                        priority
                                                        className="object-contain p-4 drop-shadow-[0_35px_80px_rgba(0,0,0,0.6)] transition-transform duration-700 group-hover:scale-105"
                                                        onLoad={() => setImageLoaded(true)}
                                                    />
                                                </div>

                                                <div className="absolute inset-0 flex items-center justify-center rounded-2xl bg-black/0 opacity-0 transition-all duration-300 group-hover:bg-black/30 group-hover:opacity-100">
                                                    <span className="flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-5 py-3 text-sm font-semibold text-white backdrop-blur-sm">
                                                        <Eye className="h-4 w-4" />
                                                        View Details & Bid
                                                    </span>
                                                </div>
                                            </button>

                                            <div className="mt-4 flex items-center justify-between">
                                                <div>
                                                    <div className="text-xs font-semibold uppercase tracking-wider text-white/40">
                                                        Lot {current.id}
                                                    </div>
                                                    <div className="mt-1 text-lg font-black text-white">{formatLkr(currentBid)}</div>
                                                </div>
                                                <span className="flex items-center gap-1.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-xs font-bold text-emerald-400">
                                                    <BadgeCheck className="h-3.5 w-3.5" />
                                                    Verified
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Navigation */}
                        <div className="mt-10 flex items-center justify-center gap-6">
                            <button
                                onClick={onPrev}
                                className="grid h-14 w-14 place-items-center rounded-2xl border-2 border-white/10 bg-white/5 text-white/70 shadow-lg transition-all hover:border-white/20 hover:bg-white/10 active:scale-95"
                                aria-label="Previous"
                            >
                                <ChevronLeft className="h-6 w-6" />
                            </button>

                            <div className="flex items-center gap-2">
                                {Array.from({ length: total }).map((_, i) => (
                                    <button
                                        key={i}
                                        onClick={() => {
                                            const diff = i - active;
                                            if (diff > 0) for (let j = 0; j < diff; j++) onNext();
                                            else for (let j = 0; j < -diff; j++) onPrev();
                                        }}
                                        className={`h-2.5 rounded-full transition-all duration-300 ${i === active
                                                ? "w-10 bg-gradient-to-r from-emerald-400 to-cyan-400"
                                                : "w-2.5 bg-white/20 hover:bg-white/40"
                                            }`}
                                        aria-label={`Go to slide ${i + 1}`}
                                    />
                                ))}
                            </div>

                            <button
                                onClick={onNext}
                                className="grid h-14 w-14 place-items-center rounded-2xl border-2 border-white/10 bg-white/5 text-white/70 shadow-lg transition-all hover:border-white/20 hover:bg-white/10 active:scale-95"
                                aria-label="Next"
                            >
                                <ChevronRight className="h-6 w-6" />
                            </button>
                        </div>

                        {/* Trust indicators */}
                        <div className="mt-8 flex flex-wrap items-center justify-center gap-6 text-sm text-white/40">
                            <span className="flex items-center gap-2">
                                <Shield className="h-5 w-5 text-emerald-400" />
                                Secure Bidding
                            </span>
                            <span className="h-1 w-1 rounded-full bg-white/20" />
                            <span className="flex items-center gap-2">
                                <BadgeCheck className="h-5 w-5 text-cyan-400" />
                                Verified Sellers
                            </span>
                            <span className="h-1 w-1 rounded-full bg-white/20" />
                            <span className="flex items-center gap-2">
                                <Clock className="h-5 w-5 text-violet-400" />
                                Real-time Updates
                            </span>
                        </div>
                    </div>
                </div>
            </section>

            {mounted && (
                <LotDetailModal
                    item={itemWithEndAt}
                    isOpen={detailsOpen}
                    onClose={() => setDetailsOpen(false)}
                    onPrev={onPrev}
                    onNext={onNext}
                    showNavigation
                    currentIndex={active}
                    totalItems={total}
                />
            )}

            <style jsx global>{`
        @keyframes heroFadeIn {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
        </>
    );
}
