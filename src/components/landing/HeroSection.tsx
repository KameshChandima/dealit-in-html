"use client";

import Image from "next/image";
import Link from "next/link";
import React, { useEffect, useMemo, useRef, useState, useCallback } from "react";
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
    Minus,
    Plus,
    Sparkles,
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
// Animated Countdown
// ============================================================
function LiveCountdown({ endAt }: { endAt?: string | number | Date }) {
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

    const danger = left <= 2 * 60 * 1000;
    const warn = left <= 10 * 60 * 1000;

    const dotColor = ended ? "bg-white/30" : danger ? "bg-rose-400" : warn ? "bg-amber-400" : "bg-emerald-400";
    const textColor = ended ? "text-white/40" : danger ? "text-rose-400" : warn ? "text-amber-400" : "text-emerald-400";

    return (
        <div className="flex items-center gap-3">
            <span className="relative flex h-3 w-3">
                <span className={`absolute inline-flex h-full w-full animate-ping rounded-full ${dotColor} opacity-75`} />
                <span className={`relative inline-flex h-3 w-3 rounded-full ${dotColor}`} />
            </span>
            <div className={`flex items-baseline gap-1 font-mono ${textColor}`}>
                {ended ? (
                    <span className="text-lg font-bold">Ended</span>
                ) : (
                    <>
                        {hh > 0 && (
                            <>
                                <span className="text-2xl font-black tabular-nums">{pad(hh)}</span>
                                <span className="text-sm opacity-60">h</span>
                            </>
                        )}
                        <span className="text-2xl font-black tabular-nums">{pad(mm)}</span>
                        <span className="text-sm opacity-60">m</span>
                        <span className="text-2xl font-black tabular-nums">{pad(ss)}</span>
                        <span className="text-sm opacity-60">s</span>
                    </>
                )}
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

function formatLkr(n: number) {
    return `LKR ${Math.max(0, Math.round(n)).toLocaleString("en-US")}`;
}

function formatLkrCompact(n: number) {
    if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(2)}M`;
    if (n >= 1_000) return `${(n / 1_000).toFixed(0)}K`;
    return n.toLocaleString("en-US");
}

// ============================================================
// Simple Quick Bid
// ============================================================
function QuickBidInput({
    bidValue,
    increment,
    onBidChange,
    onSubmit,
}: {
    bidValue: number;
    increment: number;
    onBidChange: (value: number) => void;
    onSubmit: () => void;
}) {
    const [inputValue, setInputValue] = useState(bidValue.toLocaleString("en-US"));
    const [isFocused, setIsFocused] = useState(false);

    useEffect(() => {
        if (!isFocused) {
            setInputValue(bidValue.toLocaleString("en-US"));
        }
    }, [bidValue, isFocused]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const raw = e.target.value.replace(/[^\d]/g, "");
        setInputValue(raw ? Number(raw).toLocaleString("en-US") : "");
    };

    const handleBlur = () => {
        setIsFocused(false);
        const raw = inputValue.replace(/[^\d]/g, "");
        const numValue = raw ? Number(raw) : 0;
        onBidChange(Math.max(0, numValue));
        setInputValue(Math.max(0, numValue).toLocaleString("en-US"));
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === "Enter") {
            handleBlur();
            onSubmit();
        }
    };

    return (
        <div className="flex items-center gap-2 sm:gap-3">
            <button
                type="button"
                onClick={() => onBidChange(Math.max(0, bidValue - increment))}
                className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-white/60 transition-all hover:border-emerald-500/30 hover:bg-emerald-500/10 hover:text-emerald-400 active:scale-95 sm:h-14 sm:w-14"
                aria-label="Decrease"
            >
                <Minus className="h-5 w-5" />
            </button>

            <div className={`relative flex-1 ${isFocused ? "z-10" : ""}`}>
                <div
                    className={`absolute -inset-1 rounded-2xl bg-gradient-to-r from-emerald-500 to-cyan-500 opacity-0 blur transition-opacity ${isFocused ? "opacity-30" : ""
                        }`}
                />
                <div
                    className={`relative flex h-12 items-center rounded-xl border bg-black/50 transition-all sm:h-14 ${isFocused ? "border-emerald-500/50" : "border-white/10"
                        }`}
                >
                    <span className="border-r border-white/10 px-3 text-xs font-bold text-emerald-400 sm:px-4 sm:text-sm">LKR</span>
                    <input
                        type="text"
                        inputMode="numeric"
                        className="h-full flex-1 bg-transparent px-3 text-center text-lg font-bold text-white outline-none placeholder:text-white/30 sm:text-xl"
                        value={inputValue}
                        onChange={handleInputChange}
                        onFocus={() => setIsFocused(true)}
                        onBlur={handleBlur}
                        onKeyDown={handleKeyDown}
                        placeholder="Enter amount"
                    />
                </div>
            </div>

            <button
                type="button"
                onClick={() => onBidChange(bidValue + increment)}
                className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-white/60 transition-all hover:border-emerald-500/30 hover:bg-emerald-500/10 hover:text-emerald-400 active:scale-95 sm:h-14 sm:w-14"
                aria-label="Increase"
            >
                <Plus className="h-5 w-5" />
            </button>

            <button
                type="button"
                onClick={onSubmit}
                className="group flex h-12 items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 px-5 font-bold text-white shadow-lg shadow-emerald-500/25 transition-all hover:shadow-xl hover:shadow-emerald-500/30 active:scale-95 sm:h-14 sm:px-7"
            >
                <Gavel className="h-5 w-5 transition-transform group-hover:rotate-[-12deg]" />
                <span>Bid</span>
            </button>
        </div>
    );
}

// ============================================================
// Floating Particles
// ============================================================
function FloatingParticles() {
    return (
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
            {[...Array(6)].map((_, i) => (
                <div
                    key={i}
                    className="absolute h-2 w-2 rounded-full bg-emerald-400/30"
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
                    className="absolute h-1.5 w-1.5 rounded-full bg-cyan-400/25"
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
// HeroSection - Stunning Design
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
    const [isInteracting, setIsInteracting] = useState(false);
    const [isTransitioning, setIsTransitioning] = useState(false);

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
        if (detailsOpen || isInteracting) return;
        const id = window.setInterval(() => onNext(), 6000);
        return () => window.clearInterval(id);
    }, [detailsOpen, isInteracting, onNext]);

    useEffect(() => {
        setIsTransitioning(true);
        setImageLoaded(false);
        const timer = setTimeout(() => setIsTransitioning(false), 100);
        return () => clearTimeout(timer);
    }, [current.id]);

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
    const endAt = useMemo(() => current.endAt ?? getEndTime(current.id), [current.endAt, current.id]);
    const itemWithEndAt = useMemo(() => ({ ...current, endAt }), [current, endAt]);
    const minBid = useMemo(() => currentBid + increment, [currentBid, increment]);
    const [bidValue, setBidValue] = useState<number>(minBid);

    useEffect(() => {
        setBidValue(minBid);
    }, [current.id, minBid]);

    const handleBidChange = useCallback((value: number) => setBidValue(value), []);
    const handleSubmitBid = useCallback(() => {
        setDetailsOpen(true);
        console.log("Submit bid", { lotId: current.id, bidValue });
    }, [current.id, bidValue]);

    return (
        <>
            <section
                className="relative bg-[#030508] px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-10"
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
                <div className="relative mx-auto max-w-7xl">
                    {/* Animated gradient border */}
                    <div
                        className="absolute -inset-[2px] rounded-[36px] bg-gradient-to-r from-emerald-500 via-cyan-400 to-violet-500 opacity-60 sm:rounded-[44px]"
                        style={{
                            backgroundSize: "300% 100%",
                            animation: "gradientShift 8s linear infinite",
                        }}
                    />

                    {/* Outer glow */}
                    <div className="absolute -inset-4 rounded-[50px] bg-gradient-to-r from-emerald-500/20 via-cyan-500/20 to-violet-500/20 blur-2xl" />

                    {/* Main content container */}
                    <div className="relative overflow-hidden rounded-[34px] bg-gradient-to-br from-[#0a0f18] via-[#080c14] to-[#060910] sm:rounded-[42px]">
                        {/* Animated top accent line */}
                        <div
                            className="h-1 w-full bg-gradient-to-r from-emerald-500 via-cyan-400 to-violet-500"
                            style={{
                                backgroundSize: "200% 100%",
                                animation: "gradientShift 4s linear infinite",
                            }}
                        />

                        {/* Background effects */}
                        <div className="pointer-events-none absolute inset-0">
                            <div className="absolute -left-1/4 -top-1/4 h-[600px] w-[600px] rounded-full bg-emerald-500/10 blur-[120px]" />
                            <div className="absolute -right-1/4 top-0 h-[500px] w-[500px] rounded-full bg-cyan-500/8 blur-[100px]" />
                            <div className="absolute -bottom-1/4 left-1/3 h-[400px] w-[400px] rounded-full bg-violet-500/8 blur-[100px]" />

                            {/* Grid pattern */}
                            <div
                                className="absolute inset-0 opacity-[0.015]"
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
                                        className={`mb-4 transition-all duration-700 ${isTransitioning ? "translate-y-4 opacity-0" : "translate-y-0 opacity-100"
                                            }`}
                                    >
                                        <span className="inline-flex items-center gap-2.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-xs font-bold uppercase tracking-widest text-emerald-400">
                                            <Sparkles className="h-3.5 w-3.5 animate-pulse" />
                                            {current.tag} • Live Auction
                                        </span>
                                    </div>

                                    {/* Title */}
                                    <div
                                        key={current.id}
                                        className={`transition-all duration-700 delay-100 ${isTransitioning ? "translate-y-4 opacity-0" : "translate-y-0 opacity-100"
                                            }`}
                                    >
                                        <h1 className="text-3xl font-black leading-[1.1] tracking-tight text-white sm:text-4xl lg:text-5xl xl:text-6xl">
                                            {current.title}
                                            <span className="mt-2 block bg-gradient-to-r from-emerald-400 via-cyan-400 to-violet-400 bg-clip-text text-transparent">
                                                {current.subtitle}
                                            </span>
                                        </h1>
                                    </div>

                                    {/* Description */}
                                    <p
                                        className={`mt-4 max-w-lg text-base leading-relaxed text-white/50 transition-all duration-700 delay-200 sm:text-lg ${isTransitioning ? "translate-y-4 opacity-0" : "translate-y-0 opacity-100"
                                            }`}
                                    >
                                        Premium authenticated timepiece with real-time bidding. Place your bid and secure this verified lot.
                                    </p>

                                    {/* Stats */}
                                    <div
                                        className={`mt-6 flex flex-wrap gap-4 transition-all duration-700 delay-300 sm:gap-6 ${isTransitioning ? "translate-y-4 opacity-0" : "translate-y-0 opacity-100"
                                            }`}
                                    >
                                        <div className="flex items-center gap-3 rounded-2xl border border-white/5 bg-white/[0.02] px-4 py-3">
                                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10">
                                                <TrendingUp className="h-5 w-5 text-emerald-400" />
                                            </div>
                                            <div>
                                                <p className="text-[10px] font-semibold uppercase tracking-widest text-white/40">Current Bid</p>
                                                <p className="text-lg font-bold text-white">{formatLkr(currentBid)}</p>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-3 rounded-2xl border border-white/5 bg-white/[0.02] px-4 py-3">
                                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500/10">
                                                <Users className="h-5 w-5 text-cyan-400" />
                                            </div>
                                            <div>
                                                <p className="text-[10px] font-semibold uppercase tracking-widest text-white/40">Bidders</p>
                                                <p className="text-lg font-bold text-white">{bidders}</p>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-3 rounded-2xl border border-white/5 bg-white/[0.02] px-4 py-3">
                                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-500/10">
                                                <Eye className="h-5 w-5 text-violet-400" />
                                            </div>
                                            <div>
                                                <p className="text-[10px] font-semibold uppercase tracking-widest text-white/40">Watching</p>
                                                <p className="text-lg font-bold text-white">{watchers}</p>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Trust badges */}
                                    <div className="mt-5 flex flex-wrap items-center gap-4 text-xs text-white/40">
                                        <span className="flex items-center gap-1.5">
                                            <Shield className="h-4 w-4 text-emerald-400" />
                                            Verified Seller
                                        </span>
                                        <span className="h-1 w-1 rounded-full bg-white/20" />
                                        <span className="flex items-center gap-1.5">
                                            <BadgeCheck className="h-4 w-4 text-cyan-400" />
                                            Authenticated
                                        </span>
                                        <span className="h-1 w-1 rounded-full bg-white/20" />
                                        <span className="flex items-center gap-1.5">
                                            <Zap className="h-4 w-4 text-amber-400" />
                                            Step: {formatLkrCompact(increment)}
                                        </span>
                                    </div>
                                </div>

                                {/* RIGHT: LARGE Image Card */}
                                <div className="order-1 lg:order-2">
                                    <div className="relative">
                                        {/* Image glow */}
                                        <div className="absolute -inset-4 rounded-[32px] bg-gradient-to-br from-emerald-500/20 via-cyan-500/15 to-violet-500/20 blur-2xl" />

                                        {/* Image container */}
                                        <div className="relative overflow-hidden rounded-[28px] border border-white/10 bg-gradient-to-br from-white/[0.05] to-white/[0.02]">
                                            {/* Top bar */}
                                            <div className="flex items-center justify-between border-b border-white/5 bg-black/20 px-5 py-3">
                                                <LiveCountdown endAt={endAt} />
                                                <div className="flex gap-2">
                                                    <span className="rounded-lg bg-white/10 px-3 py-1.5 text-xs font-semibold text-white/70">
                                                        {current.brand}
                                                    </span>
                                                    <span className="rounded-lg bg-white/10 px-3 py-1.5 text-xs font-semibold text-white/70">
                                                        {current.category}
                                                    </span>
                                                </div>
                                            </div>

                                            {/* Image area - LARGE */}
                                            <button
                                                type="button"
                                                onClick={() => setDetailsOpen(true)}
                                                className="group relative block aspect-square w-full cursor-pointer outline-none sm:aspect-[4/3]"
                                                aria-label="View lot details"
                                            >
                                                {/* Ambient light */}
                                                <div className="pointer-events-none absolute inset-0">
                                                    <div className="absolute left-1/4 top-1/4 h-40 w-40 rounded-full bg-emerald-500/30 blur-[80px] transition-all duration-700 group-hover:scale-125 group-hover:bg-emerald-400/40" />
                                                    <div className="absolute bottom-1/4 right-1/4 h-40 w-40 rounded-full bg-cyan-500/20 blur-[80px] transition-all duration-700 group-hover:scale-125 group-hover:bg-cyan-400/30" />
                                                </div>

                                                {/* Loading */}
                                                {!imageLoaded && (
                                                    <div className="absolute inset-0 flex items-center justify-center">
                                                        <div className="h-32 w-32 animate-pulse rounded-full bg-white/5" />
                                                    </div>
                                                )}

                                                {/* Image */}
                                                <div
                                                    key={current.id}
                                                    className={`absolute inset-0 transition-all duration-1000 ${imageLoaded ? "scale-100 opacity-100" : "scale-90 opacity-0"
                                                        }`}
                                                >
                                                    <Image
                                                        src={current.image}
                                                        alt={current.title}
                                                        fill
                                                        priority
                                                        className="object-contain p-6 drop-shadow-[0_20px_60px_rgba(0,0,0,0.5)] transition-transform duration-700 group-hover:scale-110 sm:p-8"
                                                        onLoad={() => setImageLoaded(true)}
                                                        sizes="(max-width: 1024px) 100vw, 55vw"
                                                    />
                                                </div>

                                                {/* Hover overlay */}
                                                <div className="absolute inset-0 flex items-center justify-center bg-black/0 opacity-0 transition-all duration-300 group-hover:bg-black/30 group-hover:opacity-100">
                                                    <span className="flex items-center gap-2 rounded-2xl border border-white/30 bg-white/10 px-6 py-4 text-sm font-semibold text-white backdrop-blur-lg">
                                                        <Eye className="h-5 w-5" />
                                                        View Details
                                                    </span>
                                                </div>
                                            </button>

                                            {/* Bottom bar */}
                                            <div className="flex items-center justify-between border-t border-white/5 bg-black/20 px-5 py-4">
                                                <div>
                                                    <p className="text-[10px] font-semibold uppercase tracking-widest text-white/40">Lot {current.id}</p>
                                                    <p className="mt-0.5 text-2xl font-black text-white">{formatLkr(currentBid)}</p>
                                                </div>
                                                <span className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-sm font-bold text-emerald-400">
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
                                <div className="w-full max-w-xl">
                                    <QuickBidInput
                                        bidValue={bidValue}
                                        increment={increment}
                                        onBidChange={handleBidChange}
                                        onSubmit={handleSubmitBid}
                                    />
                                </div>
                            </div>

                            {/* ========== ROW 3: CTA Buttons ========== */}
                            <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
                                <button
                                    type="button"
                                    onClick={() => setDetailsOpen(true)}
                                    className="group relative inline-flex items-center gap-2.5 overflow-hidden rounded-2xl bg-gradient-to-r from-emerald-500 to-cyan-500 px-8 py-4 font-bold text-white shadow-xl shadow-emerald-500/20 transition-all hover:shadow-2xl hover:shadow-emerald-500/30 active:scale-[0.98]"
                                >
                                    <Gavel className="h-5 w-5" />
                                    <span>View Full Details</span>
                                    <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
                                    <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
                                </button>

                                <Link
                                    href="/auctions"
                                    className="group inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-6 py-4 font-semibold text-white/70 transition-all hover:border-white/20 hover:bg-white/10 hover:text-white"
                                >
                                    <Play className="h-5 w-5" />
                                    Explore Auctions
                                    <ChevronRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
                                </Link>
                            </div>

                            {/* ========== ROW 4: Navigation ========== */}
                            <div className="mt-6 flex items-center justify-center gap-4">
                                <button
                                    onClick={onPrev}
                                    className="grid h-12 w-12 place-items-center rounded-xl border border-white/10 bg-white/5 text-white/60 transition-all hover:border-white/20 hover:bg-white/10 hover:text-white active:scale-95"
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
                                    className="grid h-12 w-12 place-items-center rounded-xl border border-white/10 bg-white/5 text-white/60 transition-all hover:border-white/20 hover:bg-white/10 hover:text-white active:scale-95"
                                    aria-label="Next"
                                >
                                    <ChevronRight className="h-5 w-5" />
                                </button>
                            </div>

                            {/* ========== ROW 5: Trust Indicators ========== */}
                            <div className="mt-6 flex flex-wrap items-center justify-center gap-6 text-sm text-white/40">
                                <span className="flex items-center gap-2">
                                    <Shield className="h-5 w-5 text-emerald-400/70" />
                                    Secure Bidding
                                </span>
                                <span className="h-1 w-1 rounded-full bg-white/20" />
                                <span className="flex items-center gap-2">
                                    <BadgeCheck className="h-5 w-5 text-cyan-400/70" />
                                    Verified Sellers
                                </span>
                                <span className="h-1 w-1 rounded-full bg-white/20" />
                                <span className="flex items-center gap-2">
                                    <Clock className="h-5 w-5 text-violet-400/70" />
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
        </>
    );
}
