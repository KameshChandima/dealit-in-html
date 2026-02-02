"use client";

import {
  Megaphone,
  ShieldCheck,
  Sparkles,
  Timer,
  X,
  Volume2,
  Radio,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

export type AuctioneerMessage = {
  id: string;
  type: "announcement" | "security" | "extension" | "highlight";
  title: string;
  text: string;
  timeLabel: string;
};

const DEFAULT_MESSAGES: AuctioneerMessage[] = [
  {
    id: "m1",
    type: "announcement",
    title: "Auctioneer",
    text: "Welcome! Live bidding is open — good luck collectors.",
    timeLabel: "just now",
  },
  {
    id: "m2",
    type: "extension",
    title: "Time Extension",
    text: "AUC-202 extended by 2 minutes due to last-second bids.",
    timeLabel: "1m ago",
  },
  {
    id: "m3",
    type: "security",
    title: "Verified Seller",
    text: "This lot is from a verified seller — secure payment enabled.",
    timeLabel: "4m ago",
  },
  {
    id: "m4",
    type: "highlight",
    title: "Hot Lot",
    text: "Panerai Submersible is trending — bids increasing fast.",
    timeLabel: "7m ago",
  },
];

function stylesFor(type: AuctioneerMessage["type"]) {
  if (type === "extension") {
    return {
      gradient: "from-amber-500 to-orange-500",
      bgLight: "bg-amber-500/10",
      bgDark: "dark:bg-amber-500/10",
      borderLight: "border-amber-500/30",
      borderDark: "dark:border-amber-500/30",
      textLight: "text-amber-600",
      textDark: "dark:text-amber-400",
      glowLight: "bg-amber-500/10",
      glowDark: "dark:bg-amber-500/20",
      icon: <Timer className="h-5 w-5" />,
    };
  }
  if (type === "security") {
    return {
      gradient: "from-emerald-500 to-green-500",
      bgLight: "bg-emerald-500/10",
      bgDark: "dark:bg-emerald-500/10",
      borderLight: "border-emerald-500/30",
      borderDark: "dark:border-emerald-500/30",
      textLight: "text-emerald-600",
      textDark: "dark:text-emerald-400",
      glowLight: "bg-emerald-500/10",
      glowDark: "dark:bg-emerald-500/20",
      icon: <ShieldCheck className="h-5 w-5" />,
    };
  }
  if (type === "highlight") {
    return {
      gradient: "from-violet-500 to-purple-500",
      bgLight: "bg-violet-500/10",
      bgDark: "dark:bg-violet-500/10",
      borderLight: "border-violet-500/30",
      borderDark: "dark:border-violet-500/30",
      textLight: "text-violet-600",
      textDark: "dark:text-violet-400",
      glowLight: "bg-violet-500/10",
      glowDark: "dark:bg-violet-500/20",
      icon: <Sparkles className="h-5 w-5" />,
    };
  }
  return {
    gradient: "from-cyan-500 to-blue-500",
    bgLight: "bg-cyan-500/10",
    bgDark: "dark:bg-cyan-500/10",
    borderLight: "border-cyan-500/30",
    borderDark: "dark:border-cyan-500/30",
    textLight: "text-cyan-600",
    textDark: "dark:text-cyan-400",
    glowLight: "bg-cyan-500/10",
    glowDark: "dark:bg-cyan-500/20",
    icon: <Megaphone className="h-5 w-5" />,
  };
}

export default function AuctioneerMessages({
  title = "Live Announcements",
  subtitle = "Official auctioneer & moderator updates",
  items = DEFAULT_MESSAGES,
  autoRotateMs = 5200,
  compact = false,
}: {
  title?: string;
  subtitle?: string;
  items?: AuctioneerMessage[];
  autoRotateMs?: number;
  compact?: boolean;
}) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [closed, setClosed] = useState(false);
  const timerRef = useRef<number | null>(null);

  const total = items.length;
  const current = useMemo(() => items[active], [items, active]);

  const prev = useCallback(
    () => setActive((p) => (p - 1 + total) % total),
    [total],
  );
  const next = useCallback(() => setActive((p) => (p + 1) % total), [total]);

  useEffect(() => {
    if (paused || total <= 1 || closed) return;
    timerRef.current = window.setInterval(() => {
      setActive((p) => (p + 1) % total);
    }, autoRotateMs);

    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      timerRef.current = null;
    };
  }, [paused, total, autoRotateMs, closed]);

  useEffect(() => {
    if (closed) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [total, closed, prev, next]);

  if (closed) return null;

  const s = stylesFor(current.type);

  return (
    <section
      className="relative overflow-hidden rounded-3xl border border-slate-200 bg-gradient-to-b from-slate-50 to-white transition-colors duration-300 dark:border-white/10 dark:from-[#0a0f1a] dark:to-[#060912]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Background effects */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className={`absolute -left-40 -top-40 h-[500px] w-[500px] rounded-full ${s.glowLight} ${s.glowDark} blur-[150px] transition-colors duration-700`}
        />
        <div className="absolute -right-40 -bottom-40 h-[500px] w-[500px] rounded-full bg-cyan-500/[0.05] blur-[150px] dark:bg-cyan-500/[0.08]" />
        <div className="absolute inset-0 bg-[linear-gradient(rgba(0,0,0,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(0,0,0,0.02)_1px,transparent_1px)] bg-[size:32px_32px] dark:bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)]" />
      </div>

      <div className={`relative ${compact ? "p-4 sm:p-5" : "p-5 sm:p-6"}`}>
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            {/* Live badge */}
            <div className="inline-flex items-center gap-2.5 rounded-full border border-rose-500/30 bg-rose-500/10 px-4 py-2">
              <span className="relative flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-rose-400 opacity-75" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-rose-500" />
              </span>
              <span className="text-xs font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400">
                Live Broadcast
              </span>
            </div>

            <h3 className="mt-4 text-xl font-black tracking-tight text-slate-900 transition-colors sm:text-2xl dark:text-white">
              {title}
            </h3>
            <p className="mt-1 text-sm text-slate-600 transition-colors dark:text-white/50">
              {subtitle}
            </p>
          </div>

          {/* Close button */}
          <button
            type="button"
            className="grid h-11 w-11 place-items-center rounded-xl border-2 border-slate-200 bg-slate-100 text-slate-600 transition-all hover:bg-slate-200 hover:text-slate-900 active:scale-95 dark:border-white/10 dark:bg-white/5 dark:text-white/60 dark:hover:bg-white/10 dark:hover:text-white"
            aria-label="Close announcements"
            onClick={() => setClosed(true)}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Message Card */}
        <div className="mt-5 overflow-hidden rounded-2xl border-2 border-slate-200 bg-white transition-colors dark:border-white/10 dark:bg-[#0c1220]">
          {/* Gradient top accent */}
          <div className={`h-1 w-full bg-gradient-to-r ${s.gradient}`} />

          <div className="p-4 sm:p-5">
            <div key={current.id} className="animate-[msgSlide_300ms_ease-out]">
              {/* Message header */}
              <div className="flex items-start gap-4">
                {/* Icon */}
                <div
                  className={`relative grid h-14 w-14 shrink-0 place-items-center rounded-xl bg-gradient-to-br ${s.gradient} shadow-lg`}
                >
                  <div className="text-white">{s.icon}</div>
                  {/* Pulse ring */}
                  <div
                    className={`absolute inset-0 rounded-xl bg-gradient-to-br ${s.gradient} animate-ping opacity-20`}
                  />
                </div>

                {/* Content */}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-base font-bold text-slate-900 transition-colors dark:text-white">
                      {current.title}
                    </span>
                    <span
                      className={`rounded-lg ${s.bgLight} ${s.bgDark} border ${s.borderLight} ${s.borderDark} px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${s.textLight} ${s.textDark}`}
                    >
                      {current.type}
                    </span>
                    <span className="ml-auto flex items-center gap-1.5 text-xs text-slate-800 transition-colors dark:text-white/40">
                      <Radio className="h-3.5 w-3.5" />
                      {current.timeLabel}
                    </span>
                  </div>

                  <p className="mt-3 text-sm leading-relaxed text-black-800 transition-colors sm:text-base dark:text-white/70">
                    {current.text}
                  </p>
                </div>
              </div>

              {/* Footer with navigation */}
              <div className="mt-5 flex items-center justify-between border-t border-slate-200 pt-4 transition-colors dark:border-white/10">
                {/* Dots */}
                <div className="flex items-center gap-2">
                  {items.map((_, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setActive(i)}
                      aria-label={`Go to message ${i + 1}`}
                      className={`h-2.5 rounded-full transition-all duration-300 ${
                        i === active
                          ? `w-8 bg-gradient-to-r ${s.gradient}`
                          : "w-2.5 bg-slate-300 hover:bg-slate-400 dark:bg-white/20 dark:hover:bg-white/40"
                      }`}
                    />
                  ))}
                </div>

                {/* Navigation buttons */}
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={prev}
                    className="grid h-9 w-9 place-items-center rounded-lg border border-slate-200 bg-slate-50 text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 dark:border-white/10 dark:bg-white/5 dark:text-white/60 dark:hover:bg-white/10 dark:hover:text-white"
                    aria-label="Previous"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={next}
                    className="grid h-9 w-9 place-items-center rounded-lg border border-slate-200 bg-slate-50 text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 dark:border-white/10 dark:bg-white/5 dark:text-white/60 dark:hover:bg-white/10 dark:hover:text-white"
                    aria-label="Next"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom hint */}
        <div className="mt-4 flex items-center justify-center gap-3 text-xs text-slate-400 transition-colors dark:text-white/30">
          <span className="flex items-center gap-1.5">
            <Volume2 className="h-3.5 w-3.5" />
            Hover to pause
          </span>
          <span className="h-1 w-1 rounded-full bg-slate-300 dark:bg-white/20" />
        </div>
      </div>

      <style jsx global>{`
        @keyframes msgSlide {
          from {
            opacity: 0;
            transform: translateX(20px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }
      `}</style>
    </section>
  );
}
