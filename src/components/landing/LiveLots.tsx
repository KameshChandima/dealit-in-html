"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { Gavel, Heart, X, Timer, ShieldCheck, BadgePercent } from "lucide-react";
import Combobox, { ComboOption } from "@/components/ui/Combobox";

export type Item = {
    id: string;
    title: string;
    subtitle: string;
    price: string;
    tag: string;          // Hot / Featured / New / Bid Now ...
    image: string;

    // ✅ add these for filtering
    brand: string;        // TAG Heuer / Panerai / Ball / Other ...
    category: string;     // Sport / Editions / Watches / Other ...
};

type SortKey = "featured" | "priceDesc" | "priceAsc" | "newest";

function parseLkr(price: string) {
    // "LKR 2,850,000" -> 2850000
    const n = price.replace(/[^\d]/g, "");
    return n ? Number(n) : 0;
}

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

    // filters
    const [q, setQ] = useState("");
    const [category, setCategory] = useState<string>("All");
    const [brand, setBrand] = useState<string>("All");
    const [sort, setSort] = useState<SortKey>("featured");

    useEffect(() => setMounted(true), []);
    useEffect(() => {
        if (!open) setModalIndex(activeIndex);
    }, [activeIndex, open]);

    const categories: ComboOption[] = useMemo(() => {
        const set = new Set(items.map((i) => i.category).filter(Boolean));
        return [{ value: "All", label: "All" }, ...Array.from(set).sort().map((x) => ({ value: x, label: x }))];
    }, [items]);

    const brands: ComboOption[] = useMemo(() => {
        const set = new Set(items.map((i) => i.brand).filter(Boolean));
        return [{ value: "All", label: "All" }, ...Array.from(set).sort().map((x) => ({ value: x, label: x }))];
    }, [items]);

    const sortOptions: ComboOption[] = useMemo(
        () => [
            { value: "featured", label: "Featured" },
            { value: "priceDesc", label: "Price: High → Low" },
            { value: "priceAsc", label: "Price: Low → High" },
            { value: "newest", label: "Newest" },
        ],
        []
    );

    const filtered = useMemo(() => {
        const qq = q.trim().toLowerCase();

        let list = items.filter((i) => {
            if (category !== "All" && i.category !== category) return false;
            if (brand !== "All" && i.brand !== brand) return false;

            if (!qq) return true;
            const hay = `${i.id} ${i.title} ${i.subtitle} ${i.tag} ${i.brand} ${i.category}`.toLowerCase();
            return hay.includes(qq);
        });

        // sorting
        if (sort === "priceDesc") list = list.sort((a, b) => parseLkr(b.price) - parseLkr(a.price));
        if (sort === "priceAsc") list = list.sort((a, b) => parseLkr(a.price) - parseLkr(b.price));
        if (sort === "newest") list = list.sort((a, b) => (a.id < b.id ? 1 : -1)); // dummy newest by id
        if (sort === "featured") {
            const rank = (tag: string) => {
                const t = tag.toLowerCase();
                if (t.includes("featured")) return 0;
                if (t.includes("hot")) return 1;
                if (t.includes("new")) return 2;
                return 3;
            };
            list = list.sort((a, b) => rank(a.tag) - rank(b.tag));
        }

        return list;
    }, [items, q, category, brand, sort]);

    // map filtered list index -> original list index
    const filteredToOriginalIndex = useMemo(() => {
        const map = new Map<string, number>();
        items.forEach((it, idx) => map.set(it.id, idx));
        return (id: string) => map.get(id) ?? 0;
    }, [items]);

    const current = useMemo(() => items[modalIndex], [items, modalIndex]);

    const openModal = (originalIdx: number) => {
        onSelect(originalIdx);
        setModalIndex(originalIdx);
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

    const reset = () => {
        setQ("");
        setCategory("All");
        setBrand("All");
        setSort("featured");
    };

    return (
        <>
            <div className="mt-8">
                {/* HEADER + FILTER BAR */}
                <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                    <div className="flex items-center gap-3">
                        <div className="text-sm font-semibold text-white/90">Live Lots</div>
                        <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-xs text-white/60">
                            {filtered.length} results
                        </span>
                    </div>

                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                        {/* search */}
                        <div className="flex h-11 items-center gap-2 rounded-2xl border border-white/10 bg-white/[0.04] px-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
                            <span className="h-2 w-2 rounded-full bg-emerald-300/90 shadow-[0_0_0_4px_rgba(16,185,129,0.10)]" />
                            <input
                                value={q}
                                onChange={(e) => setQ(e.target.value)}
                                placeholder="Search lots (id, name, brand...)"
                                className="w-[260px] max-w-full bg-transparent text-sm text-white/80 placeholder:text-white/40 outline-none"
                            />
                        </div>

                        {/* dropdowns */}
                        <div className="flex flex-wrap items-center gap-3">
                            <Combobox value={category} options={categories} onChange={setCategory} placeholder="Category" />
                            <Combobox value={brand} options={brands} onChange={setBrand} placeholder="Brand" />
                            <Combobox value={sort} options={sortOptions} onChange={(v) => setSort(v as SortKey)} placeholder="Sort" />

                            <button
                                type="button"
                                onClick={reset}
                                className="h-11 rounded-2xl border border-white/10 bg-white/[0.04] px-4 text-sm font-semibold text-white/75 transition hover:bg-white/[0.06]"
                            >
                                Reset
                            </button>
                        </div>
                    </div>
                </div>

                {/* GRID */}
                <div className="flex gap-4 overflow-x-auto pb-2 lg:grid lg:grid-cols-3 lg:overflow-visible">
                    {filtered.map((x) => {
                        const originalIdx = filteredToOriginalIndex(x.id);
                        const active = originalIdx === activeIndex;

                        return (
                            <button
                                key={x.id}
                                type="button"
                                onClick={() => openModal(originalIdx)}
                                className={[
                                    "group relative min-w-[280px] overflow-hidden rounded-3xl border p-5 text-left transition lg:min-w-0",
                                    "bg-white/[0.045] backdrop-blur-2xl",
                                    "shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]",
                                    active ? "border-emerald-400/35" : "border-white/10 hover:border-white/20",
                                ].join(" ")}
                            >
                                {/* hover glow */}
                                <div className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                                    <div className="absolute -left-10 -top-10 h-40 w-40 rounded-full bg-emerald-400/10 blur-3xl" />
                                    <div className="absolute -right-14 -bottom-14 h-40 w-40 rounded-full bg-cyan-400/10 blur-3xl" />
                                </div>

                                <div className="relative flex items-start justify-between gap-3">
                                    <div className="min-w-0">
                                        <div className="text-xs font-bold text-white/65">{x.id}</div>
                                        <div className="mt-2 truncate text-base font-extrabold leading-snug text-white">
                                            {x.title}
                                        </div>
                                        <div className="mt-1 truncate text-sm text-white/55">{x.subtitle}</div>

                                        <div className="mt-3 flex flex-wrap items-center gap-2">
                                            <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] font-semibold text-white/70">
                                                {x.brand}
                                            </span>
                                            <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] font-semibold text-white/70">
                                                {x.category}
                                            </span>
                                        </div>
                                    </div>

                                    <span className="shrink-0 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-semibold text-white/70">
                                        {x.tag}
                                    </span>
                                </div>

                                {/* thumbnail */}
                                <div className="relative mt-4 h-36 w-full overflow-hidden rounded-2xl border border-white/10 bg-black/20">
                                    <Image
                                        src={x.image}
                                        alt={x.title}
                                        fill
                                        className="object-contain drop-shadow-[0_22px_55px_rgba(0,0,0,0.55)]"
                                    />

                                    {/* simple hint */}
                                    <div className="absolute inset-x-0 bottom-3 flex justify-center">
                                        <span className="rounded-full border border-white/10 bg-black/35 px-3 py-1 text-[11px] text-white/75 backdrop-blur">
                                            Click to open bidding
                                        </span>
                                    </div>
                                </div>

                                <div className="relative mt-5 flex items-end justify-between">
                                    <div>
                                        <div className="text-[11px] font-semibold text-white/50">Current bid</div>
                                        <div className="mt-1 text-sm font-extrabold text-white/90">{x.price}</div>
                                    </div>
                                    <div className="text-[11px] text-white/50">
                                        <span className="inline-flex items-center gap-1">
                                            <Timer className="h-3.5 w-3.5" /> 02:14:33 left
                                        </span>
                                    </div>
                                </div>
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
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className="text-xs font-bold text-white/65">{current.id}</span>
                                        <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] font-semibold text-white/70">
                                            {current.tag}
                                        </span>
                                        <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] font-semibold text-white/70">
                                            {current.brand}
                                        </span>
                                        <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] font-semibold text-white/70">
                                            {current.category}
                                        </span>
                                    </div>

                                    <div className="mt-2 truncate text-lg font-extrabold text-white">{current.title}</div>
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

                                {/* bidding panel */}
                                <div className="flex flex-col justify-between rounded-2xl border border-white/10 bg-white/[0.03] p-5">
                                    <div>
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <div className="text-xs font-semibold text-white/60">Current bid</div>
                                                <div className="mt-1 text-3xl font-extrabold tracking-tight text-white">
                                                    {current.price}
                                                </div>
                                            </div>

                                            <div className="text-right">
                                                <div className="text-xs font-semibold text-white/60">Time left</div>
                                                <div className="mt-1 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-sm font-semibold text-white/85">
                                                    <Timer className="h-4 w-4 text-emerald-300" />
                                                    02:14:33
                                                </div>
                                            </div>
                                        </div>

                                        <div className="mt-5 grid gap-3">
                                            <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
                                                <div className="flex items-center gap-2 text-sm font-semibold text-white/80">
                                                    <ShieldCheck className="h-4 w-4 text-emerald-300" />
                                                    Verified seller • Live auction
                                                </div>
                                                <div className="mt-1 text-xs text-white/55">
                                                    Demo UI now — next we’ll connect real bids + websocket updates.
                                                </div>
                                            </div>

                                            <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
                                                <div className="flex items-center gap-2 text-sm font-semibold text-white/80">
                                                    <BadgePercent className="h-4 w-4 text-cyan-300" />
                                                    Bid increment (demo): LKR 25,000
                                                </div>
                                                <div className="mt-3 flex flex-wrap gap-2">
                                                    {["+25,000", "+50,000", "+100,000"].map((t) => (
                                                        <button
                                                            key={t}
                                                            type="button"
                                                            className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-semibold text-white/75 transition hover:bg-white/10"
                                                        >
                                                            {t}
                                                        </button>
                                                    ))}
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
                                    </div>
                                </div>
                            </div>

                            {/* footer hint */}
                            <div className="relative flex items-center justify-between border-t border-white/10 px-6 py-3 text-xs text-white/45">
                                <span>ESC to close</span>
                                <span>Deal It • Live Lots</span>
                            </div>
                        </div>
                    </div>,
                    document.body
                )}
        </>
    );
}
