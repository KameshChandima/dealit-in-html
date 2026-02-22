"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
    ChevronLeft,
    ChevronRight,
    Trophy,
    PartyPopper,
    ShieldCheck,
    Crown,
    Flame,
    Star,
    Users,
    Clock,
    Verified,
} from "lucide-react";

export type WinningMoment = {
    id: string;
    user: string;
    item: string;
    amount: string;
    when: string;
    badge?: string;
    image?: string;
};

const DEFAULT_MOMENTS: WinningMoment[] = [
    {
        id: "w1",
        user: "UserX",
        item: "TAG Heuer Carrera",
        amount: "LKR 2.9M",
        when: "2m ago",
        badge: "Hot",
        image: "https://cdn.shopify.com/s/files/1/0125/7792/files/TAGHeuerCarreraChronographTourbillonExtremeSportTH-CarbonspringLimitedEditionWatchCBU5091.FT63054_large.png?v=1756978044",
    },
    {
        id: "w2",
        user: "BidMaster",
        item: "Panerai Submersible",
        amount: "LKR 3.3M",
        when: "7m ago",
        badge: "Limited",
        image: "https://cdn.shopify.com/s/files/1/0125/7792/files/PaneraiWatchSubmersibleSBrabusLimitedEditionPAM014032_large.png?v=1730894126",
    },
    {
        id: "w3",
        user: "CollectorLK",
        item: "3144.1HV Microshot",
        amount: "LKR 2.0M",
        when: "18m ago",
        badge: "Featured",
        image: "https://cdn.shopify.com/s/files/1/0125/7792/files/3144.1HV-Microshot_large.png?v=1695303221",
    },
    {
        id: "w4",
        user: "AucPro",
        item: "Ball Roadmaster",
        amount: "LKR 1.2M",
        when: "41m ago",
        badge: "New",
        image: "https://www.jurawatches.co.uk/cdn/shop/products/IWCWatchAquatimerEditionExpeditionCharlesDarwinIW3795031.png?height=900&v=1606747527",
    },
];

function hashToUnit(str: string) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
        h ^= str.charCodeAt(i);
        h = Math.imul(h, 16777619);
    }
    return (h >>> 0) / 4294967295;
}

function ConfettiBurst({ seedKey }: { seedKey: string }) {
    const pieces = useMemo(() => {
        return Array.from({ length: 24 }).map((_, i) => {
            const u1 = hashToUnit(`${seedKey}-${i}-a`);
            const u2 = hashToUnit(`${seedKey}-${i}-b`);
            const u3 = hashToUnit(`${seedKey}-${i}-c`);

            return {
                leftPct: 5 + u1 * 90,
                size: 4 + Math.round(u2 * 8),
                delay: Math.round(u3 * 300),
                dur: 1000 + Math.round(u2 * 800),
                rot: Math.round(u1 * 360),
                hue: Math.round(140 + u2 * 120),
            };
        });
    }, [seedKey]);

    return (
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
            {pieces.map((p, idx) => (
                <span
                    key={idx}
                    className="wm-confetti"
                    style={{
                        left: `${p.leftPct}%`,
                        width: `${p.size}px`,
                        height: `${Math.max(8, p.size + 4)}px`,
                        animationDelay: `${p.delay}ms`,
                        animationDuration: `${p.dur}ms`,
                        transform: `rotate(${p.rot}deg)`,
                        background: `linear-gradient(180deg, hsla(${p.hue}, 90%, 65%, 1), hsla(${p.hue + 40}, 90%, 55%, 1))`,
                    } as React.CSSProperties}
                />
            ))}
        </div>
    );
}

function WinnerAvatar({ label, active }: { label: string; active?: boolean }) {
    return (
        <div
            className={`grid h-10 w-10 place-items-center rounded-xl border-2 text-xs font-black transition-all ${active
                    ? "border-emerald-500/50 bg-gradient-to-br from-emerald-500/20 to-cyan-500/20 text-emerald-500 scale-110 dark:text-emerald-400"
                    : "border-slate-200 bg-slate-50 text-slate-500 dark:border-white/10 dark:bg-white/5 dark:text-white/50"
                }`}
            title={label}
        >
            {label.slice(0, 2).toUpperCase()}
        </div>
    );
}

export default function WinningMomentsCarousel({
    items = DEFAULT_MOMENTS,
    title = "Winning Moments",
    subtitle = "Recent wins build trust — and push bidding momentum.",
}: {
    items?: WinningMoment[];
    title?: string;
    subtitle?: string;
}) {
    const [active, setActive] = useState(0);
    const [hovering, setHovering] = useState(false);
    const [burstKey, setBurstKey] = useState(items[0]?.id ?? "burst");
    const intervalRef = useRef<number | null>(null);

    const total = items.length;
    const current = items[active];

    const prev = useCallback(() => {
        setActive((p) => (p - 1 + total) % total);
    }, [total]);

    const next = useCallback(() => {
        setActive((p) => (p + 1) % total);
    }, [total]);

    useEffect(() => {
        if (hovering || total <= 1) return;
        intervalRef.current = window.setInterval(() => next(), 5500);
        return () => {
            if (intervalRef.current) window.clearInterval(intervalRef.current);
        };
    }, [hovering, total, next]);

    useEffect(() => {
        if (!current?.id) return;
        // Update burst key asynchronously to avoid synchronous setState in the
        // effect body and to keep it pure (no Date.now).
        const id = setTimeout(() => {
            setBurstKey(current.id);
        }, 0);
        return () => clearTimeout(id);
    }, [current?.id]);

    useEffect(() => {
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === "ArrowLeft") prev();
            if (e.key === "ArrowRight") next();
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [prev, next, total]);

    if (!current) return null;

    const progressPct = total <= 1 ? 100 : Math.round(((active + 1) / total) * 100);

    return (
        <section
            className="relative overflow-hidden rounded-3xl border border-slate-200 bg-gradient-to-b from-white to-slate-50 text-slate-900 dark:border-white/10 dark:from-[#0a0f1a] dark:to-[#060912] dark:text-white transition-colors duration-300"
            onMouseEnter={() => setHovering(true)}
            onMouseLeave={() => setHovering(false)}
        >
            {/* Background effects */}
            <div className="pointer-events-none absolute inset-0 overflow-hidden">
                <div className="absolute -left-40 -top-40 h-[600px] w-[600px] rounded-full bg-emerald-500/[0.06] blur-[180px] dark:bg-emerald-500/[0.08]" />
                <div className="absolute -right-40 top-0 h-[600px] w-[600px] rounded-full bg-violet-500/[0.06] blur-[180px] dark:bg-violet-500/[0.08]" />
                <div className="absolute -bottom-40 left-1/3 h-[500px] w-[500px] rounded-full bg-amber-500/[0.04] blur-[150px] dark:bg-amber-500/[0.05]" />
                <div className="absolute inset-0 bg-[linear-gradient(rgba(15,23,42,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(15,23,42,0.03)_1px,transparent_1px)] bg-[size:32px_32px] dark:bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)]" />
            </div>

            <div className="relative p-5 sm:p-6 lg:p-8">
                {/* Header */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                        <div className="inline-flex items-center gap-2.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-4 py-2">
                            <Trophy className="h-4 w-4 text-amber-500 dark:text-amber-400" />
                            <span className="text-xs font-bold uppercase tracking-wider text-amber-500 dark:text-amber-400">
                                Live Wins
                            </span>
                        </div>

                        <h3 className="mt-4 text-2xl font-black tracking-tight text-slate-900 sm:text-3xl dark:text-white">
                            {title}
                        </h3>
                        <p className="mt-2 max-w-xl text-base text-slate-600 dark:text-white/50">{subtitle}</p>
                    </div>

                    {/* Navigation */}
                    <div className="flex items-center gap-3">
                        <button
                            type="button"
                            onClick={prev}
                            className="grid h-12 w-12 place-items-center rounded-xl border-2 border-slate-200 bg-white text-slate-600 transition-all hover:bg-slate-50 hover:text-slate-900 active:scale-95 dark:border-white/10 dark:bg-white/5 dark:text-white/70 dark:hover:bg-white/10 dark:hover:text-white"
                            aria-label="Previous"
                        >
                            <ChevronLeft className="h-5 w-5" />
                        </button>
                        <button
                            type="button"
                            onClick={next}
                            className="grid h-12 w-12 place-items-center rounded-xl border-2 border-slate-200 bg-white text-slate-600 transition-all hover:bg-slate-50 hover:text-slate-900 active:scale-95 dark:border-white/10 dark:bg-white/5 dark:text-white/70 dark:hover:bg-white/10 dark:hover:text-white"
                            aria-label="Next"
                        >
                            <ChevronRight className="h-5 w-5" />
                        </button>
                    </div>
                </div>

                {/* Main Content */}
                <div className="mt-6 grid gap-5 md:grid-cols-[1.15fr_0.85fr] lg:grid-cols-[1.3fr_0.7fr]">
                    {/* Hero Win Card */}
                    <div className="relative overflow-hidden rounded-2xl border-2 border-slate-200 bg-white shadow-lg dark:border-white/10 dark:bg-[#0c1220] transition-colors">
                        {/* Celebration gradient top */}
                        <div className="h-1.5 w-full bg-gradient-to-r from-amber-500 via-emerald-500 to-cyan-500" />

                        {/* Confetti */}
                        <ConfettiBurst seedKey={burstKey} />

                        {/* Glow effects */}
                        <div className="pointer-events-none absolute inset-0">
                            <div className="absolute left-[10%] top-[10%] h-40 w-40 rounded-full bg-emerald-500/15 blur-3xl dark:bg-emerald-500/20" />
                            <div className="absolute right-[10%] top-[20%] h-40 w-40 rounded-full bg-amber-500/10 blur-3xl dark:bg-amber-500/15" />
                            <div className="absolute bottom-[10%] left-[30%] h-40 w-40 rounded-full bg-cyan-500/10 blur-3xl dark:bg-cyan-500/15" />
                        </div>

                        <div className="relative p-5 sm:p-6">
                            <div key={current.id} className="animate-[winSlide_350ms_ease-out]">
                                {/* Badges row */}
                                <div className="flex flex-wrap items-center gap-2">
                                    <span className="inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1.5 text-xs font-bold text-amber-500 dark:text-amber-400">
                                        <Crown className="h-3.5 w-3.5" />
                                        Winner
                                    </span>
                                    <span className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-xs font-bold text-emerald-500 dark:text-emerald-400">
                                        <ShieldCheck className="h-3.5 w-3.5" />
                                        Verified
                                    </span>
                                    {current.badge && (
                                        <span
                                            className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-bold ${
                                                current.badge.toLowerCase() === "hot"
                                                    ? "border border-amber-400/40 bg-gradient-to-r from-amber-400/25 to-yellow-400/25 text-amber-600 dark:text-amber-400"
                                                    : "border border-violet-500/30 bg-violet-500/10 text-violet-500 dark:text-violet-400"
                                            }`}
                                        >
                                            <Flame className="h-3.5 w-3.5" />
                                            {current.badge}
                                        </span>
                                    )}
                                    <span className="ml-auto flex items-center gap-1.5 text-xs text-slate-500 dark:text-white/40">
                                        <Clock className="h-3.5 w-3.5" />
                                        {current.when}
                                    </span>
                                </div>

                                {/* Content Grid */}
                                <div className="mt-5 grid gap-5 sm:grid-cols-[1fr_0.9fr] sm:items-center">
                                    {/* Left: Info */}
                                    <div>
                                        <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-white/60">
                                            <span className="font-bold text-slate-900 dark:text-white">{current.user}</span>
                                            <Verified className="h-4 w-4 text-emerald-500 dark:text-emerald-400" />
                                            <span>won</span>
                                        </div>

                                        <h4 className="mt-2 text-2xl font-black tracking-tight text-slate-900 sm:text-3xl dark:text-white">
                                            {current.item}
                                        </h4>

                                        <div className="mt-4">
                                            <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-white/40">
                                                Winning Bid
                                            </div>
                                            <div className="mt-1 text-4xl font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-emerald-500 to-cyan-500 sm:text-5xl dark:from-emerald-400 dark:to-cyan-400">
                                                {current.amount}
                                            </div>
                                        </div>

                                        {/* Bidder avatars */}
                                        <div className="mt-5 flex items-center gap-2">
                                            <WinnerAvatar label="UserX" active={current.user === "UserX"} />
                                            <WinnerAvatar label="BidMaster" active={current.user === "BidMaster"} />
                                            <WinnerAvatar label="CollectorLK" active={current.user === "CollectorLK"} />
                                            <WinnerAvatar label="AucPro" active={current.user === "AucPro"} />
                                            <div className="ml-2 flex items-center gap-1.5 text-xs text-slate-500 dark:text-white/40">
                                                <Users className="h-3.5 w-3.5" />
                                                +{12 + active} watching
                                            </div>
                                        </div>
                                    </div>

                                    {/* Right: Image */}
                                    <div className="relative rounded-2xl border border-slate-200 bg-gradient-to-br from-white via-slate-50 to-white p-4 dark:border-white/10 dark:from-[#0b1220] dark:via-[#0a0f1b] dark:to-[#0a0d16]">
                                        <div className="pointer-events-none absolute inset-0 rounded-2xl">
                                            <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-emerald-500/20 blur-3xl" />
                                            <div className="absolute -left-10 -bottom-10 h-32 w-32 rounded-full bg-amber-500/15 blur-3xl" />
                                        </div>

                                        <div className="relative aspect-square w-full">
                                            {current.image && (
                                                <Image
                                                    src={current.image}
                                                    alt={current.item}
                                                    fill
                                                    className="object-contain drop-shadow-[0_25px_60px_rgba(0,0,0,0.5)]"
                                                />
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {/* Progress bar */}
                                <div className="mt-6 space-y-3">
                                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
                                        <div
                                            className="h-full rounded-full bg-gradient-to-r from-emerald-500 via-cyan-500 to-violet-500 transition-all duration-500"
                                            style={{ width: `${progressPct}%` }}
                                        />
                                    </div>

                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            {items.map((_, i) => (
                                                <button
                                                    key={i}
                                                    onClick={() => setActive(i)}
                                                    className={`h-2.5 rounded-full transition-all duration-300 ${i === active
                                                            ? "w-8 bg-gradient-to-r from-emerald-500 to-cyan-500"
                                                            : "w-2.5 bg-slate-300 hover:bg-slate-400 dark:bg-white/20 dark:hover:bg-white/40"
                                                        }`}
                                                    aria-label={`Go to ${i + 1}`}
                                                />
                                            ))}
                                        </div>
                                        <span className="text-xs text-slate-500 dark:text-white/40">
                                            {active + 1} / {total} 
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Side: Recent Winners List */}
                    <div className="rounded-2xl border-2 border-slate-200 bg-white p-4 sm:p-5 shadow-sm dark:border-white/10 dark:bg-[#0c1220] transition-colors">
                        <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center gap-2">
                                <Star className="h-4 w-4 text-amber-500 dark:text-amber-400" />
                                <span className="text-sm font-bold text-slate-900 dark:text-white">Recent Winners</span>
                            </div>
                            <span className="flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[10px] font-bold text-emerald-500 dark:text-emerald-400">
                                <span className="relative flex h-1.5 w-1.5">
                                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                                    <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
                                </span>
                                Live
                            </span>
                        </div>

                        <div className="space-y-2">
                            {items.map((m, idx) => {
                                const isActive = idx === active;
                                return (
                                    <button
                                        key={m.id}
                                        type="button"
                                        onClick={() => setActive(idx)}
                                        className={`group flex w-full items-center gap-3 rounded-xl p-3 text-left transition-all duration-200 ${isActive
                                                ? "bg-emerald-500/15 border-2 border-emerald-500/40 shadow-[0_0_20px_rgba(16,185,129,0.1)]"
                                                : "bg-slate-50 border-2 border-transparent hover:bg-slate-100 hover:border-slate-200 dark:bg-white/[0.02] dark:hover:bg-white/5 dark:hover:border-white/10"
                                            }`}
                                    >
                                        <div className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl border-2 transition-colors ${isActive ? "border-amber-500/40 bg-amber-500/10" : "border-slate-200 bg-slate-100 dark:border-white/10 dark:bg-white/5"
                                            }`}>
                                            <Trophy className={`h-5 w-5 ${isActive ? "text-amber-500 dark:text-amber-400" : "text-slate-400 dark:text-white/50"}`} />
                                        </div>

                                        <div className="min-w-0 flex-1">
                                            <div className="flex items-center gap-2">
                                                <span className={`truncate text-sm font-bold ${isActive ? "text-slate-900 dark:text-white" : "text-slate-700 dark:text-white/80"}`}>
                                                    {m.user}
                                                </span>
                                                {m.badge && (
                                                    <span
                                                        className={`shrink-0 rounded px-1.5 py-0.5 text-[9px] font-bold ${
                                                            m.badge.toLowerCase() === "hot"
                                                                ? "bg-gradient-to-r from-amber-400/25 to-yellow-400/25 border border-amber-400/40 text-amber-600 dark:text-amber-400"
                                                                : isActive
                                                                    ? "bg-emerald-500/20 text-emerald-500 dark:text-emerald-400"
                                                                    : "bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-white/50"
                                                        }`}
                                                    >
                                                        {m.badge}
                                                    </span>
                                                )}
                                            </div>
                                            <div className="truncate text-xs text-slate-500 dark:text-white/40">{m.item}</div>
                                        </div>

                                        <div className="text-right shrink-0">
                                            <div className={`text-sm font-bold ${isActive ? "text-emerald-500 dark:text-emerald-400" : "text-slate-600 dark:text-white/60"}`}>
                                                {m.amount}
                                            </div>
                                            <div className="text-[10px] text-slate-400 dark:text-white/30">{m.when}</div>
                                        </div>
                                    </button>
                                );
                            })}
                        </div>

                        <div className="mt-4 flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 py-3 text-xs text-slate-500 dark:border-white/10 dark:bg-white/[0.02] dark:text-white/40">
                            <PartyPopper className="h-4 w-4 text-amber-500 dark:text-amber-400" />
                            Winners update in real-time
                        </div>
                    </div>
                </div>
            </div>

            <style jsx global>{`
                @keyframes winSlide {
                    from {
                        opacity: 0;
                        transform: translateY(15px) scale(0.98);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0) scale(1);
                    }
                }

                .wm-confetti {
                    position: absolute;
                    top: -20px;
                    border-radius: 999px;
                    opacity: 0;
                    animation-name: confettiFall;
                    animation-timing-function: cubic-bezier(0.16, 1, 0.3, 1);
                    animation-fill-mode: forwards;
                    filter: drop-shadow(0 8px 16px rgba(0, 0, 0, 0.4));
                }

                @keyframes confettiFall {
                    0% {
                        opacity: 0;
                        transform: translateY(-15px) rotate(0deg);
                    }
                    15% {
                        opacity: 1;
                    }
                    100% {
                        opacity: 0;
                        transform: translateY(280px) rotate(200deg);
                    }
                }

                @media (prefers-reduced-motion: reduce) {
                    .wm-confetti {
                        display: none;
                    }
                }
            `}</style>
        </section>
    );
}
