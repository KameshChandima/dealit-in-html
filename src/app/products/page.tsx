"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Plus } from "lucide-react";

import { apiFetch, resolveMediaUrl } from "@/lib/api";

type ProductImage = {
    id: string;
    url: string;
};

type Product = {
    id: string;
    title: string;
    description: string;
    category: string;
    condition: string;
    brand?: string | null;
    images: ProductImage[];
};

export default function ProductsPage() {
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const load = async () => {
            try {
                const data = await apiFetch<{ items: Product[] }>("/api/v1/products?limit=24");
                setProducts(data.items);
            } catch (err) {
                const message = err instanceof Error ? err.message : "Failed to load products.";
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
                        <h1 className="text-3xl font-bold text-white">Products</h1>
                        <p className="mt-2 text-sm text-white/60">
                            Manage catalog entries before launching auctions.
                        </p>
                    </div>
                    <Link
                        href="/products/new"
                        className="btn btn-primary inline-flex items-center gap-2"
                    >
                        <Plus className="h-4 w-4" />
                        New Product
                    </Link>
                </div>

                {loading && (
                    <div className="mt-12 text-sm text-white/60">Loading products...</div>
                )}

                {error && (
                    <div className="mt-6 rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-300">
                        {error}
                    </div>
                )}

                {!loading && !error && products.length === 0 && (
                    <div className="mt-12 rounded-2xl border border-white/10 bg-white/5 p-8 text-center text-white/60">
                        No products yet. Add one to start an auction.
                    </div>
                )}

                <div className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                    {products.map((product) => {
                        const imageUrl = product.images?.[0]?.url
                            ? resolveMediaUrl(product.images[0].url)
                            : null;
                        return (
                            <div
                                key={product.id}
                                className="rounded-2xl border border-white/10 bg-white/5 p-5"
                            >
                                <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-white/5">
                                    {imageUrl ? (
                                        <Image
                                            src={imageUrl}
                                            alt={product.title}
                                            fill
                                            className="object-cover"
                                        />
                                    ) : (
                                        <div className="flex h-full items-center justify-center text-xs text-white/40">
                                            No image
                                        </div>
                                    )}
                                </div>
                                <div className="mt-4">
                                    <div className="text-xs text-white/50">{product.category}</div>
                                    <h3 className="mt-2 text-lg font-semibold text-white">
                                        {product.title}
                                    </h3>
                                    <p className="text-sm text-white/60">
                                        {product.brand ? `${product.brand} • ` : ""}
                                        {product.condition}
                                    </p>
                                    <p className="mt-3 line-clamp-2 text-sm text-white/50">
                                        {product.description}
                                    </p>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
