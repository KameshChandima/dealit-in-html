"use client";

import { useEffect, useMemo, useState, useRef } from "react";
import { Sparkles, ChevronRight } from "lucide-react";

// ============================================================
// IMPORTANT: Adjust this import to match your project structure
// ============================================================
import LotDetailModal, { type LotItem } from "./LotDetailModal";
import LiveLotCard from "./LiveLotCard";
import ProductsGalleryModal, {
    type GalleryProduct,
} from "./ProductsGalleryModal";

// Re-export type for convenience
export type Item = LotItem;

const STATUS_POOL = ["Live", "Ending Soon", "New", "Hot"] as const;
const CONDITIONS = ["New", "Excellent", "Good", "Fair"] as const;
const CATEGORY_POOL = ["Watches", "Jewelry", "Electronics", "Fashion", "Cameras"];
const BRAND_POOL = [
    "Rolex",
    "Omega",
    "Apple",
    "Sony",
    "Cartier",
    "Nike",
    "Samsung",
    "Leica",
    "Canon",
];

function createGalleryProducts(items: Item[], now: number): GalleryProduct[] {
    const base = items.map((item, index) => ({
        ...item,
        status: STATUS_POOL[index % STATUS_POOL.length],
        condition: CONDITIONS[index % CONDITIONS.length],
        endAt: item.endAt ?? new Date(now + (20 + index * 5) * 60_000),
    }));

    const generated: GalleryProduct[] = Array.from({ length: 60 }).map((_, i) => {
        const id = `AUC-${300 + i}`;
        const brand = BRAND_POOL[i % BRAND_POOL.length];
        const category = CATEGORY_POOL[i % CATEGORY_POOL.length];
        const priceValue = 150_000 + (i * 175_000);
        const status = STATUS_POOL[i % STATUS_POOL.length];
        const condition = CONDITIONS[i % CONDITIONS.length];
        const itemModels = ["2024 Edition", "Special Series", "Limited Release", "Pro Version"];
        const model = itemModels[i % itemModels.length];
        return {
            id,
            title: `${brand} ${category} ${model}`,
            subtitle: `Authenticity Verified • ${condition}`,
            price: `LKR ${priceValue.toLocaleString("en-US")}`,
            brand,
            category,
            image: items[i % items.length]?.image ?? items[0]?.image ?? "",
            tag: status,
            endAt: new Date(now + (15 + (i % 50)) * 60_000),
            status,
            condition,
        };
    });

    return [...base, ...generated];
}

// ============================================================
// Main Component
// ============================================================
export default function LiveLots({
    items,
    activeIndex,
    onSelectAction,
}: {
    items: Item[];
    activeIndex: number;
    onSelectAction: (index: number) => void;
}) {
    const [seedNow, setSeedNow] = useState<number | null>(null);
    const [modalOpen, setModalOpen] = useState(false);
    const [modalIndex, setModalIndex] = useState<number>(activeIndex);
    const [modalItems, setModalItems] = useState<Item[]>(items);
    const [galleryOpen, setGalleryOpen] = useState(false);
    const viewAllRef = useRef<HTMLButtonElement>(null);
    const galleryItems = useMemo(
        () => (seedNow ? createGalleryProducts(items, seedNow) : []),
        [items, seedNow],
    );

    useEffect(() => {
        const tick = window.setTimeout(() => {
            setSeedNow(Date.now());
        }, 0);
        return () => window.clearTimeout(tick);
    }, []);

    useEffect(() => {
        // Sync modal index asynchronously when the active index changes and
        // the modal is closed, to avoid calling setState directly in the
        // effect body.
        if (modalOpen) return;
        const id = setTimeout(() => {
            setModalIndex(activeIndex);
            setModalItems(items);
        }, 0);
        return () => clearTimeout(id);
    }, [activeIndex, modalOpen, items]);

    useEffect(() => {
        if (typeof window === "undefined") return;
        const handleOpenGallery = () => setGalleryOpen(true);
        window.addEventListener("open-products-gallery", handleOpenGallery);
        return () => window.removeEventListener("open-products-gallery", handleOpenGallery);
    }, []);

    useEffect(() => {
        if (typeof window === "undefined") return;
        const handleOpenLotDetail = (event: Event) => {
            const detail = (event as CustomEvent).detail as Item | undefined;
            if (!detail) return;
            const normalized: Item = {
                ...detail,
                subtitle: detail.subtitle ?? "",
                price: detail.price ?? "LKR 0",
                tag: detail.tag ?? "Featured",
                brand: detail.brand ?? "Other",
                category: detail.category ?? "Watches",
                image: detail.image ?? items[0]?.image ?? "",
                endAt: detail.endAt ?? new Date(Date.now() + 30 * 60_000),
                prefillBidAmount: detail.prefillBidAmount,
            };
            setModalItems([normalized]);
            setModalIndex(0);
            setModalOpen(true);
        };
        window.addEventListener("open-lot-detail-modal", handleOpenLotDetail as EventListener);
        return () =>
            window.removeEventListener(
                "open-lot-detail-modal",
                handleOpenLotDetail as EventListener,
            );
    }, [items]);

    const openModal = (idx: number, sourceItems: Item[] = items) => {
        if (sourceItems === items) onSelectAction(idx);
        setModalItems(sourceItems);
        setModalIndex(idx);
        setModalOpen(true);
    };

    const handlePrev = () => {
        const newIndex = (modalIndex - 1 + modalItems.length) % modalItems.length;
        setModalIndex(newIndex);
        if (modalItems === items) onSelectAction(newIndex);
    };

    const handleNext = () => {
        const newIndex = (modalIndex + 1) % modalItems.length;
        setModalIndex(newIndex);
        if (modalItems === items) onSelectAction(newIndex);
    };

    return (
        <>
            <div className="mt-6">
                {/* Header */}
                <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                        <div className="flex items-center gap-2">
                            <div className="relative">
                                <Sparkles className="h-5 w-5 text-[#0F828C]" />
                                <div className="absolute inset-0 animate-ping">
                                    <Sparkles className="h-5 w-5 text-[#0F828C] opacity-50" />
                                </div>
                            </div>
                            <span className="text-base font-bold text-slate-900 dark:text-white">Live Lots</span>
                        </div>
                        <span className="rounded-full bg-[#0F828C]/10 border border-[#0F828C]/30 px-2.5 py-1 text-xs font-bold text-[#0F828C] dark:text-emerald-400">
                            {items.length} Active
                        </span>
                    </div>
                    <button
                        ref={viewAllRef}
                        type="button"
                        onClick={() => setGalleryOpen(true)}
                        className="group flex items-center gap-1 text-sm text-slate-600 transition hover:text-slate-900 dark:text-white/50 dark:hover:text-white"
                    >
                        View all
                        <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </button>
                </div>

                {/* Grid */}
                <div className="grid grid-flow-col auto-cols-[minmax(280px,88vw)] gap-4 overflow-x-auto pb-4 snap-x snap-mandatory md:grid-flow-row md:auto-cols-auto md:grid-cols-2 md:overflow-visible md:snap-none lg:grid-cols-3 scrollbar-hide">
                    {items.map((item, idx) => {
                        const active = idx === activeIndex;
                        return (
                            <LiveLotCard
                                key={item.id}
                                item={item}
                                active={active}
                                onClickAction={() => openModal(idx)}
                                className="snap-start lg:min-w-0"
                            />
                        );
                    })}
                </div>
            </div>

            {modalItems[modalIndex] && (
                <LotDetailModal
                    item={modalItems[modalIndex]}
                    isOpen={modalOpen}
                    onCloseAction={() => setModalOpen(false)}
                    onPrevAction={handlePrev}
                    onNextAction={handleNext}
                    showNavigation={true}
                    currentIndex={modalIndex}
                    totalItems={modalItems.length}
                />
            )}

            <ProductsGalleryModal
                isOpen={galleryOpen}
                onCloseAction={() => setGalleryOpen(false)}
                initialProducts={galleryItems}
                onProductClickAction={(product) => {
                    const index = galleryItems.findIndex((x) => x.id === product.id);
                    if (index >= 0) {
                        setGalleryOpen(false);
                        openModal(index, galleryItems);
                    }
                }}
                triggerRef={viewAllRef}
            />

            <style jsx global>{`
                .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
                .scrollbar-hide::-webkit-scrollbar { display: none; }
            `}</style>
        </>
    );
}
