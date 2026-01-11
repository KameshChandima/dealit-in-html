"use client";

import { useMemo, useState } from "react";
import { createPortal } from "react-dom";
import {
    Info,
    TimerReset,
    CreditCard,
    Truck,
    ShieldCheck,
    X,
    ArrowRight,
} from "lucide-react";

type RuleCard = {
    icon: React.ReactNode;
    title: string;
    bullets: string[];
    badge: string;
};

export default function AuctionRulesQuickView({
    title = "Auction rules quick view",
    subtitle = "Clear rules prevent disputes — and make bidding feel trustworthy.",
}: {
    title?: string;
    subtitle?: string;
}) {
    const [open, setOpen] = useState(false);

    const cards: RuleCard[] = useMemo(
        () => [
            {
                icon: <TimerReset className="h-5 w-5" />,
                title: "Extension rules",
                badge: "Anti-sniping",
                bullets: [
                    "If a bid is placed in the final 2 minutes, the auction extends by 2 minutes.",
                    "Extensions repeat until no bids are placed within the last 2 minutes.",
                    "“Ending soon” lots are highlighted automatically.",
                ],
            },
            {
                icon: <CreditCard className="h-5 w-5" />,
                title: "Payment window",
                badge: "Fast checkout",
                bullets: [
                    "Winners must complete payment within 24 hours.",
                    "Deposit holds may apply for high-value lots.",
                    "Unpaid wins may be relisted and account limits applied.",
                ],
            },
            {
                icon: <Truck className="h-5 w-5" />,
                title: "Delivery terms",
                badge: "Tracked & insured",
                bullets: [
                    "Delivery arranged within 2–4 business days after payment.",
                    "High-value items ship insured with tracking.",
                    "Pickup options may be available for selected lots.",
                ],
            },
        ],
        []
    );

    return (
        <>
            {/* Main section */}
            <section
                className={[
                    "relative overflow-hidden rounded-[28px] border border-white/10",
                    "bg-white/[0.04] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-2xl",
                ].join(" ")}
            >
                {/* glow */}
                <div className="pointer-events-none absolute inset-0">
                    <div className="absolute -left-24 -top-24 h-72 w-72 rounded-full bg-emerald-400/10 blur-3xl" />
                    <div className="absolute -right-24 -top-20 h-72 w-72 rounded-full bg-indigo-500/10 blur-3xl" />
                    <div className="absolute -bottom-24 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-cyan-400/10 blur-3xl" />
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_15%_10%,rgba(255,255,255,0.06),transparent_55%)]" />
                </div>

                <div className="relative p-5 sm:p-6">
                    {/* header row */}
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                        <div>
                            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] font-semibold text-white/70">
                                <ShieldCheck className="h-4 w-4 text-emerald-200" />
                                Transparent rules
                            </div>

                            <h3 className="mt-3 text-lg font-extrabold tracking-tight text-white sm:text-xl">
                                {title}
                            </h3>
                            <p className="mt-1 max-w-2xl text-sm text-white/60">{subtitle}</p>
                        </div>

                        {/* CTA */}
                        <button
                            type="button"
                            onClick={() => setOpen(true)}
                            className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-semibold text-white/85 transition hover:bg-white/10 active:scale-[0.99]"
                        >
                            <Info className="h-4 w-4" />
                            View full rules
                            <ArrowRight className="h-4 w-4 opacity-80" />
                        </button>
                    </div>

                    {/* cards */}
                    <div className="mt-5 grid gap-4 md:grid-cols-3">
                        {cards.map((c, i) => (
                            <div
                                key={i}
                                className={[
                                    "group relative overflow-hidden rounded-3xl border border-white/10",
                                    "bg-white/[0.03] p-4 sm:p-5",
                                    "shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]",
                                    "transition hover:border-white/20 hover:bg-white/[0.05]",
                                ].join(" ")}
                            >
                                {/* tiny hover glow */}
                                <div className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                                    <div className="absolute -left-10 -top-10 h-36 w-36 rounded-full bg-emerald-400/10 blur-3xl" />
                                    <div className="absolute -right-12 -bottom-12 h-36 w-36 rounded-full bg-cyan-400/10 blur-3xl" />
                                </div>

                                <div className="relative flex items-start justify-between gap-3">
                                    <div className="flex items-center gap-3">
                                        <div className="grid h-11 w-11 place-items-center rounded-2xl border border-white/10 bg-white/5 text-white/90">
                                            {c.icon}
                                        </div>
                                        <div className="min-w-0">
                                            <div className="text-sm font-extrabold text-white">
                                                {c.title}
                                            </div>
                                            <div className="text-xs text-white/50">
                                                Summary • quick glance
                                            </div>
                                        </div>
                                    </div>

                                    <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] font-semibold text-white/70">
                                        {c.badge}
                                    </span>
                                </div>

                                <ul className="relative mt-4 space-y-2 text-sm text-white/65">
                                    {c.bullets.slice(0, 2).map((b, idx) => (
                                        <li key={idx} className="flex gap-2">
                                            <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-emerald-300/80" />
                                            <span className="leading-relaxed">{b}</span>
                                        </li>
                                    ))}
                                </ul>

                                <div className="relative mt-4 text-xs text-white/45">
                                    Tap “View full rules” to see all details.
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Modal */}
            {open &&
                createPortal(
                    <div
                        className="fixed inset-0 z-[9999] grid place-items-center bg-black/70 p-4 backdrop-blur-sm"
                        onClick={() => setOpen(false)}
                        role="dialog"
                        aria-modal="true"
                    >
                        <div
                            className="relative w-full max-w-4xl overflow-hidden rounded-3xl border border-white/10 bg-[#070A12]/95 shadow-[0_45px_160px_rgba(0,0,0,0.85)]"
                            onClick={(e) => e.stopPropagation()}
                        >
                            {/* glow */}
                            <div className="pointer-events-none absolute inset-0">
                                <div className="absolute -left-24 -top-24 h-72 w-72 rounded-full bg-emerald-400/10 blur-3xl" />
                                <div className="absolute -right-24 -top-16 h-72 w-72 rounded-full bg-indigo-400/10 blur-3xl" />
                                <div className="absolute -bottom-28 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-cyan-400/10 blur-3xl" />
                            </div>

                            {/* header */}
                            <div className="relative flex items-center justify-between gap-4 border-b border-white/10 px-5 py-4 sm:px-6 sm:py-5">
                                <div className="min-w-0">
                                    <div className="flex items-center gap-2">
                                        <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] font-semibold text-white/70">
                                            <ShieldCheck className="h-4 w-4 text-emerald-200" />
                                            Auction rules
                                        </span>
                                    </div>
                                    <div className="mt-2 truncate text-lg font-extrabold text-white">
                                        Platform rules & buyer protection
                                    </div>
                                    <div className="truncate text-sm text-white/55">
                                        Clear terms for extensions, payments, delivery & disputes.
                                    </div>
                                </div>

                                <button
                                    className="grid h-11 w-11 place-items-center rounded-full border border-white/10 bg-white/5 text-white/80 transition hover:bg-white/10"
                                    onClick={() => setOpen(false)}
                                    aria-label="Close"
                                >
                                    <X className="h-5 w-5" />
                                </button>
                            </div>

                            {/* body */}
                            <div className="relative grid gap-4 p-5 sm:p-6 md:grid-cols-3">
                                {cards.map((c, i) => (
                                    <div
                                        key={i}
                                        className="rounded-3xl border border-white/10 bg-white/[0.03] p-4 sm:p-5"
                                    >
                                        <div className="flex items-start justify-between gap-3">
                                            <div className="flex items-center gap-3">
                                                <div className="grid h-11 w-11 place-items-center rounded-2xl border border-white/10 bg-white/5 text-white/90">
                                                    {c.icon}
                                                </div>
                                                <div>
                                                    <div className="text-sm font-extrabold text-white">
                                                        {c.title}
                                                    </div>
                                                    <div className="text-xs text-white/50">{c.badge}</div>
                                                </div>
                                            </div>
                                        </div>

                                        <ul className="mt-4 space-y-2 text-sm text-white/65">
                                            {c.bullets.map((b, idx) => (
                                                <li key={idx} className="flex gap-2">
                                                    <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-emerald-300/80" />
                                                    <span className="leading-relaxed">{b}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                ))}
                            </div>

                            {/* footer */}
                            <div className="relative flex flex-col gap-2 border-t border-white/10 px-5 py-3 text-xs text-white/45 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                                <span>Click outside • ESC to close</span>
                                <span>
                                    These are demo terms — connect to backend/legal copy later.
                                </span>
                            </div>

                            <style jsx global>{`
                @media (prefers-reduced-motion: no-preference) {
                  [role="dialog"] > div {
                    animation: rulesIn 180ms ease-out;
                  }
                }
                @keyframes rulesIn {
                  from {
                    opacity: 0;
                    transform: translateY(10px) scale(0.99);
                  }
                  to {
                    opacity: 1;
                    transform: translateY(0) scale(1);
                  }
                }
              `}</style>
                        </div>
                    </div>,
                    document.body
                )}
        </>
    );
}
