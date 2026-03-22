"use client";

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
import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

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
    avatar:
      "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=160&q=80",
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
    avatar:
      "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=160&q=80",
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
    avatar:
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=160&q=80",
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
    avatar:
      "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=160&q=80",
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
  compact = false,
}: {
  items?: Testimonial[];
  title?: string;
  subtitle?: string;
  compact?: boolean;
}) {
  const [active, setActive] = useState(0);
  const [hovering, setHovering] = useState(false);
  const [direction, setDirection] = useState<"left" | "right">("right");

  const touchStartX = useRef<number | null>(null);
  const touchDeltaX = useRef<number>(0);

  const total = items.length;
  const current = useMemo(() => items[active], [items, active]);

  const prev = useCallback(() => {
    setDirection("left");
    setActive((p) => (p - 1 + total) % total);
  }, [total]);

  const next = useCallback(() => {
    setDirection("right");
    setActive((p) => (p + 1) % total);
  }, [total]);

  useEffect(() => {
    if (hovering || total <= 1) return;
    const id = window.setInterval(() => next(), 6000);
    return () => window.clearInterval(id);
  }, [hovering, total, next]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [prev, next]);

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

  const stats = useMemo(
    () => ({
      totalReviews: items.length * 127,
      avgRating: (
        items.reduce((a, t) => a + t.rating, 0) / items.length
      ).toFixed(1),
      satisfaction: 98,
    }),
    [items],
  );

  return (
    <section
      className="w-full"
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
    >
      <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl border border-slate-200 bg-gradient-to-b from-white to-slate-50 text-slate-900 dark:border-white/10 dark:from-[#0a0f1a] dark:to-[#060912] dark:text-white transition-colors duration-300">
        {/* Background effects */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -left-40 -top-40 h-[500px] w-[500px] rounded-full bg-emerald-500/[0.06] blur-[150px] dark:bg-emerald-500/[0.07]" />
          <div className="absolute -right-40 top-0 h-[500px] w-[500px] rounded-full bg-violet-500/[0.06] blur-[150px] dark:bg-violet-500/[0.07]" />
          <div className="absolute -bottom-40 left-1/3 h-[500px] w-[500px] rounded-full bg-cyan-500/[0.04] blur-[150px] dark:bg-cyan-500/[0.05]" />
          <div className="absolute inset-0 bg-[linear-gradient(rgba(15,23,42,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(15,23,42,0.03)_1px,transparent_1px)] bg-[size:32px_32px] dark:bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)]" />
        </div>

        <div className={`relative ${compact ? "p-4 sm:p-5" : "p-5 sm:p-6"}`}>
          {/* Header */}
          <div className="flex flex-col gap-3 sm:gap-4">
            <div className="min-w-0">
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 sm:px-4 sm:py-2">
                <MessageSquareQuote className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-emerald-500 dark:text-emerald-400 shrink-0" />
                <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-emerald-500 dark:text-emerald-400 whitespace-nowrap">
                  Community Reviews
                </span>
              </div>

              <h3 className="mt-3 sm:mt-4 text-xl sm:text-2xl font-black tracking-tight text-slate-900 dark:text-white">
                {title}
              </h3>
              <p className="mt-1 sm:mt-2 text-sm text-slate-800 dark:text-white/60">
                {subtitle}
              </p>
            </div>

            {/* Mobile Stats Row - Horizontal scroll with proper constraints */}
            <div className="flex items-center gap-2.5 overflow-x-auto pb-1 scrollbar-hide -mx-1 px-1 md:mx-0 md:grid md:grid-cols-3 md:gap-3 md:overflow-visible md:px-0">
              <div className="shrink-0 flex items-center gap-2 px-3 py-2 rounded-xl bg-white border border-slate-200 shadow-sm dark:bg-white/5 dark:border-white/10">
                <Users className="h-4 w-4 text-slate-700 dark:text-white/60 shrink-0" />
                <div className="flex items-baseline gap-1 whitespace-nowrap">
                  <span className="text-base font-bold text-slate-900 dark:text-white">
                    {stats.totalReviews}+
                  </span>
                  <span className="text-xs text-slate-700 dark:text-white/50">
                    reviews
                  </span>
                </div>
              </div>
              <div className="shrink-0 flex items-center gap-2 px-3 py-2 rounded-xl bg-amber-500/10 border border-amber-500/30">
                <Star className="h-4 w-4 text-amber-600 dark:text-amber-400 fill-current shrink-0" />
                <div className="flex items-baseline gap-1 whitespace-nowrap">
                  <span className="text-base font-bold text-amber-800 dark:text-amber-400">
                    {stats.avgRating}
                  </span>
                  <span className="text-xs text-amber-700/70 dark:text-amber-400/70">
                    avg
                  </span>
                </div>
              </div>
              <div className="shrink-0 flex items-center gap-2 px-3 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/30">
                <Award className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <div className="flex items-baseline gap-1 whitespace-nowrap">
                  <span className="text-base font-bold text-emerald-700 dark:text-emerald-400">
                    {stats.satisfaction}%
                  </span>
                  <span className="text-xs text-emerald-700/70 dark:text-emerald-400/70">
                    happy
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Main Quote Card - Full width on mobile, grid on desktop */}
          <div className="mt-5 space-y-4 sm:space-y-5">
            <div
              className="relative overflow-hidden rounded-2xl border-2 border-slate-200 bg-white shadow-lg dark:border-white/10 dark:bg-[#0c1220] transition-colors"
              onTouchStart={onTouchStart}
              onTouchMove={onTouchMove}
              onTouchEnd={onTouchEnd}
            >
  {/* Quote background icon */}
  <div className="pointer-events-none absolute -right-4 -top-4 sm:-right-8 sm:-top-8 opacity-[0.05] dark:opacity-[0.07]">
    <Quote className="h-20 w-20 sm:h-32 sm:w-32 text-slate-900 dark:text-white" />
  </div>
  {/* Gradient accent */}
  <div className="absolute left-0 top-0 h-1 w-full bg-gradient-to-r from-emerald-500 via-cyan-500 to-violet-500" />
  <div className="relative p-4 sm:p-5">
    <div
      key={current.id}
      className={`animate-[${
        direction === "right" ? "slideInRight" : "slideInLeft"
      }_300ms_ease-out]`}
    >
      {/* Top row: Rating + Highlight - Better wrap */}
      <div className="flex flex-wrap items-center gap-2 sm:gap-3">
        <div className="flex items-center gap-1">
          {Array.from({ length: 5 }).map((_, i) => (
            <Star
              key={i}
              className={`h-4 w-4 sm:h-5 sm:w-5 ${
                i < clampRating(current.rating)
                  ? "fill-amber-500 text-amber-500 dark:fill-amber-400 dark:text-amber-400"
                  : "fill-slate-200 text-slate-200 dark:fill-white/10 dark:text-white/10"
              }`}
            />
          ))}
        </div>
        <span className="text-sm font-bold text-slate-900 dark:text-white">
          {clampRating(current.rating)}.0
        </span>
        {current.highlight && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-emerald-500/20 to-cyan-500/20 border border-emerald-500/30 px-2.5 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-400 whitespace-nowrap">
            <Sparkles className="h-3 w-3 shrink-0" />
            {current.highlight}
          </span>
        )}
      </div>
      {/* Quote text - Proper sizing for mobile readability */}
      <p className="mt-4 sm:mt-5 text-sm leading-relaxed sm:text-base text-slate-900 dark:text-white">
        &quot;{current.text}&quot;
      </p>
      {/* Author info - Better mobile layout */}
      <div className="mt-4 sm:mt-6 flex flex-wrap items-center gap-3">
        <div className="relative shrink-0">
          <div className="grid h-11 w-11 sm:h-12 sm:w-12 place-items-center overflow-hidden rounded-xl border-2 border-slate-200 bg-gradient-to-br from-slate-100 to-slate-50 dark:border-white/10 dark:from-white/10 dark:to-white/5">
            {current.avatar ? (
              <Image
                src={current.avatar}
                alt={current.name}
                fill
                className="object-cover"
              />
            ) : (
              <span className="text-sm font-black text-slate-900 dark:text-white">
                {initials(current.name)}
              </span>
            )}
          </div>
          {current.verified && (
            <div className="absolute -bottom-0.5 -right-0.5 grid h-5 w-5 place-items-center rounded-full bg-emerald-500 border-2 border-white dark:border-[#0c1220]">
              <Verified className="h-3 w-3 text-white" />
            </div>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="truncate text-sm sm:text-base font-bold text-slate-900 dark:text-white">
              {current.name}
            </span>
          </div>
          <div className="truncate text-xs sm:text-sm text-slate-600 dark:text-white/70">
            {current.role}
          </div>
        </div>
        {current.likes && (
          <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-rose-500/10 border border-rose-500/20 shrink-0">
            <Heart className="h-3.5 w-3.5 text-rose-500 fill-rose-500 dark:text-rose-400 dark:fill-rose-400" />
            <span className="text-xs sm:text-sm font-bold text-rose-600 dark:text-rose-400">
              {current.likes}
            </span>
          </div>
        )}
      </div>
    </div>
  </div>
  {/* Navigation - Mobile bottom bar */}
  <div className="flex items-center justify-between border-t border-slate-200 px-4 py-3 dark:border-white/10">
    <button
      type="button"
      onClick={prev}
      className="grid h-9 w-9 place-items-center rounded-xl border border-slate-200 bg-slate-50 text-slate-700 active:scale-95 transition-all hover:bg-slate-100 hover:text-slate-900 dark:border-white/10 dark:bg-white/5 dark:text-white/70 dark:hover:bg-white/10 dark:hover:text-white"
      aria-label="Previous"
    >
      <ChevronLeft className="h-5 w-5" />
    </button>
    {/* Dots */}
    <div className="flex items-center gap-2">
      {items.map((_, i) => (
        <button
          key={i}
          onClick={() => setActive(i)}
          className={`h-2 rounded-full transition-all duration-300 ${
            i === active
              ? "w-8 bg-emerald-500 dark:bg-emerald-400"
              : "w-2 bg-slate-300 hover:bg-slate-400 dark:bg-white/20 dark:hover:bg-white/40"
          }`}
          aria-label={`Go to ${i + 1}`}
        />
      ))}
    </div>
    <button
      type="button"
      onClick={next}
      className="grid h-9 w-9 place-items-center rounded-xl border border-slate-200 bg-slate-50 text-slate-700 active:scale-95 transition-all hover:bg-slate-100 hover:text-slate-900 dark:border-white/10 dark:bg-white/5 dark:text-white/70 dark:hover:bg-white/10 dark:hover:text-white"
      aria-label="Next"
    >
      <ChevronRight className="h-5 w-5" />
    </button>
  </div>
</div>

            {/* Reviews List - Full width on mobile, constrained scroll */}
            <div className="rounded-2xl border-2 border-slate-200 bg-white p-3 sm:p-4 shadow-sm dark:border-white/10 dark:bg-[#0c1220] transition-colors">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className="grid h-7 w-7 place-items-center rounded-lg bg-violet-500/20">
                    <Award className="h-3.5 w-3.5 text-violet-600 dark:text-violet-400" />
                  </div>
                  <span className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                    Top Reviews
                  </span>
                </div>
              </div>

              {/* Horizontal scroll container - Proper width constraints */}
              <div className="overflow-hidden sm:overflow-x-auto -mx-3 px-3 md:mx-0 md:overflow-visible md:px-0">
                <div className="flex gap-2.5 pb-2 snap-x snap-mandatory scrollbar-hide min-w-0 sm:min-w-max md:grid md:min-w-0 md:grid-cols-2 lg:flex lg:min-w-max">
                  {items.map((t, idx) => {
                    const isActive = idx === active;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setActive(idx)}
                        className={`snap-start shrink-0 w-full sm:w-[170px] md:w-auto rounded-xl p-3 text-left transition-all duration-200 ${
                          isActive
                            ? "bg-emerald-500/15 border-2 border-emerald-500/40 shadow-sm"
                            : "bg-slate-50 border-2 border-slate-200 shadow-sm hover:border-slate-300 dark:bg-white/[0.03] dark:border-white/10 dark:hover:border-white/20"
                        } ${isActive ? "block" : "hidden sm:block"}`}
                      >
                        <div className="flex items-center gap-2">
                          <div className="relative shrink-0">
                            <div className="grid h-9 w-9 place-items-center overflow-hidden rounded-lg border border-slate-200 bg-slate-50 dark:border-white/10 dark:bg-white/5">
                              {t.avatar ? (
                                <Image
                                  src={t.avatar}
                                  alt={t.name}
                                  fill
                                  className="object-cover"
                                />
                              ) : (
                                <span className="text-xs font-bold text-slate-700 dark:text-white/70">
                                  {initials(t.name)}
                                </span>
                              )}
                            </div>
                            {t.verified && (
                              <div className="absolute -bottom-0.5 -right-0.5 grid h-3.5 w-3.5 place-items-center rounded-full bg-emerald-500 border border-white dark:border-slate-900">
                                <Verified className="h-2 w-2 text-white" />
                              </div>
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div
                              className={`truncate text-xs font-bold ${
                                isActive
                                  ? "text-slate-900 dark:text-white"
                                  : "text-slate-900 dark:text-white/85"
                              }`}
                            >
                              {t.name}
                            </div>
                            <div className="truncate text-[10px] text-slate-700 dark:text-white/50">
                              {t.role.split("•")[0]?.trim()}
                            </div>
                          </div>
                        </div>

                        <div className="mt-2.5 flex items-center justify-between">
                          <div className="flex items-center gap-0.5">
                            {Array.from({ length: 5 }).map((_, i) => (
                              <Star
                                key={i}
                                className={`h-3 w-3 ${
                                  i < clampRating(t.rating)
                                    ? "fill-amber-500 text-amber-500 dark:fill-amber-400 dark:text-amber-400"
                                    : "fill-slate-200 text-slate-200 dark:fill-white/10 dark:text-white/10"
                                }`}
                              />
                            ))}
                          </div>
                          {t.highlight && (
                            <span
                              className={`text-[9px] font-bold px-1.5 py-0.5 rounded-md whitespace-nowrap ${
                                isActive
                                  ? "bg-emerald-500/20 text-emerald-700 dark:text-emerald-400"
                                  : "bg-slate-200 text-slate-700 dark:bg-white/10 dark:text-white/60"
                              }`}
                            >
                              {t.highlight}
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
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
