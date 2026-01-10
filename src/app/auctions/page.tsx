// FILE LOCATION: dealit/src/app/auctions/page.tsx
// Create folder: src/app/auctions/
// Then create this file inside it

"use client";

import { useState, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { Search, Grid, List, SlidersHorizontal, ChevronDown, Gavel, Eye, Heart, Shield, X } from "lucide-react";
import AppNavbar from "@/components/layout/AppNavbar";
import AppFooter from "@/components/layout/AppFooter";
import { mockAuctionItems } from "@/data/mockData";
import { formatCurrency, getTagColor, formatTimeLeft } from "@/types/auction";
import { useCountdown } from "@/hooks/useAuction";

function MiniCountdown({ endTime }: { endTime: Date }) {
    const { timeLeft, isExpired } = useCountdown(endTime);
    if (isExpired) return <span className="text-[var(--color-accent-danger)]">Ended</span>;
    const isUrgent = timeLeft.days === 0 && timeLeft.hours < 1;
    return <span className={isUrgent ? "text-[var(--color-accent-danger)] animate-pulse" : ""}>{formatTimeLeft(endTime)}</span>;
}

const sortOptions = [
    { value: "ending-soon", label: "Ending Soon" },
    { value: "price-low", label: "Price: Low to High" },
    { value: "price-high", label: "Price: High to Low" },
    { value: "most-bids", label: "Most Bids" },
];

export default function AuctionsPage() {
    const [searchQuery, setSearchQuery] = useState("");
    const [sortBy, setSortBy] = useState("ending-soon");
    const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
    const [showFilters, setShowFilters] = useState(false);
    const [watchlist, setWatchlist] = useState<Set<string>>(new Set());

    const filteredItems = useMemo(() => {
        let items = [...mockAuctionItems];
        if (searchQuery) {
            const query = searchQuery.toLowerCase();
            items = items.filter(item => item.title.toLowerCase().includes(query) || item.subtitle.toLowerCase().includes(query));
        }
        switch (sortBy) {
            case "ending-soon": items.sort((a, b) => a.endTime.getTime() - b.endTime.getTime()); break;
            case "price-low": items.sort((a, b) => a.currentBid - b.currentBid); break;
            case "price-high": items.sort((a, b) => b.currentBid - a.currentBid); break;
            case "most-bids": items.sort((a, b) => b.bidCount - a.bidCount); break;
        }
        return items;
    }, [searchQuery, sortBy]);

    const toggleWatchlist = (itemId: string, e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setWatchlist(prev => {
            const next = new Set(prev);
            next.has(itemId) ? next.delete(itemId) : next.add(itemId);
            return next;
        });
    };

    return (
        <div className="min-h-screen flex flex-col bg-[var(--color-bg-primary)]">
            <div className="fixed inset-0 overflow-hidden pointer-events-none">
                <div className="absolute -left-40 -top-40 h-[600px] w-[600px] rounded-full bg-[var(--color-glow-primary)] blur-3xl opacity-20" />
                <div className="absolute -right-40 bottom-0 h-[500px] w-[500px] rounded-full bg-[var(--color-glow-secondary)] blur-3xl opacity-15" />
            </div>

            <div className="relative z-10 flex flex-col min-h-screen">
                <AppNavbar />

                <main className="flex-1 py-6 sm:py-8">
                    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                        <div className="mb-8">
                            <h1 className="text-3xl sm:text-4xl font-bold text-[var(--color-text-primary)] mb-2">Live Auctions</h1>
                            <p className="text-[var(--color-text-tertiary)]">{filteredItems.length} items available</p>
                        </div>

                        {/* Filters */}
                        <div className="flex flex-col lg:flex-row gap-4 mb-8">
                            <div className="relative flex-1">
                                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-[var(--color-text-muted)]" />
                                <input type="text" placeholder="Search auctions..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="input pl-12 pr-4 w-full" />
                                {searchQuery && <button onClick={() => setSearchQuery("")} className="absolute right-4 top-1/2 -translate-y-1/2"><X className="h-4 w-4" /></button>}
                            </div>

                            <div className="flex items-center gap-3">
                                <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="input py-3 px-4">
                                    {sortOptions.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                                </select>

                                <div className="flex rounded-xl border border-[var(--color-border)] overflow-hidden">
                                    <button onClick={() => setViewMode("grid")} className={`p-3 ${viewMode === "grid" ? "bg-[var(--color-accent-primary)] text-white" : "bg-[var(--color-bg-card)]"}`}>
                                        <Grid className="h-4 w-4" />
                                    </button>
                                    <button onClick={() => setViewMode("list")} className={`p-3 ${viewMode === "list" ? "bg-[var(--color-accent-primary)] text-white" : "bg-[var(--color-bg-card)]"}`}>
                                        <List className="h-4 w-4" />
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Results */}
                        <div className={viewMode === "grid" ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6" : "space-y-4"}>
                            {filteredItems.map((item) => (
                                <Link key={item.id} href={`/auction/${item.id}`} className={`card group transition-all duration-300 hover:shadow-xl hover:-translate-y-1 ${viewMode === "list" ? "flex flex-row p-4 gap-4" : "p-4"}`}>
                                    <div className={`relative overflow-hidden rounded-xl bg-gradient-to-br from-[var(--color-bg-tertiary)] to-[var(--color-bg-secondary)] ${viewMode === "list" ? "w-32 h-32 flex-shrink-0" : "aspect-square mb-4"}`}>
                                        <Image src={item.image} alt={item.title} fill className="object-contain p-4 drop-shadow-xl transition-transform duration-500 group-hover:scale-105" />
                                        <button onClick={(e) => toggleWatchlist(item.id, e)} className={`absolute top-2 right-2 h-8 w-8 rounded-lg flex items-center justify-center ${watchlist.has(item.id) ? "bg-[var(--color-accent-danger)] text-white" : "bg-black/30 text-white"}`}>
                                            <Heart className={`h-4 w-4 ${watchlist.has(item.id) ? "fill-current" : ""}`} />
                                        </button>
                                        <div className="absolute top-2 left-2"><span className={`badge ${getTagColor(item.tag)} text-xs`}>{item.tag}</span></div>
                                    </div>

                                    <div className={viewMode === "list" ? "flex-1 min-w-0" : ""}>
                                        <div className="mb-2">
                                            <span className="text-xs font-bold text-[var(--color-text-muted)]">{item.id}</span>
                                            <h3 className="text-base font-bold text-[var(--color-text-primary)] truncate">{item.title}</h3>
                                            <p className="text-sm text-[var(--color-text-tertiary)] truncate">{item.subtitle}</p>
                                        </div>

                                        <div className="flex items-center justify-between mb-3">
                                            <div>
                                                <span className="text-xs text-[var(--color-text-muted)]">Current Bid</span>
                                                <p className="text-lg font-bold text-[var(--color-text-primary)]">{formatCurrency(item.currentBid)}</p>
                                            </div>
                                            <div className="text-right">
                                                <span className="text-xs text-[var(--color-text-muted)]">Ends In</span>
                                                <p className="text-sm font-semibold"><MiniCountdown endTime={item.endTime} /></p>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-4 text-xs text-[var(--color-text-muted)]">
                                            <span className="flex items-center gap-1"><Gavel className="h-3.5 w-3.5" />{item.bidCount} bids</span>
                                            <span className="flex items-center gap-1"><Eye className="h-3.5 w-3.5" />{item.watchCount}</span>
                                            {item.seller.verified && <span className="flex items-center gap-1 text-[var(--color-accent-primary)]"><Shield className="h-3.5 w-3.5" />Verified</span>}
                                        </div>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    </div>
                </main>

                <AppFooter />
            </div>
        </div>
    );
}
