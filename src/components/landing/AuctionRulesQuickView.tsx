"use client";

import { useMemo, useState, useEffect } from "react";
import { createPortal } from "react-dom";
import {
    TimerReset,
    CreditCard,
    Truck,
    ShieldCheck,
    X,
    ArrowRight,
    CheckCircle2,
    Scale,
    FileText,
    HelpCircle,
    ChevronRight,
} from "lucide-react";

type RuleCard = {
    icon: React.ReactNode;
    title: string;
    bullets: string[];
    badge: string;
    accent: "amber" | "emerald" | "cyan";
};

function getStyles(accent: RuleCard["accent"]) {
    const styles = {
        amber: {
            gradient: "from-amber-500 to-orange-500",
            bg: "bg-amber-500/10",
            border: "border-amber-500/30",
            text: "text-amber-400",
            glow: "group-hover:shadow-[0_0_30px_rgba(245,158,11,0.15)]",
        },
        emerald: {
            gradient: "from-emerald-500 to-green-500",
            bg: "bg-emerald-500/10",
            border: "border-emerald-500/30",
            text: "text-emerald-400",
            glow: "group-hover:shadow-[0_0_30px_rgba(16,185,129,0.15)]",
        },
        cyan: {
            gradient: "from-cyan-500 to-blue-500",
            bg: "bg-cyan-500/10",
            border: "border-cyan-500/30",
            text: "text-cyan-400",
            glow: "group-hover:shadow-[0_0_30px_rgba(6,182,212,0.15)]",
        },
    };
    return styles[accent];
}

export default function AuctionRulesQuickView({
    title = "Auction Rules",
    subtitle = "Clear rules prevent disputes — and make bidding feel trustworthy.",
}: {
    title?: string;
    subtitle?: string;
}) {
    const [open, setOpen] = useState(false);
    const [mounted] = useState(() => typeof window !== "undefined");

    // Close on escape
    useEffect(() => {
        if (!open) return;
        const handleEscape = (e: KeyboardEvent) => {
            if (e.key === "Escape") setOpen(false);
        };
        window.addEventListener("keydown", handleEscape);
        return () => window.removeEventListener("keydown", handleEscape);
    }, [open]);

    const cards: RuleCard[] = useMemo(
        () => [
            {
                icon: <TimerReset className="h-6 w-6" />,
                title: "Extension Rules",
                badge: "Anti-Sniping",
                accent: "amber",
                bullets: [
                    "If a bid is placed in the final 2 minutes, the auction extends by 2 minutes.",
                    "Extensions repeat until no bids are placed within the last 2 minutes.",
                    '"Ending soon" lots are highlighted automatically for visibility.',
                ],
            },
            {
                icon: <CreditCard className="h-6 w-6" />,
                title: "Payment Window",
                badge: "Fast Checkout",
                accent: "emerald",
                bullets: [
                    "Winners must complete payment within 24 hours of winning.",
                    "Deposit holds may apply for high-value lots over 1M LKR.",
                    "Unpaid wins may be relisted and account limits applied.",
                ],
            },
            {
                icon: <Truck className="h-6 w-6" />,
                title: "Delivery Terms",
                badge: "Tracked & Insured",
                accent: "cyan",
                bullets: [
                    "Delivery arranged within 2–4 business days after payment confirmation.",
                    "High-value items ship fully insured with real-time tracking.",
                    "Pickup options available for selected lots at partner locations.",
                ],
            },
        ],
        []
    );

    return (
        <>
            {/* Main Section */}
            <section className="relative overflow-hidden rounded-3xl border border-slate-200 bg-gradient-to-b from-white to-slate-50 text-slate-900 dark:border-white/10 dark:from-[#0a0f1a] dark:to-[#060912] dark:text-white transition-colors duration-300">
                {/* Background effects */}
                <div className="pointer-events-none absolute inset-0 overflow-hidden">
                    <div className="absolute -left-40 -top-40 h-[500px] w-[500px] rounded-full bg-amber-500/[0.05] blur-[150px] dark:bg-amber-500/[0.06]" />
                    <div className="absolute -right-40 top-0 h-[500px] w-[500px] rounded-full bg-emerald-500/[0.05] blur-[150px] dark:bg-emerald-500/[0.06]" />
                    <div className="absolute -bottom-40 left-1/3 h-[500px] w-[500px] rounded-full bg-cyan-500/[0.04] blur-[150px] dark:bg-cyan-500/[0.05]" />
                    <div className="absolute inset-0 bg-[linear-gradient(rgba(15,23,42,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(15,23,42,0.03)_1px,transparent_1px)] bg-[size:32px_32px] dark:bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)]" />
                </div>

                <div className="relative p-5 sm:p-6 lg:p-8">
                    {/* Header */}
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                        <div className="min-w-0">
                            <div className="inline-flex items-center gap-2.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-4 py-2">
                                <ShieldCheck className="h-4 w-4 text-emerald-500 dark:text-emerald-400" />
                                <span className="text-xs font-bold uppercase tracking-wider text-emerald-500 dark:text-emerald-400">
                                    Transparent Rules
                                </span>
                            </div>

                            <h3 className="mt-4 text-2xl font-black tracking-tight text-slate-900 sm:text-3xl dark:text-white">
                                {title}
                            </h3>
                            <p className="mt-2 max-w-xl text-base text-slate-600 dark:text-white/50">{subtitle}</p>
                        </div>

                        {/* CTA Button */}
                        <button
                            type="button"
                            onClick={() => setOpen(true)}
                            className="group inline-flex items-center justify-center gap-2 rounded-2xl border-2 border-slate-200 bg-white px-5 py-3 font-semibold text-slate-700 transition-all hover:bg-slate-50 hover:border-slate-300 hover:text-slate-900 active:scale-[0.98] dark:border-white/10 dark:bg-white/5 dark:text-white/85 dark:hover:bg-white/10 dark:hover:border-white/20"
                        >
                            <FileText className="h-5 w-5" />
                            View Full Rules
                            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                        </button>
                    </div>

                    {/* Rule Cards */}
                    <div className="mt-6 grid gap-4 md:grid-cols-3">
                        {cards.map((card, i) => (
                            <RuleCardComponent key={i} card={card} index={i} />
                        ))}
                    </div>

                    {/* Bottom tip */}
                    <div className="mt-6 flex items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-5 py-4 dark:border-white/10 dark:bg-white/[0.02]">
                        <HelpCircle className="h-5 w-5 text-slate-500 dark:text-white/40" />
                        <span className="text-sm text-slate-600 dark:text-white/40">
                            Have questions? Contact support or check our detailed FAQ section.
                        </span>
                        <ChevronRight className="h-4 w-4 text-slate-400 dark:text-white/30" />
                    </div>
                </div>
            </section>

            {/* Modal */}
            {mounted && open &&
                createPortal(
                    <div
                        className="fixed inset-0 z-[9999] grid place-items-center bg-black/60 p-4 backdrop-blur-md animate-[fadeIn_150ms_ease-out] dark:bg-black/80"
                        onClick={() => setOpen(false)}
                        role="dialog"
                        aria-modal="true"
                    >
                        <div
                            className="relative w-full max-w-5xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-[0_50px_200px_rgba(15,23,42,0.15)] animate-[modalIn_200ms_ease-out] dark:border-white/10 dark:bg-[#080c14] dark:shadow-[0_50px_200px_rgba(0,0,0,0.9)] transition-colors duration-300"
                            onClick={(e) => e.stopPropagation()}
                        >
                            {/* Background effects */}
                            <div className="pointer-events-none absolute inset-0 overflow-hidden">
                                <div className="absolute -left-40 -top-40 h-[400px] w-[400px] rounded-full bg-amber-500/[0.08] blur-[150px]" />
                                <div className="absolute -right-40 top-0 h-[400px] w-[400px] rounded-full bg-emerald-500/[0.08] blur-[150px]" />
                                <div className="absolute -bottom-40 left-1/3 h-[400px] w-[400px] rounded-full bg-cyan-500/[0.06] blur-[150px]" />
                            </div>

                            {/* Header */}
                            <div className="relative flex items-center justify-between gap-4 border-b border-slate-200 px-6 py-5 dark:border-white/10">
                                <div className="min-w-0">
                                    <div className="flex items-center gap-3">
                                        <div className="grid h-12 w-12 place-items-center rounded-xl bg-gradient-to-br from-emerald-500/20 to-cyan-500/20 border border-emerald-500/30">
                                            <Scale className="h-6 w-6 text-emerald-500 dark:text-emerald-400" />
                                        </div>
                                        <div>
                                            <h4 className="text-xl font-black text-slate-900 dark:text-white">Platform Rules & Buyer Protection</h4>
                                            <p className="text-sm text-slate-600 dark:text-white/50">Clear terms for extensions, payments, delivery & disputes</p>
                                        </div>
                                    </div>
                                </div>

                                <button
                                    className="grid h-12 w-12 shrink-0 place-items-center rounded-xl border-2 border-slate-200 bg-slate-50 text-slate-600 transition-all hover:bg-slate-100 hover:text-slate-900 dark:border-white/10 dark:bg-white/5 dark:text-white/60 dark:hover:bg-white/10 dark:hover:text-white"
                                    onClick={() => setOpen(false)}
                                    aria-label="Close"
                                >
                                    <X className="h-5 w-5" />
                                </button>
                            </div>

                            {/* Body */}
                            <div className="relative max-h-[60vh] overflow-y-auto p-6">
                                <div className="grid gap-5 md:grid-cols-3">
                                    {cards.map((card, i) => {
                                        const s = getStyles(card.accent);
                                        return (
                                            <div
                                                key={i}
                                                className="rounded-2xl border-2 border-slate-200 bg-white overflow-hidden shadow-sm dark:border-white/10 dark:bg-[#0c1220] transition-colors"
                                            >
                                                {/* Top accent */}
                                                <div className={`h-1.5 w-full bg-gradient-to-r ${s.gradient}`} />

                                                <div className="p-5">
                                                    {/* Header */}
                                                    <div className="flex items-start justify-between gap-3">
                                                        <div className="flex items-center gap-3">
                                                            <div className={`grid h-12 w-12 place-items-center rounded-xl bg-gradient-to-br ${s.gradient}`}>
                                                                <div className="text-white">{card.icon}</div>
                                                            </div>
                                                            <div>
                                                                <h5 className="text-base font-bold text-slate-900 dark:text-white">{card.title}</h5>
                                                                <span className={`text-xs ${s.text}`}>{card.badge}</span>
                                                            </div>
                                                        </div>
                                                    </div>

                                                    {/* Bullets */}
                                                    <ul className="mt-5 space-y-3">
                                                        {card.bullets.map((bullet, idx) => (
                                                            <li key={idx} className="flex gap-3 text-sm text-slate-600 dark:text-white/60">
                                                                <CheckCircle2 className={`h-5 w-5 shrink-0 ${s.text}`} />
                                                                <span className="leading-relaxed">{bullet}</span>
                                                            </li>
                                                        ))}
                                                    </ul>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>

                                {/* Additional info */}
                                <div className="mt-6 rounded-2xl border border-white/10 bg-white/[0.02] p-5">
                                    <h5 className="text-sm font-bold text-white mb-3">Additional Information</h5>
                                    <div className="grid gap-3 sm:grid-cols-2">
                                        <div className="flex items-start gap-3 text-sm text-white/50">
                                            <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" />
                                            <span>All transactions are protected by our buyer guarantee program.</span>
                                        </div>
                                        <div className="flex items-start gap-3 text-sm text-white/50">
                                            <CheckCircle2 className="h-5 w-5 shrink-0 text-cyan-400" />
                                            <span>Disputes can be filed within 7 days of delivery receipt.</span>
                                        </div>
                                        <div className="flex items-start gap-3 text-sm text-white/50">
                                            <CheckCircle2 className="h-5 w-5 shrink-0 text-amber-400" />
                                            <span>Seller verification ensures authenticity of all listed items.</span>
                                        </div>
                                        <div className="flex items-start gap-3 text-sm text-white/50">
                                            <CheckCircle2 className="h-5 w-5 shrink-0 text-violet-400" />
                                            <span>24/7 customer support available for urgent inquiries.</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Footer */}
                            <div className="relative flex flex-col gap-3 border-t border-white/10 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
                                <span className="text-xs text-white/40">
                                    Click outside or press ESC to close
                                </span>
                                <button
                                    onClick={() => setOpen(false)}
                                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 px-5 py-2.5 font-semibold text-white transition hover:opacity-90"
                                >
                                    Got it
                                </button>
                            </div>
                        </div>
                    </div>,
                    document.body
                )}

            <style jsx global>{`
                @keyframes fadeIn {
                    from { opacity: 0; }
                    to { opacity: 1; }
                }
                @keyframes modalIn {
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
        </>
    );
}

function RuleCardComponent({ card, index }: { card: RuleCard; index: number }) {
    const s = getStyles(card.accent);

    return (
        <div
            className={`group relative overflow-hidden rounded-2xl border-2 border-slate-200 bg-white shadow-sm transition-all duration-300 hover:border-slate-300 hover:shadow-md dark:border-white/10 dark:bg-[#0c1220] dark:hover:border-white/20 ${s.glow}`}
            style={{ animationDelay: `${index * 100}ms` }}
        >
            {/* Top accent */}
            <div className={`h-1.5 w-full bg-gradient-to-r ${s.gradient}`} />

            {/* Hover glow */}
            <div className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                <div className={`absolute -left-10 -top-10 h-32 w-32 rounded-full ${s.bg} blur-3xl`} />
                <div className={`absolute -right-10 -bottom-10 h-32 w-32 rounded-full ${s.bg} blur-3xl`} />
            </div>

            {/* Shimmer */}
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity">
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
            </div>

            <div className="relative p-5">
                {/* Header */}
                <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                        <div className={`grid h-12 w-12 place-items-center rounded-xl bg-gradient-to-br ${s.gradient} shadow-lg transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3`}>
                            <div className="text-white">{card.icon}</div>
                        </div>
                        <div>
                            <h4 className="text-base font-bold text-slate-900 dark:text-white">{card.title}</h4>
                            <span className="text-xs text-slate-500 dark:text-white/40">Quick summary</span>
                        </div>
                    </div>

                    <span className={`shrink-0 rounded-full ${s.bg} border ${s.border} px-3 py-1.5 text-[10px] font-bold ${s.text}`}>
                        {card.badge}
                    </span>
                </div>

                {/* Bullets (first 2) */}
                <ul className="relative mt-4 space-y-2">
                    {card.bullets.slice(0, 2).map((bullet, idx) => (
                        <li key={idx} className="flex gap-2 text-sm text-slate-600 dark:text-white/60">
                            <CheckCircle2 className={`h-4 w-4 shrink-0 mt-0.5 ${s.text}`} />
                            <span className="leading-relaxed">{bullet}</span>
                        </li>
                    ))}
                </ul>

                {/* View more hint */}
                <div className="relative mt-4 pt-4 border-t border-slate-200 dark:border-white/10">
                    <span className="text-xs text-slate-500 dark:text-white/40">
                        Click &quot;View Full Rules&quot; for complete details
                    </span>
                </div>
            </div>
        </div>
    );
}
