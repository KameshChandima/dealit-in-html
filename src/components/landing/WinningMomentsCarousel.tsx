"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import {
    ChevronLeft,
    ChevronRight,
    Sparkles,
    Trophy,
    PartyPopper,
    ShieldCheck,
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
        image:
            "https://cdn.shopify.com/s/files/1/0125/7792/files/TAGHeuerCarreraChronographTourbillonExtremeSportTH-CarbonspringLimitedEditionWatchCBU5091.FT63054_large.png?v=1756978044",
    },
    {
        id: "w2",
        user: "BidMaster",
        item: "Panerai Submersible",
        amount: "LKR 3.3M",
        when: "7m ago",
        badge: "Limited",
        image:
            "https://cdn.shopify.com/s/files/1/0125/7792/files/PaneraiWatchSubmersibleSBrabusLimitedEditionPAM014032_large.png?v=1730894126",
    },
    {
        id: "w3",
        user: "CollectorLK",
        item: "3144.1HV Microshot",
        amount: "LKR 2.0M",
        when: "18m ago",
        badge: "Featured",
        image:
            "https://cdn.shopify.com/s/files/1/0125/7792/files/3144.1HV-Microshot_large.png?v=1695303221",
    },
    {
        id: "w4",
        user: "AucPro",
        item: "Ball Roadmaster",
        amount: "LKR 1.2M",
        when: "41m ago",
        badge: "New",
        image:
            "https://www.jurawatches.co.uk/cdn/shop/products/IWCWatchAquatimerEditionExpeditionCharlesDarwinIW3795031.png?height=900&v=1606747527",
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
        return Array.from({ length: 18 }).map((_, i) => {
            const u1 = hashToUnit(`${seedKey}-${i}-a`);
            const u2 = hashToUnit(`${seedKey}-${i}-b`);
            const u3 = hashToUnit(`${seedKey}-${i}-c`);

            return {
                leftPct: 6 + u1 * 88,
                size: 4 + Math.round(u2 * 7),
                delay: Math.round(u3 * 240),
                dur: 900 + Math.round(u2 * 700),
                rot: Math.round(u1 * 220) - 110,
                hue: Math.round(160 + u2 * 90), // emerald -> cyan-ish
            };
        });
    }, [seedKey]);

    return (
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
            {pieces.map((p, idx) => (
                <span
                    key={idx}
                    className="wm-confetti"
                    style={
                        {
                            left: `${p.leftPct}%`,
                            width: `${p.size}px`,
                            height: `${Math.max(7, p.size + 3)}px`,
                            animationDelay: `${p.delay}ms`,
                            animationDuration: `${p.dur}ms`,
                            transform: `rotate(${p.rot}deg)`,
                            background: `linear-gradient(180deg,
                hsla(${p.hue}, 85%, 65%, 0.95),
                hsla(${p.hue + 30}, 85%, 55%, 0.90)
              )`,
                        } as React.CSSProperties
                    }
                />
            ))}
        </div>
    );
}

function WinnerAvatar({
    label,
    active,
}: {
    label: string;
    active?: boolean;
}) {
    return (
        <div
            className={[
                "grid h-9 w-9 place-items-center rounded-2xl border text-[11px] font-extrabold",
                active
                    ? "border-emerald-400/40 bg-emerald-400/10 text-emerald-200"
                    : "border-white/10 bg-white/5 text-white/70",
            ].join(" ")}
            title={label}
        >
            {label.slice(0, 2).toUpperCase()}
        </div>
    );
}

export default function WinningMomentsCarousel({
    items = DEFAULT_MOMENTS,
    title = "Winning moments",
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

    const prev = () => setActive((p) => (p - 1 + total) % total);
    const next = () => setActive((p) => (p + 1) % total);

    useEffect(() => {
        if (hovering || total <= 1) return;
        intervalRef.current = window.setInterval(() => next(), 5200);
        return () => {
            if (intervalRef.current) window.clearInterval(intervalRef.current);
            intervalRef.current = null;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [hovering, total]);

    useEffect(() => {
        if (!current?.id) return;
        setBurstKey(`${current.id}-${Date.now()}`);
    }, [current?.id]);

    useEffect(() => {
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === "ArrowLeft") prev();
            if (e.key === "ArrowRight") next();
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [total]);

    if (!current) return null;

    const progressPct = total <= 1 ? 100 : Math.round((active / (total - 1)) * 100);

    return (
        <section
            className={[
                "relative overflow-hidden rounded-[28px] border border-white/10",
                "bg-white/[0.04] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-2xl",
            ].join(" ")}
            onMouseEnter={() => setHovering(true)}
            onMouseLeave={() => setHovering(false)}
        >
            {/* richer background */}
            <div className="pointer-events-none absolute inset-0">
                <div className="absolute -left-24 -top-24 h-72 w-72 rounded-full bg-emerald-400/10 blur-3xl" />
                <div className="absolute -right-24 -top-20 h-72 w-72 rounded-full bg-indigo-500/10 blur-3xl" />
                <div className="absolute -bottom-24 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-cyan-400/10 blur-3xl" />
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_12%_8%,rgba(255,255,255,0.08),transparent_55%)]" />
                <div className="absolute inset-0 opacity-40 [mask-image:radial-gradient(circle_at_50%_20%,black,transparent_70%)]">
                    <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.06)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.04)_1px,transparent_1px)] bg-[size:48px_48px]" />
                </div>
            </div>

            <div className="relative p-5 sm:p-6">
                {/* header */}
                <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] font-semibold text-white/70">
                            <Sparkles className="h-4 w-4 text-emerald-200" />
                            Live wins
                        </div>

                        <h3 className="mt-3 text-lg font-extrabold tracking-tight text-white sm:text-xl">
                            {title}
                        </h3>
                        <p className="mt-1 max-w-2xl text-sm text-white/60">{subtitle}</p>
                    </div>

                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={prev}
                            className="grid h-10 w-10 place-items-center rounded-2xl border border-white/10 bg-white/5 text-white/80 transition hover:bg-white/10 active:scale-[0.98]"
                            aria-label="Previous win"
                        >
                            <ChevronLeft className="h-5 w-5" />
                        </button>
                        <button
                            type="button"
                            onClick={next}
                            className="grid h-10 w-10 place-items-center rounded-2xl border border-white/10 bg-white/5 text-white/80 transition hover:bg-white/10 active:scale-[0.98]"
                            aria-label="Next win"
                        >
                            <ChevronRight className="h-5 w-5" />
                        </button>
                    </div>
                </div>

                {/* NEW: premium layout */}
                <div className="mt-5 grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
                    {/* HERO WIN CARD */}
                    <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-white/[0.03] p-4 sm:p-6">
                        {/* confetti */}
                        <ConfettiBurst seedKey={burstKey} />

                        {/* gradient rim */}
                        <div className="pointer-events-none absolute inset-0 opacity-70">
                            <div className="absolute inset-0 bg-[radial-gradient(circle_at_15%_15%,rgba(52,211,153,0.16),transparent_55%)]" />
                            <div className="absolute inset-0 bg-[radial-gradient(circle_at_85%_20%,rgba(56,189,248,0.16),transparent_55%)]" />
                            <div className="absolute inset-0 bg-[radial-gradient(circle_at_65%_85%,rgba(99,102,241,0.16),transparent_55%)]" />
                        </div>

                        {/* shimmer sweep */}
                        <div className="pointer-events-none absolute -left-1/2 top-0 h-full w-1/2 skew-x-12 bg-gradient-to-r from-transparent via-white/10 to-transparent opacity-0 transition-all duration-1000 group-hover:left-[150%] group-hover:opacity-100" />

                        <div key={current.id} className="relative animate-[wmSlide_240ms_ease-out]">
                            {/* top bar */}
                            <div className="flex flex-wrap items-center justify-between gap-3">
                                <div className="flex flex-wrap items-center gap-2">
                                    <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] font-semibold text-white/75">
                                        <Trophy className="h-4 w-4 text-amber-200" />
                                        {current.when}
                                    </span>

                                    {current.badge ? (
                                        <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] font-semibold text-white/70">
                                            {current.badge}
                                        </span>
                                    ) : null}

                                    <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/25 bg-emerald-400/10 px-3 py-1 text-[11px] font-semibold text-emerald-200">
                                        <ShieldCheck className="h-4 w-4" />
                                        Verified win
                                    </span>
                                </div>

                                <div className="inline-flex items-center gap-2 text-xs text-white/55">
                                    <PartyPopper className="h-4 w-4 text-emerald-200" />
                                    Celebration
                                </div>
                            </div>

                            {/* main content */}
                            <div className="mt-5 grid gap-4 sm:grid-cols-[1.05fr_0.95fr] sm:items-center">
                                {/* left text */}
                                <div className="min-w-0">
                                    <div className="text-sm text-white/70">
                                        <span className="font-extrabold text-white">{current.user}</span>{" "}
                                        won
                                    </div>

                                    <div className="mt-1 line-clamp-2 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                                        {current.item}
                                    </div>

                                    <div className="mt-3">
                                        <div className="text-xs font-semibold uppercase tracking-wider text-white/50">
                                            Winning bid
                                        </div>
                                        <div className="mt-1 text-3xl font-black tracking-tight text-emerald-300 sm:text-4xl">
                                            {current.amount}
                                        </div>
                                    </div>

                                    <div className="mt-4 flex items-center gap-2">
                                        <WinnerAvatar label="UserX" active={current.user === "UserX"} />
                                        <WinnerAvatar label="BidMaster" active={current.user === "BidMaster"} />
                                        <WinnerAvatar label="CollectorLK" active={current.user === "CollectorLK"} />
                                        <WinnerAvatar label="AucPro" active={current.user === "AucPro"} />
                                        <div className="ml-1 text-xs text-white/45">
                                            + {Math.max(8, 14 + active)} bidders watching
                                        </div>
                                    </div>
                                </div>

                                {/* right thumbnail */}
                                <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-black/20 p-4">
                                    <div className="pointer-events-none absolute inset-0">
                                        <div className="absolute inset-0 bg-[radial-gradient(circle_at_35%_30%,rgba(255,255,255,0.10),transparent_60%)]" />
                                        <div className="absolute -right-20 -top-20 h-56 w-56 rounded-full bg-emerald-400/10 blur-3xl" />
                                        <div className="absolute -left-24 -bottom-24 h-56 w-56 rounded-full bg-cyan-400/10 blur-3xl" />
                                    </div>

                                    <div className="relative aspect-[4/3] w-full">
                                        {current.image ? (
                                            <Image
                                                src={current.image}
                                                alt={current.item}
                                                fill
                                                className="object-contain drop-shadow-[0_22px_55px_rgba(0,0,0,0.60)]"
                                            />
                                        ) : null}
                                    </div>

                                    <div className="relative mt-3 flex items-center justify-between">
                                        <div className="text-xs text-white/55">Slide</div>
                                        <div className="text-xs font-semibold text-white/70">
                                            {active + 1} / {total}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* progress + dots */}
                            <div className="mt-5 flex flex-col gap-3">
                                <div className="h-2 w-full overflow-hidden rounded-full bg-white/5">
                                    <div
                                        className="h-full rounded-full bg-gradient-to-r from-emerald-400/80 via-cyan-400/70 to-indigo-400/70 transition-[width] duration-500"
                                        style={{ width: `${progressPct}%` }}
                                    />
                                </div>

                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        {items.map((_, i) => (
                                            <button
                                                key={i}
                                                onClick={() => setActive(i)}
                                                className={[
                                                    "h-2.5 rounded-full transition",
                                                    i === active
                                                        ? "w-9 bg-emerald-300/90"
                                                        : "w-2.5 bg-white/15 hover:bg-white/25",
                                                ].join(" ")}
                                                aria-label={`Go to winning moment ${i + 1}`}
                                            />
                                        ))}
                                    </div>

                                    <div className="text-xs text-white/50">
                                        Tip: Use ← / → keys
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* RIGHT: LIST */}
                    <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-4 sm:p-5">
                        <div className="flex items-center justify-between">
                            <div className="text-xs font-semibold text-white/60">Recent winners</div>
                            <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] font-semibold text-white/70">
                                Live
                            </span>
                        </div>

                        <div className="mt-3 grid gap-3">
                            {items.map((m, idx) => {
                                const isActive = idx === active;
                                return (
                                    <button
                                        key={m.id}
                                        type="button"
                                        onClick={() => setActive(idx)}
                                        className={[
                                            "group flex items-center gap-3 rounded-2xl border p-3 text-left transition",
                                            isActive
                                                ? "border-emerald-400/30 bg-emerald-400/10"
                                                : "border-white/10 bg-white/[0.02] hover:bg-white/[0.05]",
                                        ].join(" ")}
                                    >
                                        <div
                                            className={[
                                                "grid h-10 w-10 place-items-center rounded-xl border bg-white/5 text-white/80",
                                                isActive ? "border-emerald-400/30" : "border-white/10",
                                            ].join(" ")}
                                        >
                                            <Trophy className="h-5 w-5 text-amber-200" />
                                        </div>

                                        <div className="min-w-0">
                                            <div className="flex items-center gap-2">
                                                <div className="truncate text-sm font-extrabold text-white/90">
                                                    {m.user}
                                                </div>
                                                {m.badge ? (
                                                    <span className="shrink-0 rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[10px] font-semibold text-white/70">
                                                        {m.badge}
                                                    </span>
                                                ) : null}
                                            </div>
                                            <div className="truncate text-xs text-white/55">{m.item}</div>
                                        </div>

                                        <div className="ml-auto text-right">
                                            <div className="text-xs font-extrabold text-emerald-300">
                                                {m.amount}
                                            </div>
                                            <div className="text-[11px] text-white/45">{m.when}</div>
                                        </div>
                                    </button>
                                );
                            })}
                        </div>

                        <div className="mt-4 text-xs text-white/45">
                            Winners update automatically (demo).
                        </div>
                    </div>
                </div>
            </div>

            <style jsx global>{`
        @keyframes wmSlide {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0px);
          }
        }

        .wm-confetti {
          position: absolute;
          top: -18px;
          border-radius: 999px;
          opacity: 0;
          animation-name: wmConfettiFall;
          animation-timing-function: cubic-bezier(0.16, 1, 0.3, 1);
          animation-fill-mode: forwards;
          filter: drop-shadow(0 10px 20px rgba(0, 0, 0, 0.35));
        }

        @keyframes wmConfettiFall {
          0% {
            opacity: 0;
            transform: translateY(-10px) rotate(0deg);
          }
          12% {
            opacity: 1;
          }
          100% {
            opacity: 0;
            transform: translateY(250px) rotate(160deg);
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
