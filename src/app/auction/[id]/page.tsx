"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
    AlertCircle,
    ArrowLeft,
    CheckCircle,
    Clock,
    Gavel,
    Heart,
    Info,
    Minus,
    Plus,
    Share2,
    Shield,
    Star,
    Users,
    Zap,
} from "lucide-react";

import AppNavbar from "@/components/layout/AppNavbar";
import AppFooter from "@/components/layout/AppFooter";
import { apiFetch, checkProfileCompletion, getUserContext, resolveMediaUrl } from "@/lib/api";
import { formatCurrency } from "@/lib/format";
import { useCountdown } from "@/hooks/useCountdown";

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
    created_by: string;
    created_at: string;
    images: ProductImage[];
};

type AuctionStats = {
    total_bids: number;
    unique_bid_count: number;
    lowest_unique_bid: number | null;
    lowest_unique_bidder_id: string | null;
};

type Auction = {
    id: string;
    status: "DRAFT" | "LIVE" | "ENDED";
    start_time: string;
    end_time: string;
    starting_price: number;
    created_at: string;
    product: Product;
    winner_user_id: string | null;
    winning_amount: number | null;
    winner_message: string | null;
    stats: AuctionStats;
};

type Bid = {
    id: string;
    auction_id: string;
    user_id: string;
    user_name: string;
    amount: number;
    created_at: string;
    is_unique: boolean;
};

function AuctionCountdown({ endTime }: { endTime: string }) {
    const { timeLeft, isExpired } = useCountdown(endTime);
    const isUrgent = timeLeft.days === 0 && timeLeft.hours < 1;

    if (isExpired) {
        return (
            <div className="rounded-2xl border border-rose-500/20 bg-rose-500/10 p-6 text-center">
                <span className="text-2xl font-bold text-rose-400">Auction Ended</span>
            </div>
        );
    }

    return (
        <div
            className={[
                "rounded-2xl border p-4",
                isUrgent
                    ? "border-rose-500/20 bg-rose-500/10"
                    : "border-[var(--color-border)] bg-[var(--color-bg-card)]",
            ].join(" ")}
        >
            <div className="mb-3 flex items-center gap-2">
                <Clock
                    className={[
                        "h-4 w-4",
                        isUrgent ? "animate-pulse text-rose-400" : "text-emerald-400",
                    ].join(" ")}
                />
                <span className="text-xs font-semibold uppercase text-[var(--color-text-muted)]">
                    {isUrgent ? "Ending Soon!" : "Time Remaining"}
                </span>
            </div>
            <div className="grid grid-cols-4 gap-2">
                {[
                    { v: timeLeft.days, l: "Days" },
                    { v: timeLeft.hours, l: "Hrs" },
                    { v: timeLeft.minutes, l: "Min" },
                    { v: timeLeft.seconds, l: "Sec" },
                ].map((t) => (
                    <div
                        key={t.l}
                        className={[
                            "rounded-xl p-3 text-center",
                            isUrgent ? "bg-rose-500/15" : "bg-[var(--color-bg-tertiary)]",
                        ].join(" ")}
                    >
                        <span
                            className={[
                                "block text-2xl font-bold",
                                isUrgent ? "text-rose-400" : "text-[var(--color-text-primary)]",
                            ].join(" ")}
                        >
                            {String(t.v).padStart(2, "0")}
                        </span>
                        <span className="text-xs text-[var(--color-text-muted)]">{t.l}</span>
                    </div>
                ))}
            </div>
        </div>
    );
}

function BidHistory({
    bids,
    currentUserId,
}: {
    bids: Bid[];
    currentUserId: string;
}) {
    return (
        <div className="space-y-2">
            {bids.slice(0, 8).map((bid, i) => {
                const isCurrentUser = bid.user_id === currentUserId;
                return (
                    <div
                        key={bid.id}
                        className={[
                            "flex items-center gap-3 rounded-xl border p-3",
                            bid.is_unique
                                ? "border-emerald-500/30 bg-emerald-500/10"
                                : "border-[var(--color-border)] bg-[var(--color-bg-card)]",
                        ].join(" ")}
                    >
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-emerald-400 to-cyan-400 text-sm font-bold text-white">
                            {(bid.user_name || "U").charAt(0)}
                        </div>
                        <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2">
                                <span className="text-sm font-semibold text-[var(--color-text-primary)]">
                                    {isCurrentUser ? "You" : bid.user_name || "Bidder"}
                                </span>
                                {i === 0 && <span className="badge badge-live text-xs">Latest</span>}
                                {bid.is_unique ? (
                                    <span className="badge badge-live text-xs">Unique</span>
                                ) : (
                                    <span className="badge border-white/10 text-white/60 text-xs">
                                        Duplicate
                                    </span>
                                )}
                            </div>
                            <span className="text-xs text-[var(--color-text-muted)]">
                                {new Date(bid.created_at).toLocaleTimeString()}
                            </span>
                        </div>
                        <span className="text-sm font-bold text-[var(--color-text-primary)]">
                            {formatCurrency(bid.amount)}
                        </span>
                    </div>
                );
            })}
        </div>
    );
}

export default function AuctionPage() {
    const params = useParams();
    const auctionId = useMemo(() => String(params.id ?? ""), [params.id]);

    const [auction, setAuction] = useState<Auction | null>(null);
    const [bids, setBids] = useState<Bid[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [bidAmount, setBidAmount] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [successMessage, setSuccessMessage] = useState<string | null>(null);
    const [isWatched, setIsWatched] = useState(false);
    const [winnerPromptShown, setWinnerPromptShown] = useState(false);

    const { userId } = getUserContext();

    const loadAuction = async () => {
        if (!auctionId) return;
        setLoading(true);
        try {
            const [auctionData, bidData] = await Promise.all([
                apiFetch<Auction>(`/api/v1/auctions/${auctionId}`),
                apiFetch<{ items: Bid[] }>(`/api/v1/auctions/${auctionId}/bids?limit=20`),
            ]);
            setAuction(auctionData);
            setBids(bidData.items);
            setError(null);
        } catch (err) {
            const message = err instanceof Error ? err.message : "Failed to load auction.";
            setError(message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        void loadAuction();
    }, [auctionId]);

    useEffect(() => {
        if (auction && bidAmount === "") {
            setBidAmount(String(Math.max(auction.starting_price, 1)));
        }
    }, [auction, bidAmount]);

    useEffect(() => {
        if (typeof window === "undefined") return;
        if (!auction || winnerPromptShown) return;
        if (auction.winner_user_id !== userId) return;
        checkProfileCompletion().then((completion) => {
            if (!completion.isComplete) {
                window.dispatchEvent(
                    new CustomEvent("open-profile-completion", {
                        detail: { reason: "auction-won" },
                    }),
                );
            }
            setWinnerPromptShown(true);
        });
    }, [auction, userId, winnerPromptShown]);

    const currentLowestUnique = auction?.stats.lowest_unique_bid ?? null;
    const isUserWinning =
        auction?.stats.lowest_unique_bidder_id &&
        auction.stats.lowest_unique_bidder_id === userId;

    const userUniqueBids = bids
        .filter((bid) => bid.user_id === userId && bid.is_unique)
        .map((bid) => bid.amount);
    const userBestUnique = userUniqueBids.length
        ? Math.min(...userUniqueBids)
        : null;

    const handlePlaceBid = async () => {
        if (!auction) return;
        setSuccessMessage(null);
        setError(null);

        const amount = Number(bidAmount);
        if (!Number.isInteger(amount) || amount <= 0) {
            setError("Bid must be a positive whole number.");
            return;
        }

        if (auction.status !== "LIVE") {
            setError("Bidding is only available while the auction is live.");
            return;
        }

        if (isSubmitting) return;
        setIsSubmitting(true);

        const idempotencyKey = crypto.randomUUID();
        try {
            await apiFetch(`/api/v1/auctions/${auction.id}/bids`, {
                method: "POST",
                idempotencyKey,
                body: JSON.stringify({ amount }),
            });
            setSuccessMessage("Bid submitted. Unique bids win at the lowest amount.");
            await loadAuction();
        } catch (err) {
            const message = err instanceof Error ? err.message : "Failed to place bid.";
            setError(message);
        } finally {
            setIsSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-[var(--color-bg-primary)]">
                <AppNavbar />
                <div className="mx-auto flex max-w-4xl items-center justify-center py-24 text-white/60">
                    Loading auction...
                </div>
                <AppFooter />
            </div>
        );
    }

    if (!auction) {
        return (
            <div className="min-h-screen bg-[var(--color-bg-primary)]">
                <AppNavbar />
                <div className="mx-auto flex max-w-4xl items-center justify-center py-24">
                    <div className="text-center">
                        <h1 className="text-xl font-bold text-white">Auction Not Found</h1>
                        <p className="mt-2 text-white/60">This auction is unavailable.</p>
                        <Link href="/auctions" className="btn btn-primary mt-6">
                            Browse Auctions
                        </Link>
                    </div>
                </div>
                <AppFooter />
            </div>
        );
    }

    const productImage = auction.product.images?.[0]?.url
        ? resolveMediaUrl(auction.product.images[0].url)
        : null;

    return (
        <div className="min-h-screen bg-[var(--color-bg-primary)]">
            <div className="pointer-events-none fixed inset-0 overflow-hidden">
                <div className="absolute -left-40 -top-40 h-[600px] w-[600px] rounded-full bg-[var(--color-glow-primary)] blur-3xl opacity-20" />
            </div>

            <div className="relative z-10 flex min-h-screen flex-col">
                <AppNavbar />

                <main className="flex-1 py-6 sm:py-8">
                    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                        <nav className="mb-6 flex items-center gap-2 text-sm">
                            <Link
                                href="/auctions"
                                className="flex items-center gap-1 text-[var(--color-text-muted)] hover:text-emerald-400"
                            >
                                <ArrowLeft className="h-4 w-4" />
                                Back
                            </Link>
                            <span className="text-[var(--color-text-muted)]">/</span>
                            <span className="text-[var(--color-text-secondary)]">{auction.id}</span>
                        </nav>

                        <div className="grid gap-8 lg:grid-cols-[1fr_400px]">
                            <div className="space-y-6">
                                <div className="card p-4 sm:p-6">
                                    <div className="relative aspect-square w-full overflow-hidden rounded-2xl bg-gradient-to-br from-[var(--color-bg-tertiary)] to-[var(--color-bg-secondary)]">
                                        {productImage ? (
                                            <Image
                                                src={productImage}
                                                alt={auction.product.title}
                                                fill
                                                priority
                                                className="object-contain p-8 drop-shadow-2xl"
                                            />
                                        ) : (
                                            <div className="flex h-full items-center justify-center text-sm text-white/40">
                                                No image uploaded
                                            </div>
                                        )}
                                        <div className="absolute left-4 top-4">
                                            <span className="badge badge-live text-xs">{auction.status}</span>
                                        </div>
                                        <div className="absolute right-4 top-4 flex gap-2">
                                            <button
                                                onClick={() => setIsWatched(!isWatched)}
                                                className={[
                                                    "flex h-10 w-10 items-center justify-center rounded-xl",
                                                    isWatched
                                                        ? "bg-rose-500 text-white"
                                                        : "bg-black/30 text-white",
                                                ].join(" ")}
                                                aria-label="Watch auction"
                                            >
                                                <Heart
                                                    className={[
                                                        "h-5 w-5",
                                                        isWatched ? "fill-current" : "",
                                                    ].join(" ")}
                                                />
                                            </button>
                                            <button
                                                className="flex h-10 w-10 items-center justify-center rounded-xl bg-black/30 text-white"
                                                aria-label="Share auction"
                                            >
                                                <Share2 className="h-5 w-5" />
                                            </button>
                                        </div>
                                    </div>
                                </div>

                                <div className="card p-6">
                                    <span className="text-xs font-bold text-[var(--color-text-muted)]">
                                        {auction.product.category}
                                    </span>
                                    <h1 className="mt-1 text-2xl font-bold text-[var(--color-text-primary)] sm:text-3xl">
                                        {auction.product.title}
                                    </h1>
                                    <p className="text-lg text-[var(--color-text-tertiary)]">
                                        {auction.product.brand ? `${auction.product.brand} • ` : ""}
                                        {auction.product.condition}
                                    </p>

                                    <div className="my-6 flex flex-wrap gap-4 text-sm text-white/70">
                                        <span className="flex items-center gap-1.5">
                                            <Users className="h-4 w-4 text-cyan-400" />
                                            {bids.length} bids
                                        </span>
                                        <span className="flex items-center gap-1.5">
                                            <Gavel className="h-4 w-4 text-emerald-400" />
                                            {auction.stats.unique_bid_count} unique bids
                                        </span>
                                        <span className="flex items-center gap-1.5">
                                            <Shield className="h-4 w-4 text-indigo-400" />
                                            Verified seller
                                        </span>
                                    </div>

                                    <h3 className="mb-2 text-sm font-semibold">Description</h3>
                                    <p className="mb-6 leading-relaxed text-[var(--color-text-tertiary)]">
                                        {auction.product.description}
                                    </p>

                                    <h3 className="mb-3 text-sm font-semibold">Auction Snapshot</h3>
                                    <div className="grid gap-3 sm:grid-cols-2">
                                        <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-3">
                                            <span className="text-xs text-[var(--color-text-muted)]">
                                                Starting Price
                                            </span>
                                            <p className="text-sm font-semibold text-[var(--color-text-primary)]">
                                                {formatCurrency(auction.starting_price)}
                                            </p>
                                        </div>
                                        <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-3">
                                            <span className="text-xs text-[var(--color-text-muted)]">
                                                Lowest Unique Bid
                                            </span>
                                            <p className="text-sm font-semibold text-[var(--color-text-primary)]">
                                                {currentLowestUnique
                                                    ? formatCurrency(currentLowestUnique)
                                                    : "No unique bids yet"}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div className="card p-6">
                                    <h3 className="mb-4 text-sm font-semibold">Seller Information</h3>
                                    <div className="flex items-center gap-4">
                                        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-emerald-400 to-cyan-400 text-xl font-bold text-white">
                                            S
                                        </div>
                                        <div className="flex-1">
                                            <div className="flex items-center gap-2">
                                                <span className="font-semibold text-[var(--color-text-primary)]">
                                                    Verified Seller
                                                </span>
                                                <span className="badge badge-live">
                                                    <Shield className="h-3 w-3" />
                                                    Verified
                                                </span>
                                            </div>
                                            <div className="mt-1 flex items-center gap-3 text-sm text-[var(--color-text-muted)]">
                                                <span className="flex items-center gap-1">
                                                    <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                                                    4.9
                                                </span>
                                                <span>1.2k sales</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-6">
                                <div className="lg:sticky lg:top-24">
                                    <div className="card space-y-6 p-6">
                                        <AuctionCountdown endTime={auction.end_time} />

                                        <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-4">
                                            <span className="text-xs uppercase text-[var(--color-text-muted)]">
                                                Your Status
                                            </span>
                                            <div className="mt-2 space-y-1 text-sm">
                                                <p className="text-[var(--color-text-secondary)]">
                                                    {isUserWinning
                                                        ? `You are winning with ${formatCurrency(
                                                              currentLowestUnique ?? 0
                                                          )}`
                                                        : "You are not winning yet."}
                                                </p>
                                                <p className="text-[var(--color-text-tertiary)]">
                                                    {userBestUnique
                                                        ? `Your best unique bid: ${formatCurrency(
                                                              userBestUnique
                                                          )}`
                                                        : "You have no unique bids yet."}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-4">
                                            <span className="text-xs uppercase text-[var(--color-text-muted)]">
                                                Place a Bid
                                            </span>
                                            <div className="mt-4 space-y-3">
                                                <div className="flex items-center gap-2">
                                                    <button
                                                        onClick={() =>
                                                            setBidAmount((prev) => {
                                                                const next = Math.max(
                                                                    1,
                                                                    (Number(prev) || 1) - 1
                                                                );
                                                                return String(next);
                                                            })
                                                        }
                                                        className="btn btn-secondary p-3"
                                                    >
                                                        <Minus className="h-4 w-4" />
                                                    </button>
                                                    <div className="flex-1">
                                                        <input
                                                            value={bidAmount}
                                                            onChange={(e) => {
                                                                const next = e.target.value;
                                                                if (next === "" || /^[0-9]+$/.test(next)) {
                                                                    setBidAmount(next);
                                                                }
                                                            }}
                                                            inputMode="numeric"
                                                            pattern="[0-9]*"
                                                            className="input text-center text-xl font-bold"
                                                            placeholder="Enter bid"
                                                        />
                                                    </div>
                                                    <button
                                                        onClick={() =>
                                                            setBidAmount((prev) => {
                                                                const next = (Number(prev) || 0) + 1;
                                                                return String(next);
                                                            })
                                                        }
                                                        className="btn btn-secondary p-3"
                                                    >
                                                        <Plus className="h-4 w-4" />
                                                    </button>
                                                </div>

                                                <button
                                                    onClick={handlePlaceBid}
                                                    disabled={isSubmitting}
                                                    className={[
                                                        "btn w-full py-4 text-base",
                                                        isSubmitting ? "bg-white/10 text-white/60" : "btn-primary",
                                                    ].join(" ")}
                                                >
                                                    {isSubmitting ? (
                                                        <>
                                                            <div className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                                                            Placing Bid...
                                                        </>
                                                    ) : (
                                                        <>
                                                            <Gavel className="h-5 w-5" />
                                                            Place Bid
                                                            <Zap className="h-5 w-5 animate-pulse" />
                                                        </>
                                                    )}
                                                </button>

                                                {error && (
                                                    <div className="flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-300">
                                                        <AlertCircle className="h-4 w-4" />
                                                        {error}
                                                    </div>
                                                )}

                                                {successMessage && (
                                                    <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-300">
                                                        <CheckCircle className="h-4 w-4" />
                                                        {successMessage}
                                                    </div>
                                                )}

                                                <p className="flex items-center justify-center gap-1 text-xs text-[var(--color-text-muted)]">
                                                    <Info className="h-3.5 w-3.5" />
                                                    Bids must be positive whole numbers. Lowest unique wins.
                                                </p>
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-2 gap-3">
                                            <div className="flex items-center gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-3">
                                                <Shield className="h-5 w-5 text-emerald-400" />
                                                <span className="text-xs">Buyer Protected</span>
                                            </div>
                                            <div className="flex items-center gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-3">
                                                <CheckCircle className="h-5 w-5 text-emerald-400" />
                                                <span className="text-xs">Authenticated</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="card mt-6 p-6">
                                        <div className="mb-4 flex items-center justify-between">
                                            <h3 className="font-semibold">Bid History</h3>
                                            <span className="text-xs text-[var(--color-text-muted)]">
                                                {bids.length} bids
                                            </span>
                                        </div>
                                        <BidHistory bids={bids} currentUserId={userId} />
                                    </div>

                                    {auction.status === "ENDED" && (
                                        <div className="card mt-6 p-6">
                                            <h3 className="mb-2 font-semibold">Winner</h3>
                                            <p className="text-sm text-[var(--color-text-secondary)]">
                                                {auction.winning_amount && auction.winner_user_id
                                                    ? `Winner: ${auction.winner_user_id} with ${formatCurrency(
                                                          auction.winning_amount
                                                      )}`
                                                    : auction.winner_message || "No unique minimum bid."}
                                            </p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </main>

                <AppFooter />
            </div>
        </div>
    );
}

