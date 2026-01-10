
"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronLeft, ChevronRight, Gavel, X } from "lucide-react";
import type { Item } from "./LiveLots";

export default function HeroSection({
    current,
    active,
    total,
    onPrev,
    onNext,
}: {
    current: Item;
    active: number;
    total: number;
    onPrev: () => void;
    onNext: () => void;
}) {
    const [previewOpen, setPreviewOpen] = useState(false);
    const [mounted, setMounted] = useState(false);

    const badgeText = useMemo(() => `${current.tag} • Live bidding`, [current.tag]);

    useEffect(() => setMounted(true), []);

    // Auto-slide every 5 seconds (pause when preview open)
    useEffect(() => {
        if (previewOpen) return;
        const id = window.setInterval(() => onNext(), 5000);
        return () => window.clearInterval(id);
    }, [previewOpen, onNext]);

    // ESC close + arrow navigation (when modal open)
    useEffect(() => {
        if (!previewOpen) return;
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") setPreviewOpen(false);
            if (e.key === "ArrowLeft") onPrev();
            if (e.key === "ArrowRight") onNext();
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [previewOpen, onPrev, onNext]);

    // Lock scroll when modal open
    useEffect(() => {
        if (!previewOpen) return;
        const prev = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        return () => {
            document.body.style.overflow = prev;
        };
    }, [previewOpen]);

    return (
        <>
            {/* ================= HERO ================= */}
            <section className="px-6 py-10 sm:px-8">
                {/* Desktop: 2 columns + bottom control row */}
                <div className="grid gap-10 lg:grid-cols-2 lg:grid-rows-[auto_auto] lg:gap-12">
                    {/* LEFT */}
                    <div className="lg:row-start-1 lg:col-start-1">
                        <div className="inline-flex w-fit items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs font-semibold text-white/80 backdrop-blur">
                            <span className="h-2 w-2 rounded-full bg-emerald-300 shadow-[0_0_0_3px_rgba(16,185,129,0.12)]" />
                            {badgeText}
                        </div>

                        {/* Slide text animation */}
                        <div key={current.id} className="mt-7 animate-[fadeUp_240ms_ease-out]">
                            <h1 className="text-5xl font-extrabold leading-[1.05] tracking-tight sm:text-6xl">
                                {current.title}
                                <span className="block text-white/55">{current.subtitle}</span>
                            </h1>

                            <p className="mt-6 max-w-xl text-base leading-relaxed text-white/60">
                                Bid on premium items in real-time. This is a UI demo — next we’ll connect
                                live auctions, bid history, and users.
                            </p>
                        </div>

                        {/* Buttons */}
                        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                            <Link
                                href="/auctions"
                                className="group inline-flex items-center justify-center rounded-2xl bg-emerald-400 px-6 py-3 text-sm font-extrabold text-slate-950 shadow-lg transition hover:brightness-110 active:scale-[0.99]"
                            >
                                Explore Auctions
                                <span className="ml-2 transition-transform group-hover:translate-x-0.5">→</span>
                            </Link>

                            <button
                                type="button"
                                className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-6 py-3 text-sm font-semibold text-white/80 transition hover:bg-white/10 active:scale-[0.99]"
                            >
                                <Gavel className="h-4 w-4" />
                                Place Bid (demo)
                            </button>
                        </div>
                    </div>

                    {/* RIGHT */}
                    <div className="lg:row-start-1 lg:col-start-2">
                        <div className="rounded-[30px] border border-white/10 bg-white/[0.03] p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
                            <div className="relative overflow-hidden rounded-[26px] border border-white/10 bg-white/[0.03] p-6">
                                {/* glow */}
                                <div className="pointer-events-none absolute inset-0">
                                    <div className="absolute -left-24 -top-24 h-64 w-64 rounded-full bg-cyan-500/10 blur-3xl" />
                                    <div className="absolute -right-24 top-10 h-64 w-64 rounded-full bg-emerald-500/10 blur-3xl" />
                                </div>

                                <button
                                    type="button"
                                    onClick={() => setPreviewOpen(true)}
                                    className="group relative mx-auto block aspect-square w-full max-w-[520px] cursor-zoom-in outline-none"
                                    aria-label="Open image preview"
                                >
                                    <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_35%_30%,rgba(255,255,255,0.12),transparent_58%)]" />

                                    <div key={current.id} className="absolute inset-0 animate-[fadeIn_200ms_ease-out]">
                                        <Image
                                            src={current.image}
                                            alt={current.title}
                                            fill
                                            priority
                                            className="object-contain drop-shadow-[0_35px_80px_rgba(0,0,0,0.65)] transition-transform duration-500 group-hover:scale-[1.02]"
                                        />
                                    </div>

                                    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full border border-white/10 bg-black/35 px-3 py-1 text-xs text-white/70 backdrop-blur">
                                        Click to preview
                                    </div>
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* ✅ CONTROLS — number between arrows */}
                    <div className="lg:row-start-2 lg:col-span-2">
                        <div className="mt-2 flex w-full items-center justify-center">
                            <div className="flex items-center gap-4">
                                {/* Left arrow */}
                                <button
                                    onClick={onPrev}
                                    className="grid h-12 w-12 place-items-center rounded-2xl border border-white/10 bg-white/5 text-white/80 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] transition hover:bg-white/10 active:scale-[0.98]"
                                    aria-label="Previous"
                                >
                                    <ChevronLeft className="h-5 w-5" />
                                </button>

                                {/* Plain number in the middle */}
                                <div className="min-w-[48px] text-center text-sm font-semibold text-white/80">
                                    {active + 1} / {total}
                                </div>

                                {/* Right arrow */}
                                <button
                                    onClick={onNext}
                                    className="grid h-12 w-12 place-items-center rounded-2xl border border-white/10 bg-white/5 text-white/80 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] transition hover:bg-white/10 active:scale-[0.98]"
                                    aria-label="Next"
                                >
                                    <ChevronRight className="h-5 w-5" />
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* ================= MODAL (PORTAL TO BODY) ================= */}
            {mounted &&
                previewOpen &&
                createPortal(
                    <div
                        className="fixed inset-0 z-[9999] grid place-items-center bg-black/70 p-4 backdrop-blur-sm"
                        onClick={() => setPreviewOpen(false)}
                        role="dialog"
                        aria-modal="true"
                    >
                        <div
                            className="relative w-full max-w-4xl overflow-hidden rounded-3xl border border-white/10 bg-[#070A12]/95 shadow-[0_40px_140px_rgba(0,0,0,0.85)] animate-[zoomIn_160ms_ease-out]"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <div className="flex items-center justify-between gap-4 border-b border-white/10 px-5 py-4">
                                <div className="min-w-0">
                                    <div className="truncate text-sm font-semibold text-white">{current.title}</div>
                                    <div className="truncate text-xs text-white/55">{current.subtitle}</div>
                                </div>

                                <button
                                    className="grid h-10 w-10 place-items-center rounded-full border border-white/10 bg-white/5 text-white/80 transition hover:bg-white/10"
                                    onClick={() => setPreviewOpen(false)}
                                    aria-label="Close preview"
                                >
                                    <X className="h-5 w-5" />
                                </button>
                            </div>

                            <div className="relative h-[65vh] w-full">
                                <Image
                                    src={current.image}
                                    alt={current.title}
                                    fill
                                    priority
                                    className="object-contain p-6"
                                />
                            </div>

                            <div className="flex items-center justify-between border-t border-white/10 px-5 py-3 text-xs text-white/50">
                                <span>Click outside • ESC</span>
                                <span>← / → to change</span>
                            </div>
                        </div>

                        <style jsx global>{`
              @keyframes fadeUp {
                from {
                  opacity: 0;
                  transform: translateY(10px);
                }
                to {
                  opacity: 1;
                  transform: translateY(0);
                }
              }
              @keyframes fadeIn {
                from {
                  opacity: 0;
                }
                to {
                  opacity: 1;
                }
              }
              @keyframes zoomIn {
                from {
                  opacity: 0;
                  transform: scale(0.98);
                }
                to {
                  opacity: 1;
                  transform: scale(1);
                }
              }
            `}</style>
                    </div>,
                    document.body
                )}
        </>
    );
}
