"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
    ChevronLeft,
    ChevronRight,
    Gavel,
    X,
    Timer,
    Users,
    TrendingUp,
    BadgeCheck,
    Plus,
    Minus,
} from "lucide-react";
import type { Item } from "./LiveLots";

function parseLkr(value: string) {
    // "LKR 2,850,000" -> 2850000
    const num = Number(String(value).replace(/[^\d]/g, ""));
    return Number.isFinite(num) ? num : 0;
}

function formatLkr(n: number) {
    return `LKR ${Math.max(0, Math.round(n)).toLocaleString("en-US")}`;
}

function clamp(n: number, min: number, max: number) {
    return Math.max(min, Math.min(max, n));
}

function formatCountdown(ms: number) {
    const s = Math.max(0, Math.floor(ms / 1000));
    const hh = Math.floor(s / 3600);
    const mm = Math.floor((s % 3600) / 60);
    const ss = s % 60;
    const pad = (x: number) => String(x).padStart(2, "0");
    return hh > 0 ? `${hh}:${pad(mm)}:${pad(ss)}` : `${mm}:${pad(ss)}`;
}

export default function HeroSection({
    current,
    active,
    total,
    onPrev,
    onNext,
}: {
    current: Item;
    active: number;
    total: number;
    onPrev: () => void;
    onNext: () => void;
}) {
    const [mounted, setMounted] = useState(false);
    const [detailsOpen, setDetailsOpen] = useState(false);
    const [toast, setToast] = useState<string | null>(null);

    // Stable “end times” per item id (demo)
    const endTimesRef = useRef<Record<string, number>>({});
    const getEndTime = (id: string) => {
        if (!endTimesRef.current[id]) {
            // 10–55 minutes from now, stable per id
            const seed = Array.from(id).reduce((a, c) => a + c.charCodeAt(0), 0);
            const minutes = 10 + (seed % 46);
            endTimesRef.current[id] = Date.now() + minutes * 60 * 1000;
        }
        return endTimesRef.current[id];
    };

    // Tick each second for countdown
    const [now, setNow] = useState(() => Date.now());
    useEffect(() => {
        const id = window.setInterval(() => setNow(Date.now()), 1000);
        return () => window.clearInterval(id);
    }, []);

    useEffect(() => setMounted(true), []);

    // Auto-slide every 5 seconds (pause when modal open)
    useEffect(() => {
        if (detailsOpen) return;
        const id = window.setInterval(() => onNext(), 5000);
        return () => window.clearInterval(id);
    }, [detailsOpen, onNext]);

    // ESC close + arrow navigation (when modal open)
    useEffect(() => {
        if (!detailsOpen) return;
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") setDetailsOpen(false);
            if (e.key === "ArrowLeft") onPrev();
            if (e.key === "ArrowRight") onNext();
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [detailsOpen, onPrev, onNext]);

    // Lock scroll when modal open
    useEffect(() => {
        if (!detailsOpen) return;
        const prev = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        return () => {
            document.body.style.overflow = prev;
        };
    }, [detailsOpen]);

    // ---------- Auction/Bid demo data ----------
    const basePrice = useMemo(() => parseLkr(current.price), [current.price]);

    // Build a realistic “current bid” slightly below/above base price
    const currentBid = useMemo(() => {
        const seed = Array.from(current.id).reduce((a, c) => a + c.charCodeAt(0), 0);
        const jitter = ((seed % 18) - 6) / 100; // -6% .. +11%
        return Math.round(basePrice * (1 + jitter));
    }, [basePrice, current.id]);

    const reservePrice = useMemo(() => Math.round(currentBid * 1.08), [currentBid]);
    const increment = useMemo(() => {
        // step by size
        if (currentBid < 1_000_000) return 25_000;
        if (currentBid < 2_000_000) return 50_000;
        if (currentBid < 5_000_000) return 100_000;
        return 150_000;
    }, [currentBid]);

    const bidders = useMemo(() => {
        const seed = Array.from(current.id).reduce((a, c) => a * 31 + c.charCodeAt(0), 7);
        return 12 + (seed % 87);
    }, [current.id]);

    const endAt = useMemo(() => getEndTime(current.id), [current.id]);
    const timeLeft = useMemo(() => endAt - now, [endAt, now]);

    // Bid input
    const [bidAmount, setBidAmount] = useState<number>(() => currentBid + increment);

    // reset bid when item changes
    useEffect(() => {
        setBidAmount(currentBid + increment);
    }, [current.id, currentBid, increment]);

    const badgeText = useMemo(
        () => `${current.tag} • Live bidding`,
        [current.tag]
    );

    const openDetails = () => setDetailsOpen(true);
    const closeDetails = () => setDetailsOpen(false);

    const placeBid = () => {
        const minBid = currentBid + increment;
        if (bidAmount < minBid) {
            setToast(`Bid must be at least ${formatLkr(minBid)}.`);
            return;
        }
        setToast(`Bid placed: ${formatLkr(bidAmount)} (demo)`);
        // keep modal open; in real app, call API + update state
    };

    useEffect(() => {
        if (!toast) return;
        const id = window.setTimeout(() => setToast(null), 2200);
        return () => window.clearTimeout(id);
    }, [toast]);

    return (
        <>
            {/* ================= HERO ================= */}
            <section className="px-6 py-10 sm:px-8">
                <div className="grid gap-10 lg:grid-cols-2 lg:grid-rows-[auto_auto] lg:gap-12">
                    {/* LEFT */}
                    <div className="lg:row-start-1 lg:col-start-1">
                        <div className="inline-flex w-fit items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs font-semibold text-white/85 backdrop-blur">
                            <span className="h-2 w-2 rounded-full bg-emerald-300 shadow-[0_0_0_3px_rgba(16,185,129,0.12)]" />
                            {badgeText}
                            <span className="ml-2 inline-flex items-center gap-1 rounded-full border border-white/10 bg-black/25 px-2 py-0.5 text-[11px] text-white/70">
                                <Timer className="h-3.5 w-3.5" />
                                Ends in {formatCountdown(timeLeft)}
                            </span>
                        </div>

                        <div key={current.id} className="mt-7 animate-[fadeUp_260ms_ease-out]">
                            <h1 className="text-5xl font-extrabold leading-[1.05] tracking-tight sm:text-6xl">
                                {current.title}
                                <span className="block text-white/55">{current.subtitle}</span>
                            </h1>

                            <p className="mt-6 max-w-xl text-base leading-relaxed text-white/60">
                                Bid on verified premium items with real-time updates. Place quick bids,
                                track time left, and win lots instantly (demo UI for now).
                            </p>

                            {/* Bidding summary row */}
                            <div className="mt-6 grid gap-3 sm:grid-cols-3">
                                <InfoPill
                                    icon={<TrendingUp className="h-4 w-4" />}
                                    label="Current bid"
                                    value={formatLkr(currentBid)}
                                />
                                <InfoPill
                                    icon={<Users className="h-4 w-4" />}
                                    label="Bidders"
                                    value={`${bidders}`}
                                />
                                <InfoPill
                                    icon={<BadgeCheck className="h-4 w-4" />}
                                    label="Reserve"
                                    value={currentBid >= reservePrice ? "Met" : "Not met"}
                                />
                            </div>
                        </div>

                        {/* Buttons */}
                        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                            <Link
                                href="/auctions"
                                className="group inline-flex items-center justify-center rounded-2xl bg-emerald-400 px-6 py-3 text-sm font-extrabold text-slate-950 shadow-lg transition hover:brightness-110 active:scale-[0.99]"
                            >
                                Explore Auctions
                                <span className="ml-2 transition-transform group-hover:translate-x-0.5">
                                    →
                                </span>
                            </Link>

                            <button
                                type="button"
                                onClick={openDetails}
                                className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-6 py-3 text-sm font-semibold text-white/85 transition hover:bg-white/10 active:scale-[0.99]"
                            >
                                <Gavel className="h-4 w-4" />
                                Place Bid (demo)
                            </button>

                            <div className="text-xs text-white/50 sm:ml-2">
                                Min bid: <span className="text-white/75">{formatLkr(currentBid + increment)}</span>
                            </div>
                        </div>
                    </div>

                    {/* RIGHT */}
                    <div className="lg:row-start-1 lg:col-start-2">
                        <div className="rounded-[30px] border border-white/10 bg-white/[0.03] p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
                            <div className="relative overflow-hidden rounded-[26px] border border-white/10 bg-white/[0.03] p-6">
                                <div className="pointer-events-none absolute inset-0">
                                    <div className="absolute -left-24 -top-24 h-64 w-64 rounded-full bg-cyan-500/10 blur-3xl" />
                                    <div className="absolute -right-24 top-10 h-64 w-64 rounded-full bg-emerald-500/10 blur-3xl" />
                                </div>

                                <button
                                    type="button"
                                    onClick={openDetails}
                                    className="group relative mx-auto block aspect-square w-full max-w-[520px] cursor-pointer outline-none"
                                    aria-label="Open lot details"
                                >
                                    <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_35%_30%,rgba(255,255,255,0.12),transparent_58%)]" />

                                    <div key={current.id} className="absolute inset-0 animate-[fadeIn_200ms_ease-out]">
                                        <Image
                                            src={current.image}
                                            alt={current.title}
                                            fill
                                            priority
                                            className="object-contain drop-shadow-[0_35px_80px_rgba(0,0,0,0.65)] transition-transform duration-500 group-hover:scale-[1.02]"
                                        />
                                    </div>

                                    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full border border-white/10 bg-black/35 px-3 py-1 text-xs text-white/75 backdrop-blur">
                                        Click to view details
                                    </div>
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* CONTROLS — number between arrows */}
                    <div className="lg:row-start-2 lg:col-span-2">
                        <div className="mt-2 flex w-full items-center justify-center">
                            <div className="flex items-center gap-4">
                                <button
                                    onClick={onPrev}
                                    className="grid h-12 w-12 place-items-center rounded-2xl border border-white/10 bg-white/5 text-white/80 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] transition hover:bg-white/10 active:scale-[0.98]"
                                    aria-label="Previous"
                                >
                                    <ChevronLeft className="h-5 w-5" />
                                </button>

                                <div className="min-w-[64px] text-center text-sm font-semibold text-white/80">
                                    {active + 1} / {total}
                                </div>

                                <button
                                    onClick={onNext}
                                    className="grid h-12 w-12 place-items-center rounded-2xl border border-white/10 bg-white/5 text-white/80 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] transition hover:bg-white/10 active:scale-[0.98]"
                                    aria-label="Next"
                                >
                                    <ChevronRight className="h-5 w-5" />
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Small toast */}
            {toast && (
                <div className="pointer-events-none fixed left-1/2 top-6 z-[99999] -translate-x-1/2">
                    <div className="rounded-2xl border border-white/10 bg-[#070A12]/90 px-4 py-2 text-sm text-white/85 shadow-[0_20px_80px_rgba(0,0,0,0.6)] backdrop-blur">
                        {toast}
                    </div>
                </div>
            )}

            {/* ================= DETAILS MODAL (PORTAL) ================= */}
            {mounted &&
                detailsOpen &&
                createPortal(
                    <div
                        className="fixed inset-0 z-[9999] grid place-items-center bg-black/70 p-4 backdrop-blur-sm"
                        onClick={closeDetails}
                        role="dialog"
                        aria-modal="true"
                    >
                        <div
                            className="relative w-full max-w-5xl overflow-hidden rounded-3xl border border-white/10 bg-[#070A12]/95 shadow-[0_40px_140px_rgba(0,0,0,0.85)] animate-[zoomIn_170ms_ease-out]"
                            onClick={(e) => e.stopPropagation()}
                        >
                            {/* Header */}
                            <div className="flex items-center justify-between gap-4 border-b border-white/10 px-5 py-4">
                                <div className="min-w-0">
                                    <div className="truncate text-sm font-semibold text-white">
                                        {current.title}
                                    </div>
                                    <div className="truncate text-xs text-white/55">
                                        {current.subtitle} • {current.id}
                                    </div>
                                </div>

                                <button
                                    className="grid h-10 w-10 place-items-center rounded-full border border-white/10 bg-white/5 text-white/80 transition hover:bg-white/10"
                                    onClick={closeDetails}
                                    aria-label="Close"
                                >
                                    <X className="h-5 w-5" />
                                </button>
                            </div>

                            {/* Body */}
                            <div className="grid gap-6 p-5 lg:grid-cols-[1.15fr_0.85fr]">
                                {/* Image */}
                                <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03]">
                                    <div className="relative h-[52vh] min-h-[340px] w-full">
                                        <Image
                                            src={current.image}
                                            alt={current.title}
                                            fill
                                            priority
                                            className="object-contain p-6"
                                        />
                                    </div>
                                </div>

                                {/* Bid panel */}
                                <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                                    <div className="flex items-center justify-between">
                                        <div className="text-sm font-semibold text-white/90">
                                            Place a bid (demo)
                                        </div>
                                        <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-white/70">
                                            Ends in {formatCountdown(timeLeft)}
                                        </span>
                                    </div>

                                    <div className="mt-4 grid gap-3">
                                        <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
                                            <div className="text-xs text-white/55">Current bid</div>
                                            <div className="mt-1 text-lg font-extrabold text-white">
                                                {formatLkr(currentBid)}
                                            </div>
                                            <div className="mt-1 text-xs text-white/55">
                                                Min next bid:{" "}
                                                <span className="text-white/80">
                                                    {formatLkr(currentBid + increment)}
                                                </span>{" "}
                                                • Increment:{" "}
                                                <span className="text-white/80">
                                                    {formatLkr(increment)}
                                                </span>
                                            </div>
                                        </div>

                                        {/* Bid input */}
                                        <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
                                            <div className="flex items-center justify-between">
                                                <div className="text-xs text-white/55">Your bid</div>
                                                <div className="text-xs text-white/55">
                                                    {bidders} bidders watching
                                                </div>
                                            </div>

                                            <div className="mt-3 flex items-center gap-2">
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setBidAmount((v) => Math.max(currentBid + increment, v - increment))
                                                    }
                                                    className="grid h-11 w-11 place-items-center rounded-2xl border border-white/10 bg-white/5 text-white/85 transition hover:bg-white/10 active:scale-[0.98]"
                                                    aria-label="Decrease"
                                                >
                                                    <Minus className="h-4 w-4" />
                                                </button>

                                                <input
                                                    value={bidAmount ? formatLkr(bidAmount) : ""}
                                                    onChange={(e) => {
                                                        const n = parseLkr(e.target.value);
                                                        setBidAmount(n);
                                                    }}
                                                    className="h-11 w-full rounded-2xl border border-white/10 bg-[#070A12]/40 px-4 text-sm text-white outline-none placeholder:text-white/40 focus:border-emerald-400/40"
                                                    placeholder={formatLkr(currentBid + increment)}
                                                    inputMode="numeric"
                                                />

                                                <button
                                                    type="button"
                                                    onClick={() => setBidAmount((v) => v + increment)}
                                                    className="grid h-11 w-11 place-items-center rounded-2xl border border-white/10 bg-white/5 text-white/85 transition hover:bg-white/10 active:scale-[0.98]"
                                                    aria-label="Increase"
                                                >
                                                    <Plus className="h-4 w-4" />
                                                </button>
                                            </div>

                                            <div className="mt-3 flex flex-wrap gap-2">
                                                {[1, 2, 3].map((m) => (
                                                    <button
                                                        key={m}
                                                        type="button"
                                                        onClick={() => setBidAmount(currentBid + increment * m)}
                                                        className="rounded-2xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold text-white/80 transition hover:bg-white/10"
                                                    >
                                                        +{m} incr
                                                    </button>
                                                ))}
                                                <button
                                                    type="button"
                                                    onClick={() => setBidAmount(currentBid + increment * 5)}
                                                    className="rounded-2xl border border-emerald-400/30 bg-emerald-400/10 px-3 py-2 text-xs font-semibold text-emerald-200 transition hover:bg-emerald-400/15"
                                                >
                                                    Quick bid
                                                </button>
                                            </div>
                                        </div>

                                        <button
                                            type="button"
                                            onClick={placeBid}
                                            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-emerald-400 px-5 py-3 text-sm font-extrabold text-slate-950 shadow-lg transition hover:brightness-110 active:scale-[0.99]"
                                        >
                                            <Gavel className="h-4 w-4" />
                                            Place bid
                                        </button>

                                        <div className="text-xs text-white/50">
                                            Tip: You can use ← / → to switch lots while this modal is open.
                                        </div>
                                    </div>

                                    <div className="mt-4 border-t border-white/10 pt-4 text-xs text-white/55">
                                        Reserve price:{" "}
                                        <span className="text-white/80">{formatLkr(reservePrice)}</span>
                                        <br />
                                        Verified sellers • Secure bidding (demo)
                                    </div>
                                </div>
                            </div>

                            <div className="flex items-center justify-between border-t border-white/10 px-5 py-3 text-xs text-white/50">
                                <span>Click outside • ESC</span>
                                <span>← / → to change</span>
                            </div>
                        </div>

                        <style jsx global>{`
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
              @keyframes fadeIn {
                from {
                  opacity: 0;
                }
                to {
                  opacity: 1;
                }
              }
              @keyframes zoomIn {
                from {
                  opacity: 0;
                  transform: scale(0.985);
                }
                to {
                  opacity: 1;
                  transform: scale(1);
                }
              }
            `}</style>
                    </div>,
                    document.body
                )}
        </>
    );
}

function InfoPill({
    icon,
    label,
    value,
}: {
    icon: React.ReactNode;
    label: string;
    value: string;
}) {
    return (
        <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
            <div className="flex items-center gap-2 text-xs text-white/55">
                <span className="grid h-8 w-8 place-items-center rounded-xl border border-white/10 bg-white/5 text-white/80">
                    {icon}
                </span>
                <span>{label}</span>
            </div>
            <div className="mt-2 text-base font-extrabold text-white/90">{value}</div>
        </div>
    );
}
