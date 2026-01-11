"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import {
    ArrowRight,
    BadgeCheck,
    Gavel,
    Trophy,
    Sparkles,
    Zap,
    Shield,
    Clock,
    ChevronRight,
} from "lucide-react";

type Props = {
    title?: string;
    subtitle?: string;
    primaryHref?: string;
    primaryLabel?: string;
    secondaryHref?: string;
    secondaryLabel?: string;
    stickyOnDesktop?: boolean;
};

export default function CallToActionBanner({
    title = "Start Bidding Today",
    subtitle = "Join live auctions, place quick bids, and win verified premium lots with secure payment and delivery.",
    primaryHref = "/signup",
    primaryLabel = "Verify & Start",
    secondaryHref = "/auctions",
    secondaryLabel = "Explore Auctions",
    stickyOnDesktop = true,
}: Props) {
    const wrapRef = useRef<HTMLDivElement>(null);
    const [inView, setInView] = useState(false);

    useEffect(() => {
        const el = wrapRef.current;
        if (!el) return;

        const io = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) setInView(true);
            },
            { threshold: 0.22 }
        );

        io.observe(el);
        return () => io.disconnect();
    }, []);

    const stickyClass = stickyOnDesktop ? "lg:sticky lg:bottom-4" : "";

    return (
        <div ref={wrapRef} className={`relative ${stickyClass}`}>
            <div
                className={`relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-b from-[#0a0f1a] to-[#060912] shadow-[0_30px_120px_rgba(0,0,0,0.6)] ${
                    inView ? "animate-[ctaIn_500ms_cubic-bezier(0.16,1,0.3,1)_both]" : "opacity-0 translate-y-2"
                }`}
            >
                {/* Background effects */}
                <div className="pointer-events-none absolute inset-0 overflow-hidden">
                    <div className="absolute -left-40 -top-40 h-[600px] w-[600px] rounded-full bg-emerald-500/[0.08] blur-[180px]" />
                    <div className="absolute -right-40 -bottom-40 h-[600px] w-[600px] rounded-full bg-cyan-500/[0.08] blur-[180px]" />
                    <div className="absolute right-1/4 -top-20 h-[400px] w-[400px] rounded-full bg-violet-500/[0.06] blur-[150px]" />
                    <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:40px_40px]" />
                </div>

                <div className="relative p-5 sm:p-7 lg:p-8">
                    {/* Header */}
                    <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                        <div className="min-w-0 flex-1">
                            {/* Badge */}
                            <div className="inline-flex items-center gap-2.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-4 py-2">
                                <Sparkles className="h-4 w-4 text-emerald-400" />
                                <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                                    Get Started in Seconds
                                </span>
                            </div>

                            <h3 className="mt-4 text-2xl font-black tracking-tight text-white sm:text-3xl lg:text-4xl">
                                {title}
                            </h3>
                            <p className="mt-2 max-w-2xl text-base text-white/50 sm:text-lg">
                                {subtitle}
                            </p>
                        </div>

                        {/* CTA Buttons */}
                        <div className="flex flex-col gap-3 sm:flex-row lg:shrink-0">
                            <Link
                                href={primaryHref}
                                className="group relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-2xl px-6 py-4 text-base font-bold text-white shadow-lg transition-all duration-300 hover:scale-[1.02] active:scale-[0.98]"
                            >
                                {/* Gradient background */}
                                <div className="absolute inset-0 bg-gradient-to-r from-emerald-500 via-emerald-400 to-cyan-500" />
                                {/* Shimmer */}
                                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/25 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
                                <BadgeCheck className="relative h-5 w-5" />
                                <span className="relative">{primaryLabel}</span>
                                <ArrowRight className="relative h-5 w-5 transition-transform group-hover:translate-x-1" />
                            </Link>

                            <Link
                                href={secondaryHref}
                                className="group inline-flex items-center justify-center gap-2 rounded-2xl border-2 border-white/10 bg-white/5 px-6 py-4 text-base font-semibold text-white/85 transition-all hover:bg-white/10 hover:border-white/20 active:scale-[0.98]"
                            >
                                <Gavel className="h-5 w-5" />
                                {secondaryLabel}
                                <ChevronRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
                            </Link>
                        </div>
                    </div>

                    {/* Steps Section */}
                    <div className="mt-8">
                        <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center gap-2">
                                <Zap className="h-4 w-4 text-amber-400" />
                                <span className="text-sm font-bold text-white">Quick Start</span>
                                <span className="text-sm text-white/40">• 3 simple steps</span>
                            </div>
                        </div>

                        {/* Step Cards */}
                        <div className="grid gap-4 sm:grid-cols-3">
                            <StepCard
                                step="01"
                                icon={<BadgeCheck className="h-5 w-5" />}
                                title="Verify"
                                description="Instant account verification"
                                accent="emerald"
                            />
                            <StepCard
                                step="02"
                                icon={<Gavel className="h-5 w-5" />}
                                title="Bid"
                                description="Quick increments & live timer"
                                accent="cyan"
                            />
                            <StepCard
                                step="03"
                                icon={<Trophy className="h-5 w-5" />}
                                title="Win"
                                description="Secure payment & delivery"
                                accent="violet"
                            />
                        </div>
                    </div>

                    {/* Trust indicators */}
                    <div className="mt-6 flex flex-wrap items-center justify-center gap-4 border-t border-white/10 pt-6">
                        <div className="flex items-center gap-2 text-sm text-white/40">
                            <Shield className="h-4 w-4 text-emerald-400" />
                            <span>Secure Payments</span>
                        </div>
                        <div className="h-1 w-1 rounded-full bg-white/20" />
                        <div className="flex items-center gap-2 text-sm text-white/40">
                            <BadgeCheck className="h-4 w-4 text-cyan-400" />
                            <span>Verified Sellers</span>
                        </div>
                        <div className="h-1 w-1 rounded-full bg-white/20" />
                        <div className="flex items-center gap-2 text-sm text-white/40">
                            <Clock className="h-4 w-4 text-violet-400" />
                            <span>24/7 Support</span>
                        </div>
                    </div>
                </div>

                <style jsx global>{`
                    @keyframes ctaIn {
                        from {
                            opacity: 0;
                            transform: translateY(20px) scale(0.98);
                        }
                        to {
                            opacity: 1;
                            transform: translateY(0) scale(1);
                        }
                    }
                `}</style>
            </div>
        </div>
    );
}

function StepCard({
    step,
    icon,
    title,
    description,
    accent,
}: {
    step: string;
    icon: React.ReactNode;
    title: string;
    description: string;
    accent: "emerald" | "cyan" | "violet";
}) {
    const styles = {
        emerald: {
            gradient: "from-emerald-500 to-green-500",
            bg: "bg-emerald-500/10",
            border: "border-emerald-500/30",
            text: "text-emerald-400",
            glow: "group-hover:shadow-[0_0_30px_rgba(16,185,129,0.2)]",
        },
        cyan: {
            gradient: "from-cyan-500 to-blue-500",
            bg: "bg-cyan-500/10",
            border: "border-cyan-500/30",
            text: "text-cyan-400",
            glow: "group-hover:shadow-[0_0_30px_rgba(6,182,212,0.2)]",
        },
        violet: {
            gradient: "from-violet-500 to-purple-500",
            bg: "bg-violet-500/10",
            border: "border-violet-500/30",
            text: "text-violet-400",
            glow: "group-hover:shadow-[0_0_30px_rgba(139,92,246,0.2)]",
        },
    }[accent];

    return (
        <div
            className={`group relative overflow-hidden rounded-2xl border-2 border-white/10 bg-[#0c1220] p-5 transition-all duration-300 hover:border-white/20 ${styles.glow}`}
        >
            {/* Hover glow */}
            <div className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                <div className={`absolute -right-10 -top-10 h-32 w-32 rounded-full ${styles.bg} blur-2xl`} />
            </div>

            {/* Shimmer */}
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
            </div>

            <div className="relative flex items-start gap-4">
                {/* Icon */}
                <div className={`grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-gradient-to-br ${styles.gradient} shadow-lg transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3`}>
                    <div className="text-white">{icon}</div>
                </div>

                <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                        <span className={`text-[10px] font-bold uppercase tracking-wider ${styles.text}`}>
                            Step {step}
                        </span>
                    </div>
                    <h4 className="mt-1 text-lg font-bold text-white">{title}</h4>
                    <p className="mt-1 text-sm text-white/50">{description}</p>
                </div>
            </div>

            {/* Progress bar */}
            <div className="relative mt-4">
                <div className="h-1 w-full rounded-full bg-white/10" />
                <div
                    className={`absolute top-0 h-1 w-0 rounded-full bg-gradient-to-r ${styles.gradient} transition-all duration-500 group-hover:w-full`}
                />
            </div>
        </div>
    );
}
