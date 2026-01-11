"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import {
    ChevronLeft,
    ChevronRight,
    Quote,
    Star,
    Verified,
    MessageSquareQuote,
    Sparkles,
    Heart,
    Users,
    Award,
} from "lucide-react";

export type Testimonial = {
    id: string;
    name: string;
    role: string;
    rating: number;
    text: string;
    avatar?: string;
    highlight?: string;
    verified?: boolean;
    likes?: number;
};

const DEFAULT_TESTIMONIALS: Testimonial[] = [
    {
        id: "t1",
        name: "Kavindu Perera",
        role: "Collector • Colombo",
        rating: 5,
        highlight: "Top Bidder",
        verified: true,
        likes: 128,
        text: "The UI feels premium and fast. The lot preview + details modal is exactly what a bidding platform needs. Super smooth experience on both desktop and mobile!",
        avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=160&q=80",
    },
    {
        id: "t2",
        name: "Nethmi Silva",
        role: "Luxury Buyer • Kandy",
        rating: 5,
        highlight: "Fast Bidder",
        verified: true,
        likes: 94,
        text: "I love how clean everything looks. Filtering lots by brand/category makes it feel like a real product. The live countdown creates real excitement!",
        avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=160&q=80",
    },
    {
        id: "t3",
        name: "Sahan Jayasinghe",
        role: "Auction Enthusiast • Galle",
        rating: 5,
        highlight: "Trusted",
        verified: true,
        likes: 76,
        text: "The visual style is modern and confident. The glow + glass effect gives a premium marketplace vibe — perfect for luxury auctions.",
        avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=160&q=80",
    },
    {
        id: "t4",
        name: "Ayesha Fernando",
        role: "Watch Collector • Negombo",
        rating: 5,
        highlight: "VIP Member",
        verified: true,
        likes: 152,
        text: "Best auction platform I've used. The bid analytics feature helps me make informed decisions. Won 3 amazing pieces already!",
        avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=160&q=80",
    },
];

function clampRating(n: number) {
    return Math.max(1, Math.min(5, n));
}

function initials(name: string) {
    const parts = name.trim().split(" ").filter(Boolean);
    const a = parts[0]?.[0] ?? "U";
    const b = parts[1]?.[0] ?? "";
    return (a + b).toUpperCase();
}

export default function Testimonials({
    items = DEFAULT_TESTIMONIALS,
    title = "Loved by Collectors",
    subtitle = "Real feedback from bidders who trust our platform for premium auctions.",
}: {
    items?: Testimonial[];
    title?: string;
    subtitle?: string;
}) {
    const [active, setActive] = useState(0);
    const [hovering, setHovering] = useState(false);
    const [direction, setDirection] = useState<"left" | "right">("right");

    const touchStartX = useRef<number | null>(null);
    const touchDeltaX = useRef<number>(0);

    const total = items.length;
    const current = useMemo(() => items[active], [items, active]);

    const prev = () => {
        setDirection("left");
        setActive((p) => (p - 1 + total) % total);
    };

    const next = () => {
        setDirection("right");
        setActive((p) => (p + 1) % total);
    };

    useEffect(() => {
        if (hovering || total <= 1) return;
        const id = window.setInterval(() => next(), 6000);
        return () => window.clearInterval(id);
    }, [hovering, total]);

    useEffect(() => {
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === "ArrowLeft") prev();
            if (e.key === "ArrowRight") next();
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [total]);

    const onTouchStart = (e: React.TouchEvent) => {
        touchStartX.current = e.touches[0]?.clientX ?? null;
        touchDeltaX.current = 0;
        setHovering(true);
    };

    const onTouchMove = (e: React.TouchEvent) => {
        if (touchStartX.current == null) return;
        const x = e.touches[0]?.clientX ?? 0;
        touchDeltaX.current = x - touchStartX.current;
    };

    const onTouchEnd = () => {
        const dx = touchDeltaX.current;
        touchStartX.current = null;
        touchDeltaX.current = 0;
        setHovering(false);

        if (Math.abs(dx) < 50) return;
        if (dx > 0) prev();
        else next();
    };

    // Stats
    const stats = useMemo(() => ({
        totalReviews: items.length * 127,
        avgRating: (items.reduce((a, t) => a + t.rating, 0) / items.length).toFixed(1),
        satisfaction: 98,
    }), [items]);

    return (
        <section
            className="w-full"
            onMouseEnter={() => setHovering(true)}
            onMouseLeave={() => setHovering(false)}
            onTouchStart={onTouchStart}
            onTouchMove={onTouchMove}
            onTouchEnd={onTouchEnd}
        >
            <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-b from-[#0a0f1a] to-[#060912]">
                {/* Background effects */}
                <div className="pointer-events-none absolute inset-0 overflow-hidden">
                    <div className="absolute -left-40 -top-40 h-[500px] w-[500px] rounded-full bg-emerald-500/[0.07] blur-[150px]" />
                    <div className="absolute -right-40 top-0 h-[500px] w-[500px] rounded-full bg-violet-500/[0.07] blur-[150px]" />
                    <div className="absolute -bottom-40 left-1/3 h-[500px] w-[500px] rounded-full bg-cyan-500/[0.05] blur-[150px]" />
                    <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:32px_32px]" />
                </div>

                <div className="relative p-4 sm:p-6 lg:p-8">
                    {/* Header */}
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                        <div className="min-w-0">
                            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 sm:px-4 sm:py-2">
                                <MessageSquareQuote className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-emerald-400" />
                                <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-emerald-400">
                                    Community Reviews
                                </span>
                            </div>

                            <h3 className="mt-3 sm:mt-4 text-xl sm:text-2xl lg:text-3xl font-black tracking-tight text-white">
                                {title}
                            </h3>
                            <p className="mt-1 sm:mt-2 max-w-xl text-sm sm:text-base text-white/50">
                                {subtitle}
                            </p>
                        </div>

                        {/* Stats badges - Hidden on mobile, shown on tablet+ */}
                        <div className="hidden sm:flex items-center gap-3">
                            <div className="text-center px-4 py-2 rounded-xl bg-white/5 border border-white/10">
                                <div className="flex items-center justify-center gap-1 text-xs text-white/50">
                                    <Users className="h-3.5 w-3.5" />
                                    Reviews
                                </div>
                                <div className="text-lg font-bold text-white">{stats.totalReviews}+</div>
                            </div>
                            <div className="text-center px-4 py-2 rounded-xl bg-amber-500/10 border border-amber-500/30">
                                <div className="flex items-center justify-center gap-1 text-xs text-amber-400/70">
                                    <Star className="h-3.5 w-3.5 fill-current" />
                                    Rating
                                </div>
                                <div className="text-lg font-bold text-amber-400">{stats.avgRating}</div>
                            </div>
                        </div>
                    </div>

                    {/* Mobile Stats Row */}
                    <div className="mt-4 flex items-center gap-3 sm:hidden overflow-x-auto pb-2">
                        <div className="shrink-0 flex items-center gap-2 px-3 py-2 rounded-xl bg-white/5 border border-white/10">
                            <Users className="h-4 w-4 text-white/50" />
                            <span className="text-sm font-bold text-white">{stats.totalReviews}+</span>
                            <span className="text-xs text-white/40">reviews</span>
                        </div>
                        <div className="shrink-0 flex items-center gap-2 px-3 py-2 rounded-xl bg-amber-500/10 border border-amber-500/30">
                            <Star className="h-4 w-4 text-amber-400 fill-current" />
                            <span className="text-sm font-bold text-amber-400">{stats.avgRating}</span>
                            <span className="text-xs text-amber-400/60">avg</span>
                        </div>
                        <div className="shrink-0 flex items-center gap-2 px-3 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/30">
                            <Award className="h-4 w-4 text-emerald-400" />
                            <span className="text-sm font-bold text-emerald-400">{stats.satisfaction}%</span>
                            <span className="text-xs text-emerald-400/60">happy</span>
                        </div>
                    </div>

                    {/* Main Content */}
                    <div className="mt-5 sm:mt-6 lg:mt-8 grid gap-4 sm:gap-5 lg:grid-cols-[1.3fr_0.7fr] lg:gap-6">
                        {/* Main Quote Card */}
                        <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl border-2 border-white/10 bg-[#0c1220]">
                            {/* Quote background icon */}
                            <div className="pointer-events-none absolute -right-6 -top-6 sm:-right-8 sm:-top-8 opacity-[0.07]">
                                <Quote className="h-24 w-24 sm:h-32 sm:w-32 text-white" />
                            </div>

                            {/* Gradient accent */}
                            <div className="absolute left-0 top-0 h-1 w-full bg-gradient-to-r from-emerald-500 via-cyan-500 to-violet-500" />

                            <div className="relative p-4 sm:p-6 lg:p-8">
                                <div
                                    key={current.id}
                                    className={`animate-[${direction === "right" ? "slideInRight" : "slideInLeft"}_300ms_ease-out]`}
                                >
                                    {/* Top row: Rating + Highlight */}
                                    <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                                        {/* Stars */}
                                        <div className="flex items-center gap-0.5 sm:gap-1">
                                            {Array.from({ length: 5 }).map((_, i) => (
                                                <Star
                                                    key={i}
                                                    className={`h-4 w-4 sm:h-5 sm:w-5 ${i < clampRating(current.rating)
                                                            ? "fill-amber-400 text-amber-400"
                                                            : "fill-white/10 text-white/10"
                                                        }`}
                                                />
                                            ))}
                                        </div>

                                        <span className="text-xs sm:text-sm font-semibold text-white/50">
                                            {clampRating(current.rating)}.0
                                        </span>

                                        {current.highlight && (
                                            <span className="ml-auto inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-emerald-500/20 to-cyan-500/20 border border-emerald-500/30 px-2.5 py-1 sm:px-3 sm:py-1.5 text-[10px] sm:text-xs font-bold text-emerald-400">
                                                <Sparkles className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                                                {current.highlight}
                                            </span>
                                        )}
                                    </div>

                                    {/* Quote text */}
                                    <p className="mt-4 sm:mt-6 text-base sm:text-lg lg:text-xl leading-relaxed text-white/85 font-medium">
                                        "{current.text}"
                                    </p>

                                    {/* Author info */}
                                    <div className="mt-5 sm:mt-8 flex items-center gap-3 sm:gap-4">
                                        <div className="relative">
                                            <div className="grid h-12 w-12 sm:h-14 sm:w-14 place-items-center overflow-hidden rounded-xl sm:rounded-2xl border-2 border-white/10 bg-gradient-to-br from-white/10 to-white/5">
                                                {current.avatar ? (
                                                    <Image
                                                        src={current.avatar}
                                                        alt={current.name}
                                                        fill
                                                        className="object-cover"
                                                    />
                                                ) : (
                                                    <span className="text-sm sm:text-base font-black text-white/70">
                                                        {initials(current.name)}
                                                    </span>
                                                )}
                                            </div>
                                            {current.verified && (
                                                <div className="absolute -bottom-1 -right-1 grid h-5 w-5 sm:h-6 sm:w-6 place-items-center rounded-full bg-emerald-500 border-2 border-[#0c1220]">
                                                    <Verified className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-white" />
                                                </div>
                                            )}
                                        </div>

                                        <div className="min-w-0 flex-1">
                                            <div className="flex items-center gap-2">
                                                <span className="truncate text-sm sm:text-base font-bold text-white">
                                                    {current.name}
                                                </span>
                                            </div>
                                            <div className="truncate text-xs sm:text-sm text-white/50">
                                                {current.role}
                                            </div>
                                        </div>

                                        {current.likes && (
                                            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-500/10 border border-rose-500/20">
                                                <Heart className="h-4 w-4 text-rose-400 fill-rose-400" />
                                                <span className="text-sm font-bold text-rose-400">
                                                    {current.likes}
                                                </span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Navigation - Mobile only bottom bar */}
                            <div className="flex items-center justify-between border-t border-white/10 px-4 py-3 sm:hidden">
                                <button
                                    type="button"
                                    onClick={prev}
                                    className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-white/5 text-white/80 active:scale-95 transition-transform"
                                    aria-label="Previous"
                                >
                                    <ChevronLeft className="h-5 w-5" />
                                </button>

                                {/* Dots */}
                                <div className="flex items-center gap-1.5">
                                    {items.map((_, i) => (
                                        <button
                                            key={i}
                                            onClick={() => setActive(i)}
                                            className={`h-2 rounded-full transition-all duration-300 ${i === active
                                                    ? "w-6 bg-emerald-400"
                                                    : "w-2 bg-white/20"
                                                }`}
                                            aria-label={`Go to ${i + 1}`}
                                        />
                                    ))}
                                </div>

                                <button
                                    type="button"
                                    onClick={next}
                                    className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-white/5 text-white/80 active:scale-95 transition-transform"
                                    aria-label="Next"
                                >
                                    <ChevronRight className="h-5 w-5" />
                                </button>
                            </div>
                        </div>

                        {/* Side Panel - Reviews list */}
                        <div className="rounded-2xl sm:rounded-3xl border-2 border-white/10 bg-[#0c1220] p-3 sm:p-4">
                            {/* Header */}
                            <div className="flex items-center justify-between mb-3 sm:mb-4">
                                <div className="flex items-center gap-2">
                                    <div className="grid h-8 w-8 place-items-center rounded-lg bg-violet-500/20">
                                        <Award className="h-4 w-4 text-violet-400" />
                                    </div>
                                    <span className="text-sm font-bold text-white">Top Reviews</span>
                                </div>

                                {/* Desktop Navigation */}
                                <div className="hidden sm:flex items-center gap-2">
                                    <button
                                        type="button"
                                        onClick={prev}
                                        className="grid h-8 w-8 place-items-center rounded-lg border border-white/10 bg-white/5 text-white/70 hover:bg-white/10 transition-colors"
                                        aria-label="Previous"
                                    >
                                        <ChevronLeft className="h-4 w-4" />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={next}
                                        className="grid h-8 w-8 place-items-center rounded-lg border border-white/10 bg-white/5 text-white/70 hover:bg-white/10 transition-colors"
                                        aria-label="Next"
                                    >
                                        <ChevronRight className="h-4 w-4" />
                                    </button>
                                </div>
                            </div>

                            {/* Desktop: Vertical List */}
                            <div className="hidden lg:block space-y-2">
                                {items.map((t, idx) => {
                                    const isActive = idx === active;
                                    return (
                                        <button
                                            key={t.id}
                                            type="button"
                                            onClick={() => setActive(idx)}
                                            className={`group flex w-full items-center gap-3 rounded-xl p-3 text-left transition-all duration-200 ${isActive
                                                    ? "bg-emerald-500/15 border-2 border-emerald-500/40 shadow-[0_0_20px_rgba(16,185,129,0.1)]"
                                                    : "bg-white/[0.02] border-2 border-transparent hover:bg-white/5 hover:border-white/10"
                                                }`}
                                        >
                                            <div className="relative shrink-0">
                                                <div className="grid h-10 w-10 place-items-center overflow-hidden rounded-xl border border-white/10 bg-white/5">
                                                    {t.avatar ? (
                                                        <Image
                                                            src={t.avatar}
                                                            alt={t.name}
                                                            fill
                                                            className="object-cover"
                                                        />
                                                    ) : (
                                                        <span className="text-xs font-bold text-white/70">
                                                            {initials(t.name)}
                                                        </span>
                                                    )}
                                                </div>
                                                {t.verified && (
                                                    <div className="absolute -bottom-0.5 -right-0.5 grid h-4 w-4 place-items-center rounded-full bg-emerald-500">
                                                        <Verified className="h-2.5 w-2.5 text-white" />
                                                    </div>
                                                )}
                                            </div>

                                            <div className="min-w-0 flex-1">
                                                <div className="flex items-center gap-2">
                                                    <span className={`truncate text-sm font-semibold ${isActive ? "text-white" : "text-white/80"}`}>
                                                        {t.name}
                                                    </span>
                                                </div>
                                                <div className="truncate text-xs text-white/40">{t.role}</div>
                                            </div>

                                            <div className="flex flex-col items-end gap-1">
                                                <div className="flex items-center gap-0.5">
                                                    <Star className={`h-3.5 w-3.5 ${isActive ? "fill-amber-400 text-amber-400" : "fill-white/40 text-white/40"}`} />
                                                    <span className={`text-xs font-bold ${isActive ? "text-amber-400" : "text-white/50"}`}>
                                                        {clampRating(t.rating)}.0
                                                    </span>
                                                </div>
                                                {t.likes && (
                                                    <div className="flex items-center gap-1 text-[10px] text-white/30">
                                                        <Heart className="h-3 w-3" />
                                                        {t.likes}
                                                    </div>
                                                )}
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>

                            {/* Mobile/Tablet: Horizontal Scroll */}
                            <div className="lg:hidden -mx-3 px-3">
                                <div className="flex gap-2 overflow-x-auto pb-2 snap-x snap-mandatory scrollbar-hide">
                                    {items.map((t, idx) => {
                                        const isActive = idx === active;
                                        return (
                                            <button
                                                key={t.id}
                                                type="button"
                                                onClick={() => setActive(idx)}
                                                className={`snap-start shrink-0 w-[180px] sm:w-[200px] rounded-xl p-3 text-left transition-all duration-200 ${isActive
                                                        ? "bg-emerald-500/15 border-2 border-emerald-500/40"
                                                        : "bg-white/[0.03] border-2 border-white/10"
                                                    }`}
                                            >
                                                <div className="flex items-center gap-2.5">
                                                    <div className="relative shrink-0">
                                                        <div className="grid h-9 w-9 place-items-center overflow-hidden rounded-lg border border-white/10 bg-white/5">
                                                            {t.avatar ? (
                                                                <Image
                                                                    src={t.avatar}
                                                                    alt={t.name}
                                                                    fill
                                                                    className="object-cover"
                                                                />
                                                            ) : (
                                                                <span className="text-[10px] font-bold text-white/70">
                                                                    {initials(t.name)}
                                                                </span>
                                                            )}
                                                        </div>
                                                        {t.verified && (
                                                            <div className="absolute -bottom-0.5 -right-0.5 grid h-3.5 w-3.5 place-items-center rounded-full bg-emerald-500">
                                                                <Verified className="h-2 w-2 text-white" />
                                                            </div>
                                                        )}
                                                    </div>
                                                    <div className="min-w-0 flex-1">
                                                        <div className={`truncate text-xs font-semibold ${isActive ? "text-white" : "text-white/80"}`}>
                                                            {t.name}
                                                        </div>
                                                        <div className="truncate text-[10px] text-white/40">
                                                            {t.role.split("•")[0]}
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="mt-2.5 flex items-center justify-between">
                                                    <div className="flex items-center gap-1">
                                                        {Array.from({ length: 5 }).map((_, i) => (
                                                            <Star
                                                                key={i}
                                                                className={`h-3 w-3 ${i < clampRating(t.rating)
                                                                        ? "fill-amber-400 text-amber-400"
                                                                        : "fill-white/10 text-white/10"
                                                                    }`}
                                                            />
                                                        ))}
                                                    </div>
                                                    {t.highlight && (
                                                        <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${isActive ? "bg-emerald-500/20 text-emerald-400" : "bg-white/10 text-white/50"}`}>
                                                            {t.highlight}
                                                        </span>
                                                    )}
                                                </div>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Progress dots - Desktop only */}
                            <div className="hidden lg:flex items-center justify-center gap-1.5 mt-4 pt-4 border-t border-white/10">
                                {items.map((_, i) => (
                                    <button
                                        key={i}
                                        onClick={() => setActive(i)}
                                        className={`h-1.5 rounded-full transition-all duration-300 ${i === active
                                                ? "w-6 bg-emerald-400"
                                                : "w-1.5 bg-white/20 hover:bg-white/40"
                                            }`}
                                        aria-label={`Go to testimonial ${i + 1}`}
                                    />
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Bottom hint - Mobile only */}
                    <div className="mt-4 flex items-center justify-center gap-2 text-xs text-white/30 sm:hidden">
                        <span>← Swipe to browse reviews →</span>
                    </div>
                </div>

                <style jsx global>{`
                    @keyframes slideInRight {
                        from {
                            opacity: 0;
                            transform: translateX(20px);
                        }
                        to {
                            opacity: 1;
                            transform: translateX(0);
                        }
                    }
                    @keyframes slideInLeft {
                        from {
                            opacity: 0;
                            transform: translateX(-20px);
                        }
                        to {
                            opacity: 1;
                            transform: translateX(0);
                        }
                    }
                    .scrollbar-hide {
                        -ms-overflow-style: none;
                        scrollbar-width: none;
                    }
                    .scrollbar-hide::-webkit-scrollbar {
                        display: none;
                    }
                `}</style>
            </div>
        </section>
    );
}
