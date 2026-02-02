"use client";

import {
  Activity,
  Users,
  Zap,
  Trophy,
  UserCheck,
  TrendingUp,
} from "lucide-react";
import { useEffect, useMemo, useState, useRef } from "react";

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
        if (entry.isIntersecting && !hasStarted) setHasStarted(true);
      },
      { threshold: 0.3 },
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
      const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress); // easeOutExpo
      setCount(Math.round(eased * target));
      if (progress < 1) raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, durationMs, hasStarted]);

  return { count, ref, hasStarted };
}

function formatValue(n: number): string {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + "M";
  if (n >= 1_000) return n.toLocaleString("en-US");
  return n.toString();
}

function getAccentStyles(accent: Accent) {
  const styles = {
    emerald: {
      gradient: "from-emerald-500 to-green-500",
      glow: "bg-emerald-500/10",
      dot: "bg-emerald-400",
      border: "border-emerald-500/30",
      shadow: "hover:shadow-[0_0_40px_rgba(16,185,129,0.15)]",
      text: "text-emerald-400",
    },
    cyan: {
      gradient: "from-cyan-500 to-blue-500",
      glow: "bg-cyan-500/10",
      dot: "bg-cyan-400",
      border: "border-cyan-500/30",
      shadow: "hover:shadow-[0_0_40px_rgba(6,182,212,0.15)]",
      text: "text-cyan-400",
    },
    indigo: {
      gradient: "from-indigo-500 to-purple-500",
      glow: "bg-indigo-500/10",
      dot: "bg-indigo-400",
      border: "border-indigo-500/30",
      shadow: "hover:shadow-[0_0_40px_rgba(99,102,241,0.15)]",
      text: "text-indigo-400",
    },
    amber: {
      gradient: "from-amber-500 to-orange-500",
      glow: "bg-amber-500/10",
      dot: "bg-amber-400",
      border: "border-amber-500/30",
      shadow: "hover:shadow-[0_0_40px_rgba(245,158,11,0.15)]",
      text: "text-amber-400",
    },
    violet: {
      gradient: "from-violet-500 to-purple-500",
      glow: "bg-violet-500/10",
      dot: "bg-violet-400",
      border: "border-violet-500/30",
      shadow: "hover:shadow-[0_0_40px_rgba(139,92,246,0.15)]",
      text: "text-violet-400",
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
      className={`group relative overflow-hidden rounded-2xl border-2 border-slate-200 bg-white shadow-sm transition-all duration-300 hover:border-slate-300 hover:shadow-md dark:border-white/10 dark:bg-[#0c1220] dark:hover:border-white/20 ${styles.shadow}`}
      style={{
        animation: hasStarted
          ? `stepIn 500ms ease-out ${index * 100}ms both`
          : "none",
      }}
    >
      {/* Top gradient accent */}
      <div className={`h-1.5 w-full bg-gradient-to-r ${styles.gradient}`} />

      {/* Hover glow effect */}
      <div className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
        <div
          className={`absolute -left-10 -top-10 h-40 w-40 rounded-full ${styles.glow} blur-3xl`}
        />
        <div
          className={`absolute -right-10 -bottom-10 h-40 w-40 rounded-full ${styles.glow} blur-3xl`}
        />
      </div>

      {/* Shimmer effect */}
      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity">
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
      </div>

      <div className="relative p-5 sm:p-6">
        {/* Icon and badge */}
        <div className="flex items-start justify-between mb-4">
          <div className="relative">
            <div
              className={`grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br ${styles.gradient} shadow-lg transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3`}
            >
              <div className="text-white">{stat.icon}</div>
            </div>
          </div>

          {/* Live indicator */}
          <div className="relative">
            <span
              className={`absolute inset-0 rounded-full ${styles.dot} animate-ping opacity-75`}
            />
            <span
              className={`relative block h-3 w-3 rounded-full ${styles.dot} shadow-lg transition-transform duration-300 group-hover:scale-125`}
            />
          </div>
        </div>

        {/* Label */}
        <div className="mb-2">
          <span className="text-xs font-semibold uppercase tracking-widest text-slate-600 dark:text-white/50">
            {stat.label}
          </span>
        </div>

        {/* Value */}
        <div
          className={`whitespace-nowrap tabular-nums leading-none text-3xl sm:text-4xl font-black tracking-tight bg-gradient-to-r ${styles.gradient} bg-clip-text text-transparent transition-all duration-300 group-hover:tracking-normal mb-3`}
        >
          {displayValue}
        </div>

        {/* Description */}
        <p className="text-sm text-slate-600 dark:text-white/60">
          {stat.description}
        </p>

        {/* Progress indicator */}
        <div className="relative mt-4">
          <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-white/10" />
          <div
            className={`absolute top-0 h-1.5 rounded-full bg-gradient-to-r ${styles.gradient} transition-all duration-500 group-hover:w-full`}
            style={{ width: "60%" }}
          />
        </div>
      </div>
    </div>
  );
}

export default function StatsRow() {
  return (
    <section className="relative overflow-hidden rounded-3xl border border-slate-200 bg-gradient-to-b from-white to-slate-50 text-slate-900 dark:border-white/10 dark:from-[#0a0f1a] dark:to-[#060912] dark:text-white transition-colors duration-300">
      {/* Background effects */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-40 -top-40 h-[500px] w-[500px] rounded-full bg-emerald-500/[0.06] blur-[150px] dark:bg-emerald-500/[0.07]" />
        <div className="absolute -right-40 top-20 h-[500px] w-[500px] rounded-full bg-violet-500/[0.06] blur-[150px] dark:bg-violet-500/[0.07]" />
        <div className="absolute -bottom-40 left-1/3 h-[500px] w-[500px] rounded-full bg-cyan-500/[0.04] blur-[150px] dark:bg-cyan-500/[0.05]" />

        {/* Very light gridlines - subtle single layer */}
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `
              linear-gradient(rgba(15, 23, 42, 0.02) 1px, transparent 1px),
              linear-gradient(90deg, rgba(15, 23, 42, 0.02) 1px, transparent 1px)
            `,
            backgroundSize: "32px 32px",
          }}
        />
        <div
          className="absolute inset-0 dark:block hidden"
          style={{
            backgroundImage: `
              linear-gradient(rgba(255, 255, 255, 0.015) 1px, transparent 1px),
              linear-gradient(90deg, rgba(255, 255, 255, 0.015) 1px, transparent 1px)
            `,
            backgroundSize: "32px 32px",
          }}
        />
      </div>

      <div className="relative p-5 sm:p-7 lg:p-8">
        {/* Header */}
        <div className="text-center mb-10">
          <div
            className="inline-flex items-center gap-2.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 mb-4"
            style={{ animation: "stepIn 500ms ease-out backwards" }}
          >
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
            </span>
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-500 dark:text-emerald-400">
              Live Statistics
            </span>
          </div>

          <h2
            className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-slate-900 mb-4 dark:text-white"
            style={{ animation: "stepIn 500ms ease-out 100ms backwards" }}
          >
            Trusted by{" "}
            <span className="bg-gradient-to-r from-emerald-500 via-cyan-500 to-indigo-500 bg-clip-text text-transparent dark:from-emerald-400 dark:via-cyan-400 dark:to-indigo-400">
              Thousands
            </span>
          </h2>

          <p
            className="text-slate-600 dark:text-white/50 max-w-2xl mx-auto text-base sm:text-lg"
            style={{ animation: "stepIn 500ms ease-out 200ms backwards" }}
          >
            Join our growing community of collectors and enthusiasts bidding on
            premium items every day.
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 lg:gap-5">
          {STATS.map((stat, index) => (
            <StatCard key={stat.key} stat={stat} index={index} />
          ))}
        </div>

        {/* Bottom stats bar */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-6 rounded-2xl border border-emerald-500/30 bg-emerald-50/50 p-5 dark:border-white/10 dark:bg-white/[0.02]">
          <div className="text-center">
            <div className="text-2xl font-black text-emerald-500 dark:text-emerald-400">
              99.8%
            </div>
            <div className="text-xs text-slate-600 dark:text-white/40">
              Success Rate
            </div>
          </div>
          <div className="h-8 w-px bg-slate-200 dark:bg-white/10" />
          <div className="text-center">
            <div className="text-2xl font-black text-cyan-500 dark:text-cyan-400">
              1.2M+
            </div>
            <div className="text-xs text-slate-600 dark:text-white/40">
              Bids Placed
            </div>
          </div>
          <div className="h-8 w-px bg-slate-200 dark:bg-white/10" />
          <div className="text-center">
            <div className="text-2xl font-black text-violet-500 dark:text-violet-400">
              500+
            </div>
            <div className="text-xs text-slate-600 dark:text-white/40">
              Daily Auctions
            </div>
          </div>
          <div className="h-8 w-px bg-slate-200 dark:bg-white/10" />
          <div className="text-center">
            <div className="flex items-center justify-center gap-1 text-2xl font-black text-amber-500 dark:text-amber-400">
              <TrendingUp className="h-5 w-5" />
              <span>32%</span>
            </div>
            <div className="text-xs text-slate-600 dark:text-white/40">
              Monthly Growth
            </div>
          </div>
        </div>
      </div>

      <style jsx global>{`
        @keyframes stepIn {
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
    </section>
  );
}
