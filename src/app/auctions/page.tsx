"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Clock, Gavel, Sparkles } from "lucide-react";

import { apiFetch, resolveMediaUrl } from "@/lib/api";
import { formatCurrency } from "@/lib/format";

type ProductImage = {
    id: string;
    url: string;
};

type Product = {
    id: string;
    title: string;
    category: string;
    condition: string;
    brand?: string | null;
    images: ProductImage[];
};

type AuctionListItem = {
    id: string;
    status: "DRAFT" | "LIVE" | "ENDED";
    start_time: string;
    end_time: string;
    starting_price: number;
    product: Product;
    stats: {
        total_bids: number;
        lowest_unique_bid: number | null;
    };
};

export default function AuctionsPage() {
    const [auctions, setAuctions] = useState<AuctionListItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const load = async () => {
            try {
                const data = await apiFetch<{ items: AuctionListItem[] }>(
                    "/api/v1/auctions?limit=24"
                );
                setAuctions(data.items);
            } catch (err) {
                const message = err instanceof Error ? err.message : "Failed to load auctions.";
                setError(message);
            } finally {
                setLoading(false);
            }
        };

        void load();
    }, []);

    return (
        <div className="min-h-screen bg-[var(--color-bg-primary)] px-4 py-10 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-[1600px]">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-3xl font-bold text-white">Live Auctions</h1>
                        <p className="mt-2 text-sm text-white/60">
                            Lowest unique bids win. Track the leading unique bids in real time.
                        </p>
                    </div>
                    <Link
                        href="/products/new"
                        className="btn btn-primary inline-flex items-center gap-2"
                    >
                        <Sparkles className="h-4 w-4" />
                        Create a Product
                    </Link>
                </div>

                {loading && (
                    <div className="mt-12 text-sm text-white/60">Loading auctions...</div>
                )}

                {error && (
                    <div className="mt-6 rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-300">
                        {error}
                    </div>
                )}

                {!loading && !error && auctions.length === 0 && (
                    <div className="mt-12 rounded-2xl border border-white/10 bg-white/5 p-8 text-center text-white/60">
                        No auctions yet. Create a product and launch an auction.
                    </div>
                )}

                <div className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                    {auctions.map((auction) => {
                        const imageUrl = auction.product.images?.[0]?.url
                            ? resolveMediaUrl(auction.product.images[0].url)
                            : null;
                        return (
                            <Link
                                key={auction.id}
                                href={`/auction/${auction.id}`}
                                className="group rounded-2xl border border-white/10 bg-white/5 p-5 transition hover:border-emerald-500/40"
                            >
                                <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-white/5">
                                    {imageUrl ? (
                                        <Image
                                            src={imageUrl}
                                            alt={auction.product.title}
                                            fill
                                            className="object-cover transition duration-500 group-hover:scale-105"
                                        />
                                    ) : (
                                        <div className="flex h-full items-center justify-center text-xs text-white/40">
                                            No image
                                        </div>
                                    )}
                                    <span className="absolute left-3 top-3 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-semibold text-emerald-300">
                                        {auction.status}
                                    </span>
                                </div>

                                <div className="mt-4 flex items-center justify-between text-xs text-white/50">
                                    <span>{auction.product.category}</span>
                                    <span className="flex items-center gap-1">
                                        <Clock className="h-3.5 w-3.5" />
                                        {new Date(auction.end_time).toLocaleDateString()}
                                    </span>
                                </div>

                                <h3 className="mt-2 text-lg font-semibold text-white">
                                    {auction.product.title}
                                </h3>
                                <p className="text-sm text-white/60">
                                    {auction.product.brand ? `${auction.product.brand} • ` : ""}
                                    {auction.product.condition}
                                </p>

                                <div className="mt-4 flex items-center justify-between">
                                    <div>
                                        <p className="text-xs text-white/50">Lowest Unique</p>
                                        <p className="text-sm font-semibold text-white">
                                            {auction.stats.lowest_unique_bid
                                                ? formatCurrency(auction.stats.lowest_unique_bid)
                                                : "--"}
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-2 text-xs text-white/50">
                                        <Gavel className="h-4 w-4 text-emerald-400" />
                                        {auction.stats.total_bids} bids
                                    </div>
                                </div>
                            </Link>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
