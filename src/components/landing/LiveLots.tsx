"use client";

import Image from "next/image";
import { useEffect, useState, useMemo } from "react";
import { Eye, TrendingUp, Flame, Sparkles, ChevronRight, Users, Timer } from "lucide-react";

// ============================================================
// IMPORTANT: Adjust this import to match your project structure
// ============================================================
import LotDetailModal, { type LotItem } from "./LotDetailModal";

// Re-export type for convenience
export type Item = LotItem;

// ============================================================
// Inline LiveCountdown (to avoid import issues)
// ============================================================
function LiveCountdownInline({
    endAt,
    showIcon = false,
    showStatus = false,
}: {
    endAt?: string | number | Date;
    showIcon?: boolean;
    showStatus?: boolean;
}) {
    const [now, setNow] = useState(() => Date.now());

    const endMs = useMemo(() => {
        if (!endAt) return null;
        const d = endAt instanceof Date ? endAt : new Date(endAt);
        const t = d.getTime();
        return Number.isFinite(t) ? t : null;
    }, [endAt]);

    useEffect(() => {
        if (!endMs) return;
        const id = window.setInterval(() => setNow(Date.now()), 1000);
        return () => window.clearInterval(id);
    }, [endMs]);

    if (!endMs) return null;

    const left = Math.max(0, endMs - now);
    const ended = left <= 0;
    const seconds = Math.floor(left / 1000);
    const hh = Math.floor(seconds / 3600);
    const mm = Math.floor((seconds % 3600) / 60);
    const ss = seconds % 60;
    const pad = (x: number) => String(x).padStart(2, "0");
    const timeText = hh > 0 ? `${hh}:${pad(mm)}:${pad(ss)}` : `${mm}:${pad(ss)}`;

    const danger = left <= 2 * 60 * 1000;
    const warn = left <= 10 * 60 * 1000;

    const colors = ended
        ? "bg-white/5 border-white/10 text-white/50"
        : danger
            ? "bg-rose-500/10 border-rose-500/30 text-rose-400"
            : warn
                ? "bg-amber-500/10 border-amber-500/30 text-amber-400"
                : "bg-emerald-500/10 border-emerald-500/30 text-emerald-400";

    const dotColor = ended ? "bg-white/40" : danger ? "bg-rose-400" : warn ? "bg-amber-400" : "bg-emerald-400";

    return (
        <div className={`inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 text-xs ${colors}`}>
            <span className="relative flex h-2 w-2">
                <span className={`absolute inline-flex h-full w-full rounded-full ${dotColor} ${!ended ? "animate-ping" : ""} opacity-60`} />
                <span className={`relative inline-flex h-2 w-2 rounded-full ${dotColor}`} />
            </span>
            {showIcon && <Timer className="h-3.5 w-3.5" />}
            <span className="font-bold">{ended ? "Ended" : timeText}</span>
            {showStatus && <span className="text-[10px] opacity-70">{ended ? "Closed" : "Live"}</span>}
        </div>
    );
}

// ============================================================
// Main Component
// ============================================================
export default function LiveLots({
    items,
    activeIndex,
    onSelect,
}: {
    items: Item[];
    activeIndex: number;
    onSelect: (index: number) => void;
}) {
    const [modalOpen, setModalOpen] = useState(false);
    const [modalIndex, setModalIndex] = useState<number>(activeIndex);

    useEffect(() => {
        if (!modalOpen) setModalIndex(activeIndex);
    }, [activeIndex, modalOpen]);

    const openModal = (idx: number) => {
        onSelect(idx);
        setModalIndex(idx);
        setModalOpen(true);
    };

    const handlePrev = () => {
        const newIndex = (modalIndex - 1 + items.length) % items.length;
        setModalIndex(newIndex);
        onSelect(newIndex);
    };

    const handleNext = () => {
        const newIndex = (modalIndex + 1) % items.length;
        setModalIndex(newIndex);
        onSelect(newIndex);
    };

    const getItemStats = (item: Item) => {
        const seed = Array.from(item.id).reduce((a, c) => a + c.charCodeAt(0), 0);
        return {
            bidders: 8 + (seed % 45),
            watchers: 20 + (seed % 80),
            bids: 5 + (seed % 20),
            isHot: seed % 3 === 0,
            isTrending: seed % 4 === 0,
        };
    };

    return (
        <>
            <div className="mt-6">
                {/* Header */}
                <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                        <div className="flex items-center gap-2">
                            <div className="relative">
                                <Sparkles className="h-5 w-5 text-emerald-400" />
                                <div className="absolute inset-0 animate-ping">
                                    <Sparkles className="h-5 w-5 text-emerald-400 opacity-50" />
                                </div>
                            </div>
                            <span className="text-base font-bold text-white">Live Lots</span>
                        </div>
                        <span className="rounded-full bg-emerald-500/10 border border-emerald-500/30 px-2.5 py-1 text-xs font-bold text-emerald-400">
                            {items.length} Active
                        </span>
                    </div>
                    <button className="group flex items-center gap-1 text-sm text-white/50 transition hover:text-white">
                        View all
                        <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </button>
                </div>

                {/* Grid */}
                <div className="flex gap-4 overflow-x-auto pb-4 snap-x snap-mandatory lg:grid lg:grid-cols-3 lg:overflow-visible lg:snap-none scrollbar-hide">
                    {items.map((item, idx) => {
                        const active = idx === activeIndex;
                        const stats = getItemStats(item);

                        return (
                            <button
                                key={item.id}
                                type="button"
                                onClick={() => openModal(idx)}
                                className={`group relative min-w-[280px] snap-start overflow-hidden rounded-2xl border-2 text-left transition-all duration-300 lg:min-w-0 ${active
                                        ? "border-emerald-500/50 bg-emerald-500/5 shadow-[0_0_30px_rgba(16,185,129,0.15)]"
                                        : "border-white/10 bg-[#0c1220] hover:border-white/20 hover:bg-[#0e1424]"
                                    }`}
                            >
                                <div className={`h-1 w-full bg-gradient-to-r ${active ? "from-emerald-500 via-cyan-500 to-emerald-500" : "from-white/10 via-white/20 to-white/10"}`} />

                                <div className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                                    <div className="absolute -left-10 -top-10 h-32 w-32 rounded-full bg-emerald-500/10 blur-3xl" />
                                    <div className="absolute -right-10 -bottom-10 h-32 w-32 rounded-full bg-cyan-500/10 blur-3xl" />
                                </div>

                                <div className="relative p-4">
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="min-w-0 flex-1">
                                            <div className="flex items-center gap-2">
                                                <span className="text-[10px] font-bold text-white/50 uppercase tracking-wider">{item.id}</span>
                                                {stats.isHot && (
                                                    <span className="flex items-center gap-1 rounded bg-rose-500/20 px-1.5 py-0.5 text-[9px] font-bold text-rose-400">
                                                        <Flame className="h-3 w-3" />Hot
                                                    </span>
                                                )}
                                                {stats.isTrending && (
                                                    <span className="flex items-center gap-1 rounded bg-cyan-500/20 px-1.5 py-0.5 text-[9px] font-bold text-cyan-400">
                                                        <TrendingUp className="h-3 w-3" />Trending
                                                    </span>
                                                )}
                                            </div>
                                            <h3 className="mt-2 line-clamp-1 text-base font-bold text-white group-hover:text-emerald-100 transition-colors">{item.title}</h3>
                                        </div>
                                        <LiveCountdownInline endAt={item.endAt} showIcon={false} showStatus={false} />
                                    </div>

                                    <div className="mt-3 flex flex-wrap gap-1.5">
                                        <span className="rounded-lg bg-white/10 px-2 py-1 text-[10px] font-semibold text-white/60">{item.brand}</span>
                                        <span className="rounded-lg bg-white/10 px-2 py-1 text-[10px] font-semibold text-white/60">{item.category}</span>
                                        <span className="rounded-lg bg-gradient-to-r from-emerald-500/20 to-cyan-500/20 border border-emerald-500/30 px-2 py-1 text-[10px] font-semibold text-emerald-400">{item.tag}</span>
                                    </div>

                                    <div className="relative mt-4 aspect-[4/3] w-full overflow-hidden rounded-xl border border-white/10 bg-gradient-to-br from-white/5 to-transparent">
                                        <div className="pointer-events-none absolute inset-0">
                                            <div className="absolute left-[20%] top-[20%] h-20 w-20 rounded-full bg-emerald-500/15 blur-2xl" />
                                            <div className="absolute right-[20%] bottom-[20%] h-20 w-20 rounded-full bg-cyan-500/10 blur-2xl" />
                                        </div>
                                        <Image src={item.image} alt={item.title} fill className="object-contain p-4 drop-shadow-[0_15px_40px_rgba(0,0,0,0.5)] transition-transform duration-500 group-hover:scale-105" />
                                        <div className="absolute inset-0 flex items-center justify-center bg-black/0 opacity-0 transition-all duration-300 group-hover:bg-black/40 group-hover:opacity-100">
                                            <span className="rounded-xl bg-white/10 border border-white/20 px-4 py-2 text-xs font-semibold text-white backdrop-blur-sm">View Details</span>
                                        </div>
                                    </div>

                                    <div className="mt-4 flex items-center justify-between">
                                        <div>
                                            <div className="text-[10px] font-semibold uppercase tracking-wider text-white/40">Current Bid</div>
                                            <div className="mt-0.5 text-lg font-black text-white">{item.price}</div>
                                        </div>
                                        <div className="flex items-center gap-3 text-[10px] text-white/40">
                                            <span className="flex items-center gap-1"><Users className="h-3.5 w-3.5" />{stats.bidders}</span>
                                            <span className="flex items-center gap-1"><Eye className="h-3.5 w-3.5" />{stats.watchers}</span>
                                            <span className="flex items-center gap-1"><TrendingUp className="h-3.5 w-3.5" />{stats.bids}</span>
                                        </div>
                                    </div>

                                    <div className="mt-3 h-1 w-full rounded-full bg-white/10 overflow-hidden">
                                        <div className={`h-full rounded-full transition-all duration-500 ${active ? "bg-gradient-to-r from-emerald-500 to-cyan-500" : "bg-white/20 group-hover:bg-white/30"}`} style={{ width: `${30 + (stats.bids * 3)}%` }} />
                                    </div>
                                </div>
                            </button>
                        );
                    })}
                </div>
            </div>

            {items[modalIndex] && (
                <LotDetailModal
                    item={items[modalIndex]}
                    isOpen={modalOpen}
                    onClose={() => setModalOpen(false)}
                    onPrev={handlePrev}
                    onNext={handleNext}
                    showNavigation={true}
                    currentIndex={modalIndex}
                    totalItems={items.length}
                />
            )}

            <style jsx global>{`
                .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
                .scrollbar-hide::-webkit-scrollbar { display: none; }
            `}</style>
        </>
    );
}
