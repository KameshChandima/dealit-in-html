"use client";

import { BadgeCheck, Gavel, Trophy, ArrowRight, Play, CheckCircle2 } from "lucide-react";
import { scrollToSectionById } from "@/lib/scroll";
import { isLoggedIn } from "@/lib/api";
import { useEffect, useState } from "react";

type Step = {
    n: string;
    title: string;
    desc: string;
    icon: React.ReactNode;
    accent: "emerald" | "cyan" | "violet";
    chip: string;
    features: string[];
};

const STEPS: Step[] = [
    {
        n: "01",
        title: "Verify Your Account",
        desc: "Create an account, confirm your email, and complete verification to unlock bidding privileges.",
        icon: <BadgeCheck className="h-6 w-6" />,
        accent: "emerald",
        chip: "Secure Access",
        features: ["Email verification", "ID check", "Instant approval"],
    },
    {
        n: "02",
        title: "Place Your Bid",
        desc: "Bid instantly with auto-increments. You'll always see the minimum next bid clearly displayed.",
        icon: <Gavel className="h-6 w-6" />,
        accent: "cyan",
        chip: "Live Updates",
        features: ["Real-time bidding", "Auto-increment", "Bid history"],
    },
    {
        n: "03",
        title: "Win & Collect",
        desc: "If you win, complete payment within the window. Delivery is tracked and insured end-to-end.",
        icon: <Trophy className="h-6 w-6" />,
        accent: "violet",
        chip: "Trusted Checkout",
        features: ["Secure payment", "Tracked delivery", "Buyer protection"],
    },
];

function getStyles(accent: Step["accent"]) {
    const styles = {
        emerald: {
            gradient: "from-emerald-500 to-green-500",
            bg: "bg-emerald-500/10",
            border: "border-emerald-500/30",
            text: "text-emerald-400",
            glow: "shadow-[0_0_40px_rgba(16,185,129,0.15)]",
            ring: "ring-emerald-500/30",
            line: "from-emerald-500 to-cyan-500",
        },
        cyan: {
            gradient: "from-cyan-500 to-blue-500",
            bg: "bg-cyan-500/10",
            border: "border-cyan-500/30",
            text: "text-cyan-400",
            glow: "shadow-[0_0_40px_rgba(6,182,212,0.15)]",
            ring: "ring-cyan-500/30",
            line: "from-cyan-500 to-violet-500",
        },
        violet: {
            gradient: "from-violet-500 to-purple-500",
            bg: "bg-violet-500/10",
            border: "border-violet-500/30",
            text: "text-violet-400",
            glow: "shadow-[0_0_40px_rgba(139,92,246,0.15)]",
            ring: "ring-violet-500/30",
            line: "from-violet-500 to-emerald-500",
        },
    };
    return styles[accent];
}

export default function HowBiddingWorks() {
    const [authed, setAuthed] = useState(false);

    useEffect(() => {
        if (typeof window === "undefined") return;
        const syncAuth = () => setAuthed(isLoggedIn());
        const id = window.setTimeout(syncAuth, 0);
        window.addEventListener("auth-changed", syncAuth);
        window.addEventListener("storage", syncAuth);
        return () => {
            window.clearTimeout(id);
            window.removeEventListener("auth-changed", syncAuth);
            window.removeEventListener("storage", syncAuth);
        };
    }, []);

    const openSignup = () => {
        if (typeof window === "undefined") return;
        if (window.location.pathname === "/landing") {
            window.dispatchEvent(
                new CustomEvent("open-auth-modal", { detail: { mode: "signup" } }),
            );
            return;
        }
        window.location.assign("/landing?auth=signup");
    };

    return (
        <section className="relative overflow-hidden rounded-3xl border border-slate-200 bg-gradient-to-b from-white to-slate-50 text-slate-900 dark:border-white/10 dark:from-[#0a0f1a] dark:to-[#060912] dark:text-white transition-colors duration-300">
            {/* Background effects */}
            <div className="pointer-events-none absolute inset-0 overflow-hidden">
                <div className="absolute -left-40 -top-40 h-[500px] w-[500px] rounded-full bg-emerald-500/[0.06] blur-[150px] dark:bg-emerald-500/[0.07]" />
                <div className="absolute -right-40 top-20 h-[500px] w-[500px] rounded-full bg-violet-500/[0.06] blur-[150px] dark:bg-violet-500/[0.07]" />
                <div className="absolute -bottom-40 left-1/3 h-[500px] w-[500px] rounded-full bg-cyan-500/[0.04] blur-[150px] dark:bg-cyan-500/[0.05]" />
                <div className="absolute inset-0 bg-[linear-gradient(rgba(15,23,42,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(15,23,42,0.03)_1px,transparent_1px)] bg-[size:32px_32px] dark:bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)]" />
            </div>

            <div className="relative p-5 sm:p-7 lg:p-8">
                {/* Header */}
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                    <div className="min-w-0">
                        <div className="inline-flex items-center gap-2.5 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-4 py-2">
                            <Play className="h-4 w-4 text-cyan-500 dark:text-cyan-400" />
                            <span className="text-xs font-bold uppercase tracking-wider text-cyan-500 dark:text-cyan-400">
                                Getting Started
                            </span>
                        </div>

                        <h3 className="mt-4 text-2xl font-black tracking-tight text-slate-900 sm:text-3xl dark:text-white">
                            How Bidding Works
                        </h3>
                        <p className="mt-2 max-w-xl text-base text-slate-600 dark:text-white/50">
                            Three simple steps to start bidding with confidence and win premium lots.
                        </p>
                    </div>

                    {/* CTA Buttons */}
                    <div className="flex flex-col gap-3 sm:flex-row lg:shrink-0">
                        {!authed && (
                            <button
                                type="button"
                                onClick={openSignup}
                                className="group relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-2xl px-5 py-3 font-bold text-white shadow-lg transition-all hover:scale-[1.02] active:scale-[0.98]"
                            >
                                <div className="absolute inset-0 bg-gradient-to-r from-emerald-500 to-cyan-500" />
                                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
                                <span className="relative">Create Account</span>
                                <ArrowRight className="relative h-4 w-4 transition-transform group-hover:translate-x-1" />
                            </button>
                        )}

                        <button
                            type="button"
                            onClick={() => {
                                scrollToSectionById("live-lots");
                            }}
                            className="inline-flex items-center justify-center gap-2 rounded-2xl border-2 border-slate-200 bg-white px-5 py-3 font-semibold text-slate-700 transition hover:bg-slate-50 hover:border-slate-300 hover:text-slate-900 dark:border-white/10 dark:bg-white/5 dark:text-white/80 dark:hover:bg-white/10"
                        >
                            Browse Auctions
                        </button>
                    </div>
                </div>

                {/* Steps with Timeline */}
                <div className="relative mt-10">
                    {/* Desktop Timeline Connector */}
                    <div className="pointer-events-none absolute left-0 right-0 top-[60px] hidden lg:block">
                        <div className="mx-auto h-1 w-[75%] rounded-full bg-gradient-to-r from-emerald-500/20 via-cyan-500/20 to-violet-500/20" />
                        {/* Animated gradient overlay */}
                        <div className="absolute inset-0 mx-auto h-1 w-[75%] rounded-full bg-gradient-to-r from-emerald-500 via-cyan-500 to-violet-500 opacity-40" />
                    </div>

                    {/* Step Cards */}
                    <div className="grid gap-5 lg:grid-cols-3">
                        {STEPS.map((step, idx) => (
                            <StepCard key={step.n} step={step} index={idx} />
                        ))}
                    </div>
                </div>

                {/* Bottom stats */}
                <div className="mt-8 flex flex-wrap items-center justify-center gap-6 rounded-2xl border border-cyan-400 bg-cyan-50/50 p-5 dark:border-white/10 dark:bg-white/[0.02]">
                    <div className="text-center">
                        <div className="text-2xl font-black text-emerald-400 dark:text-emerald-400">2min</div>
                        <div className="text-xs text-gray-500 dark:text-white/40">Avg. Setup Time</div>
                    </div>
                    <div className="h-8 w-px bg-gray-200 dark:bg-white/10" />
                        <div className="text-center">
                        <div className="text-2xl font-black text-yellow-500 dark:text-emerald-400">99.9%</div>
                    <div className="text-xs text-gray-500 dark:text-white/40">Uptime</div>
                    </div>
                    <div className="h-8 w-px bg-gray-200 dark:bg-white/10" />
                        <div className="text-center">
                        <div className="text-2xl font-black text-cyan-400 dark:text-cyan-400">24/7</div>
                    <div className="text-xs text-gray-500 dark:text-white/40">Support</div>
                    </div>
                    <div className="h-8 w-px bg-gray-200 dark:bg-white/10" />
                        <div className="text-center">
                        <div className="text-2xl font-black text-violet-400 dark:text-violet-400">100%</div>
                        <div className="text-xs text-gray-500 dark:text-white/40">Secure</div>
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

function StepCard({ step, index }: { step: Step; index: number }) {
    const s = getStyles(step.accent);

    return (
        <div
            className={`group relative overflow-hidden rounded-2xl border-2 border-slate-200 bg-white shadow-sm transition-all duration-300 hover:border-slate-300 hover:shadow-md dark:border-white/10 dark:bg-[#0c1220] dark:hover:border-white/20 ${s.glow}`}
            style={{ animation: `stepIn 500ms ease-out ${index * 100}ms both` }}
        >
            {/* Top gradient accent */}
            <div className={`h-1.5 w-full bg-gradient-to-r ${s.gradient}`} />

            {/* Hover glow effect */}
            <div className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                <div className={`absolute -left-10 -top-10 h-40 w-40 rounded-full ${s.bg} blur-3xl`} />
                <div className={`absolute -right-10 -bottom-10 h-40 w-40 rounded-full ${s.bg} blur-3xl`} />
            </div>

            {/* Shimmer */}
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity">
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
            </div>

            <div className="relative p-5 sm:p-6">
                {/* Header */}
                <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-4">
                        {/* Step number badge */}
                        <div className="relative">
                            <div className={`grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br ${s.gradient} shadow-lg transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3`}>
                                <div className="text-white">{step.icon}</div>
                            </div>
                            {/* Step number */}
                            <div className={`absolute -bottom-2 -right-2 grid h-7 w-7 place-items-center rounded-full bg-white border-2 ${s.border} dark:bg-[#0c1220]`}>
                                <span className={`text-xs font-black ${s.text}`}>{step.n}</span>
                            </div>
                        </div>

                        <div>
                            <span className={`text-[10px] font-bold uppercase tracking-wider ${s.text}`}>
                                Step {step.n}
                            </span>
                            <h4 className="mt-0.5 text-lg font-bold text-slate-900 dark:text-white">{step.title}</h4>
                        </div>
                    </div>

                    {/* Badge */}
                    <span className={`shrink-0 rounded-full ${s.bg} border ${s.border} px-3 py-1.5 text-[10px] font-bold ${s.text}`}>
                        {step.chip}
                    </span>
                </div>

                {/* Description */}
                <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-white/60">
                    {step.desc}
                </p>

                {/* Features list */}
                <div className="mt-4 space-y-2">
                    {step.features.map((feature, i) => (
                        <div key={i} className="flex items-center gap-2 text-sm text-slate-600 dark:text-white/50">
                            <CheckCircle2 className={`h-4 w-4 ${s.text}`} />
                            <span>{feature}</span>
                        </div>
                    ))}
                </div>

                {/* Progress indicator */}
                <div className="relative mt-5">
                    <div className="h-1.5 w-full rounded-full bg-white/10" />
                    <div
                        className={`absolute top-0 h-1.5 rounded-full bg-gradient-to-r ${s.gradient} transition-all duration-500 group-hover:w-full`}
                        style={{ width: `${33 * (index + 1)}%` }}
                    />
                </div>

                {/* Bottom connector dot */}
                <div className="mt-4 flex items-center gap-2">
                    <span className={`h-2.5 w-2.5 rounded-full bg-gradient-to-r ${s.gradient}`} />
                    <span className="text-xs text-gray-500 dark:text-white/40">Fast, clear, and secure</span>
                </div>
            </div>
        </div>
    );
}
