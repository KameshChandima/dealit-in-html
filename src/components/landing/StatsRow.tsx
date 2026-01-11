// FILE LOCATION: dealit/src/components/landing/StatsRow.tsx
// Enhanced version with beautiful animations and transitions

"use client";

import { useEffect, useMemo, useState, useRef } from "react";
import { Activity, Users, Zap, Trophy, UserCheck, TrendingUp } from "lucide-react";

type Accent = "emerald" | "cyan" | "indigo" | "amber" | "violet";

type Stat = {
    key: string;
    label: string;
    value: number;
    suffix?: string;
    prefix?: string;
    icon: React.ReactNode;
    accent: Accent;
    description?: string;
};

const STATS: Stat[] = [
    {
        key: "lots",
        label: "Active Lots",
        value: 2847,
        icon: <Activity className="h-5 w-5" />,
        accent: "emerald",
        description: "Live auctions now",
    },
    {
        key: "users",
        label: "Total Users",
        value: 45000,
        suffix: "+",
        icon: <Users className="h-5 w-5" />,
        accent: "cyan",
        description: "Verified bidders",
    },
    {
        key: "live",
        label: "Live Bidding",
        value: 24,
        suffix: "/7",
        icon: <Zap className="h-5 w-5" />,
        accent: "indigo",
        description: "Always available",
    },
    {
        key: "active_users",
        label: "Active Now",
        value: 1260,
        suffix: "+",
        icon: <UserCheck className="h-5 w-5" />,
        accent: "violet",
        description: "Users online",
    },
    {
        key: "winning_amount",
        label: "Total Winnings",
        value: 187500000,
        prefix: "LKR ",
        icon: <Trophy className="h-5 w-5" />,
        accent: "amber",
        description: "Paid to winners",
    },
];

// Enhanced count-up hook with intersection observer
function useCountUp(target: number, durationMs = 1200, startOnView = true) {
    const [count, setCount] = useState(0);
    const [hasStarted, setHasStarted] = useState(!startOnView);
    const ref = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!startOnView) return;

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting && !hasStarted) {
                    setHasStarted(true);
                }
            },
            { threshold: 0.3 }
        );

        if (ref.current) observer.observe(ref.current);
        return () => observer.disconnect();
    }, [startOnView, hasStarted]);

    useEffect(() => {
        if (!hasStarted) return;

        let raf = 0;
        const start = performance.now();

        const tick = (currentTime: number) => {
            const elapsed = currentTime - start;
            const progress = Math.min(1, elapsed / durationMs);

            // Enhanced easing: easeOutExpo for snappier feel
            const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);

            setCount(Math.round(eased * target));

            if (progress < 1) {
                raf = requestAnimationFrame(tick);
            }
        };

        raf = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(raf);
    }, [target, durationMs, hasStarted]);

    return { count, ref, hasStarted };
}

function formatValue(n: number): string {
    if (n >= 1_000_000) {
        return (n / 1_000_000).toFixed(1) + "M";
    }
    if (n >= 1_000) {
        return n.toLocaleString("en-US");
    }
    return n.toString();
}

function getAccentStyles(accent: Accent) {
    const styles = {
        emerald: {
            gradient: "from-emerald-400 to-teal-500",
            glow: "bg-emerald-500/20",
            dot: "bg-emerald-400",
            icon: "text-emerald-400",
            border: "group-hover:border-emerald-500/50",
            shadow: "group-hover:shadow-emerald-500/20",
            ring: "ring-emerald-400/30",
        },
        cyan: {
            gradient: "from-cyan-400 to-blue-500",
            glow: "bg-cyan-500/20",
            dot: "bg-cyan-400",
            icon: "text-cyan-400",
            border: "group-hover:border-cyan-500/50",
            shadow: "group-hover:shadow-cyan-500/20",
            ring: "ring-cyan-400/30",
        },
        indigo: {
            gradient: "from-indigo-400 to-purple-500",
            glow: "bg-indigo-500/20",
            dot: "bg-indigo-400",
            icon: "text-indigo-400",
            border: "group-hover:border-indigo-500/50",
            shadow: "group-hover:shadow-indigo-500/20",
            ring: "ring-indigo-400/30",
        },
        amber: {
            gradient: "from-amber-400 to-orange-500",
            glow: "bg-amber-500/20",
            dot: "bg-amber-400",
            icon: "text-amber-400",
            border: "group-hover:border-amber-500/50",
            shadow: "group-hover:shadow-amber-500/20",
            ring: "ring-amber-400/30",
        },
        violet: {
            gradient: "from-violet-400 to-fuchsia-500",
            glow: "bg-violet-500/20",
            dot: "bg-violet-400",
            icon: "text-violet-400",
            border: "group-hover:border-violet-500/50",
            shadow: "group-hover:shadow-violet-500/20",
            ring: "ring-violet-400/30",
        },
    };
    return styles[accent];
}

function StatCard({ stat, index }: { stat: Stat; index: number }) {
    const styles = getAccentStyles(stat.accent);
    const duration = stat.value > 1_000_000 ? 2000 : 1500;
    const { count, ref, hasStarted } = useCountUp(stat.value, duration);

    const displayValue = useMemo(() => {
        const num = formatValue(count);
        const pre = stat.prefix ?? "";
        const suf = stat.suffix ?? "";
        return `${pre}${num}${suf}`;
    }, [count, stat.prefix, stat.suffix]);

    return (
        <div
            ref={ref}
            className={`
                group relative overflow-hidden rounded-3xl
                border border-white/10
                bg-gradient-to-br from-white/[0.08] to-white/[0.02]
                backdrop-blur-xl
                p-6
                transition-all duration-500 ease-out
                hover:scale-[1.02] hover:-translate-y-1
                hover:border-white/20
                hover:shadow-2xl
                ${styles.shadow}
                ${styles.border}
            `}
            style={{
                animation: hasStarted
                    ? `slideUp 0.6s cubic-bezier(0.16, 1, 0.3, 1) ${index * 100}ms backwards`
                    : 'none',
            }}
        >
            {/* Animated Background Glows */}
            <div className="pointer-events-none absolute inset-0 overflow-hidden">
                {/* Primary glow - animated position */}
                <div
                    className={`
                        absolute -left-20 -top-20 h-40 w-40 rounded-full blur-3xl
                        ${styles.glow}
                        transition-all duration-700 ease-out
                        group-hover:-left-10 group-hover:-top-10 group-hover:h-48 group-hover:w-48
                        animate-pulse-slow
                    `}
                />

                {/* Secondary glow */}
                <div
                    className={`
                        absolute -right-20 -bottom-20 h-40 w-40 rounded-full blur-3xl
                        ${styles.glow}
                        transition-all duration-700 ease-out
                        group-hover:-right-10 group-hover:-bottom-10 group-hover:h-48 group-hover:w-48
                        animate-pulse-slow animation-delay-500
                    `}
                />

                {/* Shimmer effect on hover */}
                <div
                    className="
                        absolute -left-full top-0 h-full w-1/2
                        bg-gradient-to-r from-transparent via-white/10 to-transparent
                        skew-x-12
                        transition-all duration-1000 ease-out
                        group-hover:left-[150%]
                    "
                />

                {/* Floating particles effect */}
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                    <div className={`absolute top-1/4 left-1/4 h-1 w-1 rounded-full ${styles.dot} animate-float-1`} />
                    <div className={`absolute top-3/4 left-1/2 h-1.5 w-1.5 rounded-full ${styles.dot} animate-float-2`} />
                    <div className={`absolute top-1/2 right-1/4 h-1 w-1 rounded-full ${styles.dot} animate-float-3`} />
                </div>
            </div>

            {/* Inner glow border */}
            <div className="absolute inset-[1px] rounded-[23px] bg-gradient-to-br from-white/[0.08] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

            {/* Content */}
            <div className="relative z-10">
                {/* Top Row: Icon + Live Indicator */}
                <div className="flex items-center justify-between mb-4">
                    {/* Icon Container with ring animation */}
                    <div className="relative">
                        <div
                            className={`
                                relative h-12 w-12 rounded-2xl
                                bg-gradient-to-br ${styles.gradient}
                                p-[1px]
                                transition-all duration-300
                                group-hover:scale-110 group-hover:rotate-3
                                group-hover:shadow-lg
                            `}
                        >
                            {/* Ring animation on hover */}
                            <div
                                className={`
                                    absolute inset-0 rounded-2xl
                                    ring-2 ${styles.ring}
                                    opacity-0 group-hover:opacity-100
                                    animate-ping-slow
                                    transition-opacity duration-300
                                `}
                            />

                            <div className="h-full w-full rounded-[15px] bg-black/40 backdrop-blur-sm flex items-center justify-center">
                                <span className="text-white drop-shadow-lg transition-transform duration-300 group-hover:scale-110">
                                    {stat.icon}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Live Indicator Dot */}
                    <div className="relative">
                        {/* Ping effect */}
                        <span
                            className={`
                                absolute inset-0 rounded-full ${styles.dot}
                                animate-ping opacity-75
                            `}
                        />
                        {/* Core dot */}
                        <span
                            className={`
                                relative block h-3 w-3 rounded-full ${styles.dot}
                                shadow-lg
                                transition-transform duration-300
                                group-hover:scale-125
                            `}
                            style={{ boxShadow: `0 0 12px currentColor` }}
                        />
                    </div>
                </div>

                {/* Label */}
                <div className="mb-2">
                    <span className="text-xs font-semibold uppercase tracking-widest text-white/50 transition-colors duration-300 group-hover:text-white/70">
                        {stat.label}
                    </span>
                </div>

                {/* Animated Number */}
                <div className="mb-1 overflow-hidden">
                    <div
                        className={`
                            text-3xl sm:text-4xl font-black tracking-tight
                            bg-gradient-to-r ${styles.gradient} bg-clip-text text-transparent
                            transition-all duration-300
                            group-hover:tracking-normal
                        `}
                        style={{
                            textShadow: '0 0 40px rgba(255,255,255,0.1)',
                        }}
                    >
                        {displayValue}
                    </div>
                </div>

                {/* Description with slide-up animation */}
                <div className="overflow-hidden h-5">
                    <p
                        className="
                            text-xs text-white/40
                            transition-all duration-300
                            translate-y-0 group-hover:-translate-y-0.5
                            group-hover:text-white/60
                        "
                    >
                        {stat.description}
                    </p>
                </div>

                {/* Trend indicator (decorative) */}
                <div
                    className="
                        absolute bottom-4 right-4
                        flex items-center gap-1
                        text-xs text-white/30
                        opacity-0 translate-y-2
                        transition-all duration-300
                        group-hover:opacity-100 group-hover:translate-y-0
                    "
                >
                </div>
            </div>
        </div>
    );
}

export default function StatsRow() {
    return (
        <section className="relative py-16 sm:py-20">
            {/* Background decorations */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute left-1/4 top-0 h-96 w-96 rounded-full bg-emerald-500/10 blur-3xl animate-pulse-slow" />
                <div className="absolute right-1/4 bottom-0 h-96 w-96 rounded-full bg-cyan-500/10 blur-3xl animate-pulse-slow animation-delay-1000" />
            </div>

            <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                {/* Section Header */}
                <div className="text-center mb-12">
                    <div
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 mb-4"
                        style={{ animation: 'slideUp 0.6s cubic-bezier(0.16, 1, 0.3, 1) backwards' }}
                    >
                        <span className="relative flex h-2 w-2">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
                        </span>
                        <span className="text-xs font-semibold text-white/70 uppercase tracking-wider">
                            Live Statistics
                        </span>
                    </div>

                    <h2
                        className="text-3xl sm:text-4xl lg:text-5xl font-bold text-[var(--color-text-primary)] mb-4"
                        style={{ animation: 'slideUp 0.6s cubic-bezier(0.16, 1, 0.3, 1) 100ms backwards' }}
                    >
                        Trusted by{" "}
                        <span className="bg-gradient-to-r from-emerald-400 via-cyan-400 to-indigo-400 bg-clip-text text-transparent">
                            Thousands
                        </span>
                    </h2>

                    <p
                        className="text-[var(--color-text-tertiary)] max-w-2xl mx-auto text-lg"
                        style={{ animation: 'slideUp 0.6s cubic-bezier(0.16, 1, 0.3, 1) 200ms backwards' }}
                    >
                        Join our growing community of collectors and enthusiasts bidding on premium items every day.
                    </p>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 lg:gap-6">
                    {STATS.map((stat, index) => (
                        <StatCard key={stat.key} stat={stat} index={index} />
                    ))}
                </div>
            </div>

            {/* CSS Animations */}
            <style jsx global>{`
                @keyframes slideUp {
                    from {
                        opacity: 0;
                        transform: translateY(30px);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0);
                    }
                }

                @keyframes pulse-slow {
                    0%, 100% {
                        opacity: 0.5;
                    }
                    50% {
                        opacity: 1;
                    }
                }

                @keyframes ping-slow {
                    0% {
                        transform: scale(1);
                        opacity: 1;
                    }
                    75%, 100% {
                        transform: scale(1.5);
                        opacity: 0;
                    }
                }

                @keyframes float-1 {
                    0%, 100% {
                        transform: translate(0, 0) scale(1);
                        opacity: 0.6;
                    }
                    50% {
                        transform: translate(10px, -15px) scale(1.2);
                        opacity: 1;
                    }
                }

                @keyframes float-2 {
                    0%, 100% {
                        transform: translate(0, 0) scale(1);
                        opacity: 0.4;
                    }
                    50% {
                        transform: translate(-15px, -10px) scale(1.3);
                        opacity: 0.8;
                    }
                }

                @keyframes float-3 {
                    0%, 100% {
                        transform: translate(0, 0) scale(1);
                        opacity: 0.5;
                    }
                    50% {
                        transform: translate(5px, 15px) scale(1.1);
                        opacity: 0.9;
                    }
                }

                .animate-pulse-slow {
                    animation: pulse-slow 4s cubic-bezier(0.4, 0, 0.6, 1) infinite;
                }

                .animate-ping-slow {
                    animation: ping-slow 2s cubic-bezier(0, 0, 0.2, 1) infinite;
                }

                .animate-float-1 {
                    animation: float-1 3s ease-in-out infinite;
                }

                .animate-float-2 {
                    animation: float-2 4s ease-in-out infinite;
                    animation-delay: 0.5s;
                }

                .animate-float-3 {
                    animation: float-3 3.5s ease-in-out infinite;
                    animation-delay: 1s;
                }

                .animation-delay-500 {
                    animation-delay: 500ms;
                }

                .animation-delay-1000 {
                    animation-delay: 1000ms;
                }
            `}</style>
        </section>
    );
}
