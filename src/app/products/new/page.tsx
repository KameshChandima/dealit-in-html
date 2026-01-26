"use client";

import { useMemo, useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import { Calendar, CheckCircle, ImagePlus, Plus } from "lucide-react";

import { apiFetch } from "@/lib/api";

const emptyForm = {
    title: "",
    description: "",
    category: "",
    condition: "",
    brand: "",
};

type ProductImage = {
    id: string;
    url: string;
    filename: string;
    mime_type: string;
    size: number;
    created_at: string;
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

type Auction = {
    id: string;
    status: "DRAFT" | "LIVE" | "ENDED";
    start_time: string;
    end_time: string;
};

export default function ProductCreatePage() {
    const [form, setForm] = useState(emptyForm);
    const [product, setProduct] = useState<Product | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);
    const [files, setFiles] = useState<FileList | null>(null);
    const [uploading, setUploading] = useState(false);
    const [auction, setAuction] = useState<Auction | null>(null);
    const [startingPrice, setStartingPrice] = useState("100");

    const nowIso = useMemo(() => new Date().toISOString().slice(0, 16), []);

    const handleChange =
        (field: keyof typeof form) =>
        (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setForm((prev) => ({ ...prev, [field]: e.target.value }));
    };

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        setError(null);
        setSuccess(null);

        try {
            const created = await apiFetch<Product>("/api/v1/products", {
                method: "POST",
                body: JSON.stringify({
                    title: form.title.trim(),
                    description: form.description.trim(),
                    category_name: form.category.trim(),
                    condition: form.condition.trim(),
                    brand: form.brand.trim() || null,
                }),
            });
            setProduct(created);
            setSuccess("Product created. Upload images or launch an auction.");
            setForm(emptyForm);
        } catch (err) {
            const message = err instanceof Error ? err.message : "Failed to create product.";
            setError(message);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleUpload = async () => {
        if (!product || !files || files.length === 0) return;
        setUploading(true);
        setError(null);
        setSuccess(null);

        try {
            const formData = new FormData();
            Array.from(files).forEach((file) => formData.append("files", file));

            const updated = await apiFetch<Product>(`/api/v1/products/${product.id}/images`, {
                method: "POST",
                body: formData,
            });
            setProduct(updated);
            setSuccess("Images uploaded successfully.");
            setFiles(null);
        } catch (err) {
            const message = err instanceof Error ? err.message : "Failed to upload images.";
            setError(message);
        } finally {
            setUploading(false);
        }
    };

    const handleCreateAuction = async () => {
        if (!product) return;
        setError(null);
        setSuccess(null);

        try {
            const startTime = new Date().toISOString();
            const endTime = new Date(Date.now() + 60 * 60 * 1000).toISOString();
            const created = await apiFetch<Auction>("/api/v1/auctions", {
                method: "POST",
                body: JSON.stringify({
                    product_id: product.id,
                    start_time: startTime,
                    end_time: endTime,
                    starting_price: Number(startingPrice) || 1,
                }),
            });
            setAuction(created);
            setSuccess("Auction created. You can start it from the auctions list.");
        } catch (err) {
            const message = err instanceof Error ? err.message : "Failed to create auction.";
            setError(message);
        }
    };

    return (
        <div className="min-h-screen bg-[var(--color-bg-primary)] px-4 py-10 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-4xl">
                <div className="mb-8">
                    <Link href="/products" className="text-sm text-white/60 hover:text-white">
                        ? Back to products
                    </Link>
                    <h1 className="mt-4 text-3xl font-bold text-white">Create Product</h1>
                    <p className="mt-2 text-sm text-white/60">
                        Add products to the catalog and upload images before starting auctions.
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6 rounded-2xl border border-white/10 bg-white/5 p-6">
                    <div className="grid gap-4 md:grid-cols-2">
                        <input
                            className="input"
                            placeholder="Title"
                            value={form.title}
                            onChange={handleChange("title")}
                            required
                        />
                        <input
                            className="input"
                            placeholder="Category"
                            value={form.category}
                            onChange={handleChange("category")}
                            required
                        />
                        <input
                            className="input"
                            placeholder="Condition"
                            value={form.condition}
                            onChange={handleChange("condition")}
                            required
                        />
                        <input
                            className="input"
                            placeholder="Brand (optional)"
                            value={form.brand}
                            onChange={handleChange("brand")}
                        />
                    </div>
                    <textarea
                        className="input h-32 resize-none"
                        placeholder="Description"
                        value={form.description}
                        onChange={handleChange("description")}
                        required
                    />
                    <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
                        <Plus className="h-4 w-4" />
                        {isSubmitting ? "Creating..." : "Create Product"}
                    </button>
                </form>

                {product && (
                    <div className="mt-8 space-y-6 rounded-2xl border border-white/10 bg-white/5 p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <h2 className="text-lg font-semibold text-white">Upload Images</h2>
                                <p className="text-sm text-white/60">
                                    Images are stored as files on the backend.
                                </p>
                            </div>
                            <span className="rounded-full bg-emerald-500/10 px-3 py-1 text-xs text-emerald-300">
                                {product.images?.length ?? 0} images
                            </span>
                        </div>
                        <div className="flex flex-col gap-4 md:flex-row md:items-center">
                            <input
                                type="file"
                                multiple
                                accept="image/*"
                                onChange={(e) => setFiles(e.target.files)}
                                className="block w-full text-sm text-white/70 file:mr-4 file:rounded-xl file:border-0 file:bg-white/10 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white hover:file:bg-white/20"
                            />
                            <button
                                type="button"
                                onClick={handleUpload}
                                className="btn btn-secondary"
                                disabled={uploading || !files || files.length === 0}
                            >
                                <ImagePlus className="h-4 w-4" />
                                {uploading ? "Uploading..." : "Upload"}
                            </button>
                        </div>
                    </div>
                )}

                {product && (
                    <div className="mt-8 space-y-4 rounded-2xl border border-white/10 bg-white/5 p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <h2 className="text-lg font-semibold text-white">Launch Auction</h2>
                                <p className="text-sm text-white/60">
                                    Create a 1-hour auction (you can start it from the auctions list).
                                </p>
                            </div>
                            <span className="rounded-full bg-cyan-500/10 px-3 py-1 text-xs text-cyan-300">
                                {auction ? auction.status : "Not created"}
                            </span>
                        </div>
                        <div className="flex flex-col gap-4 md:flex-row md:items-center">
                            <input
                                className="input"
                                value={startingPrice}
                                onChange={(e) => {
                                    const next = e.target.value;
                                    if (next === "" || /^[0-9]+$/.test(next)) {
                                        setStartingPrice(next);
                                    }
                                }}
                                placeholder="Starting price"
                                inputMode="numeric"
                                pattern="[0-9]*"
                            />
                            <button type="button" onClick={handleCreateAuction} className="btn btn-primary">
                                <Calendar className="h-4 w-4" />
                                Create Auction
                            </button>
                        </div>
                        {auction && (
                            <div className="text-xs text-white/50">
                                Auction created: {auction.id}
                            </div>
                        )}
                    </div>
                )}

                {(error || success) && (
                    <div className="mt-6 flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 p-4 text-sm">
                        {success ? (
                            <>
                                <CheckCircle className="h-4 w-4 text-emerald-400" />
                                <span className="text-emerald-200">{success}</span>
                            </>
                        ) : (
                            <span className="text-rose-300">{error}</span>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}

