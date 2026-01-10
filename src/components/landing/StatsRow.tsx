

"use client";

import { useEffect, useMemo, useState } from "react";
import { Activity, Users, Zap } from "lucide-react";

type Stat = {
    key: string;
    label: string;
    value: number;
    suffix?: string;
    icon: React.ReactNode;
    accent: "emerald" | "cyan" | "indigo";
};

const STATS: Stat[] = [
    {
        key: "lots",
        label: "Active lots",
        value: 2847,
        icon: <Activity className="h-[18px] w-[18px]" />,
        accent: "emerald",
    },
    {
        key: "users",
        label: "Users",
        value: 45000,
        suffix: "+",
        icon: <Users className="h-[18px] w-[18px]" />,
        accent: "cyan",
    },
    {
        key: "live",
        label: "Live bidding",
        value: 24,
        suffix: "/7",
        icon: <Zap className="h-[18px] w-[18px]" />,
        accent: "indigo",
    },
];

function useCountUp(target: number, durationMs = 800) {
    const [n, setN] = useState(0);

    useEffect(() => {
        let raf = 0;
        const start = performance.now();

        const tick = (t: number) => {
            const p = Math.min(1, (t - start) / durationMs);
            const eased = 1 - Math.pow(1 - p, 3); // easeOutCubic
            setN(Math.round(eased * target));
            if (p < 1) raf = requestAnimationFrame(tick);
        };

        raf = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(raf);
    }, [target, durationMs]);

    return n;
}

function formatValue(n: number) {
    return n.toLocaleString("en-US");
}

function accent(accent: Stat["accent"]) {
    if (accent === "emerald")
        return { dot: "bg-emerald-300", icon: "text-emerald-200", glow: "bg-emerald-400/12" };
    if (accent === "cyan")
        return { dot: "bg-cyan-300", icon: "text-cyan-200", glow: "bg-cyan-400/12" };
    return { dot: "bg-indigo-300", icon: "text-indigo-200", glow: "bg-indigo-400/12" };
}

export default function StatsRow() {
    return (
        <>
            <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-3">
                {STATS.map((s, idx) => (
                    <StatCard key={s.key} stat={s} delay={idx * 90} />
                ))}
            </div>

            <style jsx global>{`
        @keyframes statIn {
          from {
            opacity: 0;
            transform: translateY(10px);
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

function StatCard({ stat, delay }: { stat: Stat; delay: number }) {
    const a = accent(stat.accent);
    const value = useCountUp(stat.value, 760 + delay);

    const pretty = useMemo(
        () => `${formatValue(value)}${stat.suffix ?? ""}`,
        [value, stat.suffix]
    );

    return (
        <div
            className={[
                "group relative overflow-hidden rounded-2xl",
                "border border-white/10 bg-white/[0.045] backdrop-blur-2xl",
                "px-5 py-4",
                "shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]",
                "transition duration-300 hover:border-white/20 hover:bg-white/[0.06]",
            ].join(" ")}
            style={{ animation: `statIn 420ms ease-out ${delay}ms both` }}
        >
            {/* ambient glow (subtle) */}
            <div className="pointer-events-none absolute inset-0">
                <div className={`absolute -left-10 -top-10 h-44 w-44 rounded-full blur-3xl ${a.glow}`} />
                <div className={`absolute -right-14 -bottom-14 h-44 w-44 rounded-full blur-3xl ${a.glow}`} />

                {/* modern highlight sweep on hover */}
                <div className="absolute -left-40 top-0 h-full w-44 rotate-12 bg-white/0 blur-2xl transition-all duration-700 group-hover:left-[85%] group-hover:bg-white/10" />
            </div>

            {/* top row: icon + tiny dot */}
            <div className="relative flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <div className="grid h-9 w-9 place-items-center rounded-xl border border-white/10 bg-white/[0.05]">
                        <span className={a.icon}>{stat.icon}</span>
                    </div>
                    <div className="text-xs font-semibold tracking-wide text-white/55">
                        {stat.label}
                    </div>
                </div>

                <span className={`h-2.5 w-2.5 rounded-full ${a.dot}`} />
            </div>

            {/* number */}
            <div className="relative mt-5 text-[30px] font-extrabold tracking-tight text-white">
                {pretty}
            </div>

            {/* tiny helper text (kept minimal) */}
            <div className="relative mt-1 text-[12px] text-white/45">
                Updated in real-time
            </div>
        </div>
    );
}

