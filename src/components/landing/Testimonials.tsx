"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Quote, Star } from "lucide-react";

export type Testimonial = {
    id: string;
    name: string;
    role: string;
    rating: number; // 1..5
    text: string;
    avatar?: string; // optional image url
    highlight?: string; // optional small badge
};

const DEFAULT_TESTIMONIALS: Testimonial[] = [
    {
        id: "t1",
        name: "Kavindu Perera",
        role: "Collector • Colombo",
        rating: 5,
        highlight: "Verified bidder",
        text:
            "The UI feels premium and fast. The lot preview + details modal is exactly what a bidding platform needs. Super smooth experience.",
        avatar:
            "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=160&q=80",
    },
    {
        id: "t2",
        name: "Nethmi Silva",
        role: "Luxury Buyer • Kandy",
        rating: 5,
        highlight: "Fast bidding",
        text:
            "I love how clean everything looks. Filtering lots by brand/category makes it feel like a real product, not just a demo.",
        avatar:
            "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=160&q=80",
    },
    {
        id: "t3",
        name: "Sahan Jayasinghe",
        role: "Auction Enthusiast • Galle",
        rating: 4,
        highlight: "Trust & security",
        text:
            "The visual style is modern and confident. The glow + glass effect gives a premium marketplace vibe — perfect for auctions.",
        avatar:
            "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=160&q=80",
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
    title = "Trusted by bidders & collectors",
    subtitle = "Real feedback from users who love fast bidding, verified sellers, and a premium experience.",
}: {
    items?: Testimonial[];
    title?: string;
    subtitle?: string;
}) {
    const [active, setActive] = useState(0);
    const [hovering, setHovering] = useState(false);

    // touch / swipe support
    const touchStartX = useRef<number | null>(null);
    const touchDeltaX = useRef<number>(0);

    const total = items.length;
    const current = useMemo(() => items[active], [items, active]);

    const prev = () => setActive((p) => (p - 1 + total) % total);
    const next = () => setActive((p) => (p + 1) % total);

    // auto-rotate (pause on hover, pause while user swiping)
    useEffect(() => {
        if (hovering || total <= 1) return;
        const id = window.setInterval(() => next(), 7000);
        return () => window.clearInterval(id);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [hovering, total]);

    // keyboard controls (desktop)
    useEffect(() => {
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === "ArrowLeft") prev();
            if (e.key === "ArrowRight") next();
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [total]);

    const onTouchStart = (e: React.TouchEvent) => {
        touchStartX.current = e.touches[0]?.clientX ?? null;
        touchDeltaX.current = 0;
        setHovering(true); // pause auto-rotate during gesture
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

        // swipe threshold
        if (Math.abs(dx) < 45) return;
        if (dx > 0) prev();
        else next();
    };

    return (
        <section className="px-6 sm:px-8">
            <div
                className={[
                    "relative overflow-hidden rounded-[28px] border border-white/10",
                    "bg-white/[0.04] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-2xl",
                ].join(" ")}
                onMouseEnter={() => setHovering(true)}
                onMouseLeave={() => setHovering(false)}
                onTouchStart={onTouchStart}
                onTouchMove={onTouchMove}
                onTouchEnd={onTouchEnd}
            >
                {/* background glow */}
                <div className="pointer-events-none absolute inset-0">
                    <div className="absolute -left-24 -top-24 h-72 w-72 rounded-full bg-emerald-400/10 blur-3xl" />
                    <div className="absolute -right-24 -top-20 h-72 w-72 rounded-full bg-indigo-500/10 blur-3xl" />
                    <div className="absolute -bottom-24 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-cyan-400/10 blur-3xl" />
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_15%_10%,rgba(255,255,255,0.06),transparent_55%)]" />
                </div>

                <div className="relative p-6 sm:p-8">
                    {/* header */}
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                        <div className="min-w-0">
                            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] font-semibold text-white/70">
                                <span className="h-2 w-2 rounded-full bg-emerald-300 shadow-[0_0_0_4px_rgba(16,185,129,0.12)]" />
                                Live community feedback
                            </div>

                            <h3 className="mt-3 text-lg font-extrabold tracking-tight text-white sm:text-xl">
                                {title}
                            </h3>
                            <p className="mt-1 max-w-2xl text-sm text-white/60">{subtitle}</p>
                        </div>

                        {/* controls (hide on very small, show on sm+) */}
                        <div className="hidden items-center gap-2 sm:flex">
                            <button
                                type="button"
                                onClick={prev}
                                className="grid h-10 w-10 place-items-center rounded-2xl border border-white/10 bg-white/5 text-white/80 transition hover:bg-white/10 active:scale-[0.98]"
                                aria-label="Previous testimonial"
                            >
                                <ChevronLeft className="h-5 w-5" />
                            </button>
                            <button
                                type="button"
                                onClick={next}
                                className="grid h-10 w-10 place-items-center rounded-2xl border border-white/10 bg-white/5 text-white/80 transition hover:bg-white/10 active:scale-[0.98]"
                                aria-label="Next testimonial"
                            >
                                <ChevronRight className="h-5 w-5" />
                            </button>
                        </div>
                    </div>

                    {/* content */}
                    <div className="mt-6 grid gap-5 lg:grid-cols-[1.25fr_0.75fr] lg:items-stretch">
                        {/* main quote card */}
                        <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-white/[0.03] p-5 sm:p-6">
                            <div className="pointer-events-none absolute -right-10 -top-10 opacity-15">
                                <Quote className="h-28 w-28 text-white" />
                            </div>

                            <div key={current.id} className="animate-[fadeSlide_240ms_ease-out]">
                                {/* rating */}
                                <div className="flex flex-wrap items-center gap-2">
                                    <div className="flex items-center gap-1">
                                        {Array.from({ length: clampRating(current.rating) }).map((_, i) => (
                                            <Star key={i} className="h-4 w-4 fill-white/70 text-white/70" />
                                        ))}
                                    </div>

                                    <span className="text-xs font-semibold text-white/50">
                                        {clampRating(current.rating)}.0 rating
                                    </span>

                                    {current.highlight ? (
                                        <span className="ml-auto inline-flex items-center rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] font-semibold text-white/70">
                                            {current.highlight}
                                        </span>
                                    ) : null}
                                </div>

                                <p className="mt-4 text-[15px] leading-relaxed text-white/80 sm:text-base">
                                    “{current.text}”
                                </p>

                                <div className="mt-6 flex items-center gap-3">
                                    <div className="relative grid h-11 w-11 place-items-center overflow-hidden rounded-2xl border border-white/10 bg-white/5">
                                        {current.avatar ? (
                                            <Image src={current.avatar} alt={current.name} fill className="object-cover" />
                                        ) : (
                                            <span className="text-xs font-extrabold text-white/70">
                                                {initials(current.name)}
                                            </span>
                                        )}
                                    </div>

                                    <div className="min-w-0">
                                        <div className="truncate text-sm font-extrabold text-white">
                                            {current.name}
                                        </div>
                                        <div className="truncate text-xs text-white/55">{current.role}</div>
                                    </div>
                                </div>

                                {/* mobile controls + hint */}
                                <div className="mt-6 flex items-center justify-between sm:hidden">
                                    <button
                                        type="button"
                                        onClick={prev}
                                        className="grid h-10 w-10 place-items-center rounded-2xl border border-white/10 bg-white/5 text-white/80 active:scale-[0.98]"
                                        aria-label="Previous"
                                    >
                                        <ChevronLeft className="h-5 w-5" />
                                    </button>

                                    <div className="text-xs text-white/50">
                                        {active + 1} / {total} • swipe to change
                                    </div>

                                    <button
                                        type="button"
                                        onClick={next}
                                        className="grid h-10 w-10 place-items-center rounded-2xl border border-white/10 bg-white/5 text-white/80 active:scale-[0.98]"
                                        aria-label="Next"
                                    >
                                        <ChevronRight className="h-5 w-5" />
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* side list
               - desktop: vertical list
               - mobile: horizontal scroll mini cards */}
                        <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-4">
                            <div className="flex items-center justify-between">
                                <div className="text-xs font-semibold text-white/60">Top reviews</div>

                                {/* dots */}
                                <div className="flex items-center gap-2">
                                    {items.map((_, i) => (
                                        <button
                                            key={i}
                                            onClick={() => setActive(i)}
                                            className={[
                                                "h-2.5 rounded-full transition",
                                                i === active
                                                    ? "w-7 bg-emerald-300/90"
                                                    : "w-2.5 bg-white/15 hover:bg-white/25",
                                            ].join(" ")}
                                            aria-label={`Go to testimonial ${i + 1}`}
                                        />
                                    ))}
                                </div>
                            </div>

                            <div className="mt-3 hidden grid-cols-1 gap-3 lg:grid">
                                {items.map((t, idx) => {
                                    const isActive = idx === active;
                                    return (
                                        <button
                                            key={t.id}
                                            type="button"
                                            onClick={() => setActive(idx)}
                                            className={[
                                                "flex items-center gap-3 rounded-2xl border p-3 text-left transition",
                                                isActive
                                                    ? "border-emerald-400/30 bg-emerald-400/10"
                                                    : "border-white/10 bg-white/[0.02] hover:bg-white/[0.05]",
                                            ].join(" ")}
                                        >
                                            <div className="relative grid h-10 w-10 place-items-center overflow-hidden rounded-xl border border-white/10 bg-white/5">
                                                {t.avatar ? (
                                                    <Image src={t.avatar} alt={t.name} fill className="object-cover" />
                                                ) : (
                                                    <span className="text-[11px] font-extrabold text-white/70">
                                                        {initials(t.name)}
                                                    </span>
                                                )}
                                            </div>

                                            <div className="min-w-0">
                                                <div className="truncate text-sm font-bold text-white/90">{t.name}</div>
                                                <div className="truncate text-xs text-white/55">{t.role}</div>
                                            </div>

                                            <div className="ml-auto flex items-center gap-1 text-xs text-white/55">
                                                <Star className="h-3.5 w-3.5 fill-white/60 text-white/60" />
                                                {clampRating(t.rating)}.0
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>

                            {/* mobile mini cards rail */}
                            <div className="mt-3 flex gap-3 overflow-x-auto pb-1 lg:hidden">
                                {items.map((t, idx) => {
                                    const isActive = idx === active;
                                    return (
                                        <button
                                            key={t.id}
                                            type="button"
                                            onClick={() => setActive(idx)}
                                            className={[
                                                "min-w-[220px] shrink-0 rounded-2xl border p-3 text-left transition",
                                                isActive
                                                    ? "border-emerald-400/30 bg-emerald-400/10"
                                                    : "border-white/10 bg-white/[0.02] hover:bg-white/[0.05]",
                                            ].join(" ")}
                                        >
                                            <div className="flex items-center gap-3">
                                                <div className="relative grid h-10 w-10 place-items-center overflow-hidden rounded-xl border border-white/10 bg-white/5">
                                                    {t.avatar ? (
                                                        <Image src={t.avatar} alt={t.name} fill className="object-cover" />
                                                    ) : (
                                                        <span className="text-[11px] font-extrabold text-white/70">
                                                            {initials(t.name)}
                                                        </span>
                                                    )}
                                                </div>

                                                <div className="min-w-0">
                                                    <div className="truncate text-sm font-bold text-white/90">{t.name}</div>
                                                    <div className="truncate text-xs text-white/55">{t.role}</div>
                                                </div>
                                            </div>

                                            <div className="mt-3 flex items-center gap-1 text-xs text-white/55">
                                                <Star className="h-3.5 w-3.5 fill-white/60 text-white/60" />
                                                {clampRating(t.rating)}.0
                                                {t.highlight ? (
                                                    <span className="ml-2 truncate rounded-full border border-white/10 bg-white/5 px-2 py-1 text-[10px] text-white/60">
                                                        {t.highlight}
                                                    </span>
                                                ) : null}
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                </div>

                <style jsx global>{`
          @keyframes fadeSlide {
            from {
              opacity: 0;
              transform: translateY(10px);
            }
            to {
              opacity: 1;
              transform: translateY(0px);
            }
          }
        `}</style>
            </div>
        </section>
    );
}
