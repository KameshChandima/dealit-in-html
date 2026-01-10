

"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { ExternalLink, Gavel, Heart, X } from "lucide-react";

export type Item = {
    id: string;
    title: string;
    subtitle: string;
    price: string;
    tag: string;
    image: string;
    href?: string;
};

export default function LiveLots({
    items,
    activeIndex,
    onSelect,
}: {
    items: Item[];
    activeIndex: number;
    onSelect: (index: number) => void;
}) {
    const [open, setOpen] = useState(false);
    const [modalIndex, setModalIndex] = useState<number>(activeIndex);
    const [mounted, setMounted] = useState(false);

    useEffect(() => setMounted(true), []);

    // keep modal content in sync with selected item
    useEffect(() => {
        if (!open) setModalIndex(activeIndex);
    }, [activeIndex, open]);

    const current = useMemo(() => items[modalIndex], [items, modalIndex]);

    const openModal = (idx: number) => {
        onSelect(idx);
        setModalIndex(idx);
        setOpen(true);
    };

    const closeModal = () => setOpen(false);

    // ESC close
    useEffect(() => {
        if (!open) return;
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") closeModal();
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [open]);

    // lock scroll when modal open
    useEffect(() => {
        if (!open) return;
        const prev = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        return () => {
            document.body.style.overflow = prev;
        };
    }, [open]);

    return (
        <>
            <div className="mt-8">
                <div className="mb-3 flex items-center justify-between">
                    <div className="text-sm font-semibold text-white/85">Live Lots</div>
                    <div className="text-xs text-white/55">Tap a lot to view details</div>
                </div>

                {/* mobile: horizontal scroll, desktop: grid */}
                <div className="flex gap-4 overflow-x-auto pb-2 lg:grid lg:grid-cols-3 lg:overflow-visible">
                    {items.map((x, idx) => {
                        const active = idx === activeIndex;

                        return (
                            <button
                                key={x.id}
                                type="button"
                                onClick={() => openModal(idx)}
                                className={[
                                    "group relative min-w-[260px] overflow-hidden rounded-2xl border p-4 text-left transition lg:min-w-0",
                                    "bg-white/[0.045] backdrop-blur-2xl",
                                    "shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]",
                                    active
                                        ? "border-emerald-400/35"
                                        : "border-white/10 hover:border-white/20",
                                ].join(" ")}
                            >
                                {/* subtle glow on hover */}
                                <div className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                                    <div className="absolute -left-10 -top-10 h-40 w-40 rounded-full bg-emerald-400/10 blur-3xl" />
                                    <div className="absolute -right-14 -bottom-14 h-40 w-40 rounded-full bg-cyan-400/10 blur-3xl" />
                                </div>

                                <div className="relative flex items-start justify-between gap-3">
                                    <div>
                                        <div className="text-xs font-bold text-white/65">{x.id}</div>
                                        <div className="mt-2 text-base font-extrabold leading-snug text-white">
                                            {x.title}
                                        </div>
                                        <div className="text-sm text-white/60">{x.price}</div>
                                    </div>

                                    <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-semibold text-white/70">
                                        {x.tag}
                                    </span>
                                </div>

                                {/* thumbnail */}
                                <div className="relative mt-4 h-32 w-full overflow-hidden rounded-2xl border border-white/10 bg-black/20">
                                    {/* Best-effort “ignore black background” look */}
                                    <Image
                                        src={x.image}
                                        alt={x.title}
                                        fill
                                        className="object-contain drop-shadow-[0_22px_55px_rgba(0,0,0,0.55)]"
                                    />

                                    {/* CTA overlay (no hover popup; just hint) */}
                                    <div className="absolute inset-x-0 bottom-3 flex justify-center">
                                        <span className="rounded-full border border-white/10 bg-black/35 px-3 py-1 text-[11px] text-white/75 backdrop-blur">
                                            Click to view details
                                        </span>
                                    </div>
                                </div>

                                <div className="relative mt-4 flex items-center justify-between">
                                    <span className="text-xs text-white/55">Current bid</span>
                                    <span className="text-xs font-semibold text-white/85">{x.price}</span>
                                </div>

                                {x.href && (
                                    <Link
                                        href={x.href}
                                        target="_blank"
                                        className="relative mt-3 inline-flex items-center gap-1 text-xs font-semibold text-emerald-300 hover:underline"
                                        onClick={(e) => e.stopPropagation()}
                                    >
                                        View source <ExternalLink className="h-3.5 w-3.5" />
                                    </Link>
                                )}
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* ================= MODAL ================= */}
            {mounted &&
                open &&
                current &&
                createPortal(
                    <div
                        className="fixed inset-0 z-[9999] grid place-items-center bg-black/70 p-4 backdrop-blur-sm"
                        onClick={closeModal}
                        role="dialog"
                        aria-modal="true"
                    >
                        <div
                            className="relative w-full max-w-5xl overflow-hidden rounded-3xl border border-white/10 bg-[#070A12]/95 shadow-[0_45px_160px_rgba(0,0,0,0.85)]"
                            onClick={(e) => e.stopPropagation()}
                        >
                            {/* glow */}
                            <div className="pointer-events-none absolute inset-0">
                                <div className="absolute -left-24 -top-24 h-72 w-72 rounded-full bg-emerald-400/10 blur-3xl" />
                                <div className="absolute -right-24 -top-16 h-72 w-72 rounded-full bg-indigo-400/10 blur-3xl" />
                                <div className="absolute -bottom-28 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-cyan-400/10 blur-3xl" />
                            </div>

                            {/* header */}
                            <div className="relative flex items-center justify-between gap-4 border-b border-white/10 px-6 py-5">
                                <div className="min-w-0">
                                    <div className="flex items-center gap-2">
                                        <span className="text-xs font-bold text-white/65">{current.id}</span>
                                        <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] font-semibold text-white/70">
                                            {current.tag}
                                        </span>
                                    </div>
                                    <div className="mt-2 truncate text-lg font-extrabold text-white">
                                        {current.title}
                                    </div>
                                    <div className="truncate text-sm text-white/55">{current.subtitle}</div>
                                </div>

                                <button
                                    className="grid h-11 w-11 place-items-center rounded-full border border-white/10 bg-white/5 text-white/80 transition hover:bg-white/10"
                                    onClick={closeModal}
                                    aria-label="Close"
                                >
                                    <X className="h-5 w-5" />
                                </button>
                            </div>

                            {/* body */}
                            <div className="relative grid gap-6 p-6 lg:grid-cols-[1.2fr_0.8fr]">
                                {/* image */}
                                <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                                    <div className="relative h-[52vh] w-full">
                                        <Image
                                            src={current.image}
                                            alt={current.title}
                                            fill
                                            priority
                                            className="object-contain drop-shadow-[0_35px_90px_rgba(0,0,0,0.65)]"
                                        />
                                    </div>
                                </div>

                                {/* details */}
                                <div className="flex flex-col justify-between rounded-2xl border border-white/10 bg-white/[0.03] p-5">
                                    <div>
                                        <div className="text-xs font-semibold text-white/60">Current bid</div>
                                        <div className="mt-1 text-3xl font-extrabold tracking-tight text-white">
                                            {current.price}
                                        </div>

                                        <div className="mt-5 space-y-3 text-sm text-white/60">
                                            <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
                                                <div className="text-xs font-semibold text-white/60">Status</div>
                                                <div className="mt-1 text-sm font-semibold text-white/80">
                                                    Live bidding • Verified seller
                                                </div>
                                            </div>

                                            <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
                                                <div className="text-xs font-semibold text-white/60">Next step</div>
                                                <div className="mt-1 text-sm text-white/70">
                                                    Place a bid (demo UI now — backend later).
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="mt-6 grid gap-3">
                                        <button
                                            type="button"
                                            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-emerald-400 px-5 py-3 text-sm font-extrabold text-slate-950 shadow-lg transition hover:brightness-110 active:scale-[0.99]"
                                        >
                                            <Gavel className="h-4 w-4" />
                                            Place Bid (demo)
                                        </button>

                                        <button
                                            type="button"
                                            className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-5 py-3 text-sm font-semibold text-white/80 transition hover:bg-white/10 active:scale-[0.99]"
                                        >
                                            <Heart className="h-4 w-4" />
                                            Add to Watchlist
                                        </button>

                                        {current.href && (
                                            <Link
                                                href={current.href}
                                                target="_blank"
                                                className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/[0.03] px-5 py-3 text-sm font-semibold text-white/75 transition hover:bg-white/10"
                                            >
                                                View source <ExternalLink className="h-4 w-4" />
                                            </Link>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* footer hint */}
                            <div className="relative flex items-center justify-between border-t border-white/10 px-6 py-3 text-xs text-white/45">
                                <span>Click outside • ESC to close</span>
                                <span>Premium Auctions UI</span>
                            </div>
                        </div>

                        <style jsx global>{`
              @media (prefers-reduced-motion: no-preference) {
                [role="dialog"] > div {
                  animation: lotModalIn 180ms ease-out;
                }
              }
              @keyframes lotModalIn {
                from {
                  opacity: 0;
                  transform: translateY(8px) scale(0.99);
                }
                to {
                  opacity: 1;
                  transform: translateY(0) scale(1);
                }
              }
            `}</style>
                    </div>,
                    document.body
                )}
        </>
    );
}

