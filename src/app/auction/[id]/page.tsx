// FILE LOCATION: dealit/src/app/auction/[id]/page.tsx
// Create folder: src/app/auction/[id]/
// IMPORTANT: The folder name must be [id] with brackets!
// Then create this file inside it

"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Gavel, Heart, Share2, Shield, Clock, Eye, Users, Star, CheckCircle, Minus, Plus, Zap, Info } from "lucide-react";
import AppNavbar from "@/components/layout/AppNavbar";
import AppFooter from "@/components/layout/AppFooter";
import { mockAuctionItems, mockBids } from "@/data/mockData";
import { AuctionItem, Bid, formatCurrency, getTagColor } from "@/types/auction";
import { useCountdown } from "@/hooks/useAuction";

function AuctionCountdown({ endTime }: { endTime: Date }) {
    const { timeLeft, isExpired } = useCountdown(endTime);
    if (isExpired) return <div className="p-6 rounded-2xl bg-red-500/10 text-center"><span className="text-2xl font-bold text-red-500">Auction Ended</span></div>;
    const isUrgent = timeLeft.days === 0 && timeLeft.hours < 1;

    return (
        <div className={`p-4 rounded-2xl ${isUrgent ? "bg-red-500/10 border-red-500/20" : "bg-[var(--color-bg-card)] border-[var(--color-border)]"} border`}>
            <div className="flex items-center gap-2 mb-3">
                <Clock className={`h-4 w-4 ${isUrgent ? "text-red-500 animate-pulse" : "text-[var(--color-accent-primary)]"}`} />
                <span className="text-xs font-semibold text-[var(--color-text-muted)] uppercase">{isUrgent ? "Ending Soon!" : "Time Remaining"}</span>
            </div>
            <div className="grid grid-cols-4 gap-2">
                {[{ v: timeLeft.days, l: "Days" }, { v: timeLeft.hours, l: "Hrs" }, { v: timeLeft.minutes, l: "Min" }, { v: timeLeft.seconds, l: "Sec" }].map((t) => (
                    <div key={t.l} className={`text-center p-3 rounded-xl ${isUrgent ? "bg-red-500/20" : "bg-[var(--color-bg-tertiary)]"}`}>
                        <span className={`block text-2xl font-bold ${isUrgent ? "text-red-500" : "text-[var(--color-text-primary)]"}`}>{String(t.v).padStart(2, "0")}</span>
                        <span className="text-xs text-[var(--color-text-muted)]">{t.l}</span>
                    </div>
                ))}
            </div>
        </div>
    );
}

function BidHistory({ bids }: { bids: Bid[] }) {
    return (
        <div className="space-y-2">
            {bids.slice(0, 5).map((bid, i) => (
                <div key={bid.id} className={`flex items-center gap-3 p-3 rounded-xl ${i === 0 ? "bg-[var(--color-glow-primary)] border-[var(--color-accent-primary)]/30" : "bg-[var(--color-bg-card)] border-[var(--color-border)]"} border`}>
                    <div className="h-10 w-10 rounded-full bg-gradient-to-br from-emerald-400 to-cyan-400 flex items-center justify-center text-white text-sm font-bold">{bid.bidderName.charAt(0)}</div>
                    <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                            <span className="text-sm font-semibold text-[var(--color-text-primary)]">{bid.bidderName}</span>
                            {i === 0 && <span className="badge badge-live text-xs">Winning</span>}
                        </div>
                        <span className="text-xs text-[var(--color-text-muted)]">{new Date(bid.timestamp).toLocaleTimeString()}</span>
                    </div>
                    <span className="text-sm font-bold text-[var(--color-text-primary)]">{formatCurrency(bid.amount)}</span>
                </div>
            ))}
        </div>
    );
}

function BidInput({ currentBid, onPlaceBid }: { currentBid: number; onPlaceBid: (amount: number) => void }) {
    const minIncrement = 50000;
    const [bidAmount, setBidAmount] = useState(currentBid + minIncrement);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);

    const handleSubmit = async () => {
        if (bidAmount <= currentBid) return;
        setIsSubmitting(true);
        await new Promise(r => setTimeout(r, 1500));
        onPlaceBid(bidAmount);
        setIsSubmitting(false);
        setShowSuccess(true);
        setTimeout(() => setShowSuccess(false), 3000);
    };

    const quickBids = [{ label: "+50K", amount: currentBid + 50000 }, { label: "+100K", amount: currentBid + 100000 }, { label: "+250K", amount: currentBid + 250000 }];

    return (
        <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-[var(--color-bg-card)] border border-[var(--color-border)]">
                <span className="text-xs text-[var(--color-text-muted)] uppercase">Current Bid</span>
                <p className="text-3xl font-bold bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">{formatCurrency(currentBid)}</p>
            </div>

            <div className="p-4 rounded-2xl bg-[var(--color-bg-card)] border border-[var(--color-border)]">
                <label className="text-xs text-[var(--color-text-muted)] uppercase block mb-3">Your Bid</label>
                <div className="flex items-center gap-2">
                    <button onClick={() => setBidAmount(prev => Math.max(currentBid + minIncrement, prev - minIncrement))} className="btn btn-secondary p-3"><Minus className="h-4 w-4" /></button>
                    <div className="flex-1 relative">
                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]">LKR</span>
                        <input type="number" value={bidAmount} onChange={(e) => setBidAmount(Math.max(currentBid + minIncrement, Number(e.target.value)))} className="input pl-14 text-center text-xl font-bold" />
                    </div>
                    <button onClick={() => setBidAmount(prev => prev + minIncrement)} className="btn btn-secondary p-3"><Plus className="h-4 w-4" /></button>
                </div>
                <div className="flex gap-2 mt-3">
                    {quickBids.map((qb) => (
                        <button key={qb.label} onClick={() => setBidAmount(qb.amount)} className={`flex-1 py-2 px-3 rounded-xl text-sm font-semibold transition-all ${bidAmount === qb.amount ? "bg-[var(--color-accent-primary)] text-white" : "bg-[var(--color-bg-tertiary)] text-[var(--color-text-secondary)]"}`}>{qb.label}</button>
                    ))}
                </div>
            </div>

            <button onClick={handleSubmit} disabled={isSubmitting || bidAmount <= currentBid} className={`btn w-full py-4 text-base ${showSuccess ? "bg-emerald-500 text-white" : "btn-primary"}`}>
                {isSubmitting ? <><div className="h-5 w-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />Placing Bid...</> : showSuccess ? <><CheckCircle className="h-5 w-5" />Bid Placed!</> : <><Gavel className="h-5 w-5" />Place Bid - {formatCurrency(bidAmount)}<Zap className="h-5 w-5 animate-pulse" /></>}
            </button>
            <p className="text-xs text-[var(--color-text-muted)] text-center flex items-center justify-center gap-1"><Info className="h-3.5 w-3.5" />Minimum increment: {formatCurrency(minIncrement)}</p>
        </div>
    );
}

export default function AuctionPage() {
    const params = useParams();
    const [item, setItem] = useState<AuctionItem | null>(null);
    const [bids, setBids] = useState<Bid[]>(mockBids);
    const [isWatched, setIsWatched] = useState(false);

    useEffect(() => {
        const found = mockAuctionItems.find(i => i.id === params.id);
        if (found) setItem(found);
    }, [params.id]);

    const handlePlaceBid = (amount: number) => {
        if (!item) return;
        const newBid: Bid = { id: `bid-${Date.now()}`, auctionId: item.id, bidderId: "user-current", bidderName: "You", amount, timestamp: new Date(), isWinning: true, isAutoBid: false };
        setBids(prev => [newBid, ...prev.map(b => ({ ...b, isWinning: false }))]);
        setItem(prev => prev ? { ...prev, currentBid: amount, bidCount: prev.bidCount + 1 } : null);
    };

    if (!item) return <div className="min-h-screen flex flex-col bg-[var(--color-bg-primary)]"><AppNavbar /><div className="flex-1 flex items-center justify-center"><div className="text-center"><h1 className="text-xl font-bold mb-4">Auction Not Found</h1><Link href="/auctions" className="btn btn-primary">Browse Auctions</Link></div></div><AppFooter /></div>;

    return (
        <div className="min-h-screen flex flex-col bg-[var(--color-bg-primary)]">
            <div className="fixed inset-0 overflow-hidden pointer-events-none">
                <div className="absolute -left-40 -top-40 h-[600px] w-[600px] rounded-full bg-[var(--color-glow-primary)] blur-3xl opacity-20" />
            </div>

            <div className="relative z-10">
                <AppNavbar />

                <main className="flex-1 py-6 sm:py-8">
                    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                        <nav className="flex items-center gap-2 text-sm mb-6">
                            <Link href="/auctions" className="flex items-center gap-1 text-[var(--color-text-muted)] hover:text-[var(--color-accent-primary)]"><ArrowLeft className="h-4 w-4" />Back</Link>
                            <span className="text-[var(--color-text-muted)]">/</span>
                            <span className="text-[var(--color-text-secondary)]">{item.id}</span>
                        </nav>

                        <div className="grid lg:grid-cols-[1fr_400px] gap-8">
                            {/* Left Column */}
                            <div className="space-y-6">
                                <div className="card p-4 sm:p-6">
                                    <div className="relative aspect-square w-full rounded-2xl overflow-hidden bg-gradient-to-br from-[var(--color-bg-tertiary)] to-[var(--color-bg-secondary)]">
                                        <Image src={item.image} alt={item.title} fill priority className="object-contain p-8 drop-shadow-2xl" />
                                        <div className="absolute top-4 left-4"><span className={`badge ${getTagColor(item.tag)}`}>{item.tag}</span></div>
                                        <div className="absolute top-4 right-4 flex gap-2">
                                            <button onClick={() => setIsWatched(!isWatched)} className={`h-10 w-10 rounded-xl flex items-center justify-center ${isWatched ? "bg-red-500 text-white" : "bg-black/30 text-white"}`}><Heart className={`h-5 w-5 ${isWatched ? "fill-current" : ""}`} /></button>
                                            <button className="h-10 w-10 rounded-xl bg-black/30 text-white flex items-center justify-center"><Share2 className="h-5 w-5" /></button>
                                        </div>
                                    </div>
                                </div>

                                <div className="card p-6">
                                    <span className="text-xs font-bold text-[var(--color-text-muted)]">{item.id}</span>
                                    <h1 className="text-2xl sm:text-3xl font-bold text-[var(--color-text-primary)] mt-1">{item.title}</h1>
                                    <p className="text-lg text-[var(--color-text-tertiary)]">{item.subtitle}</p>

                                    <div className="flex flex-wrap gap-4 my-6 text-sm">
                                        <span className="flex items-center gap-1.5"><Eye className="h-4 w-4 text-emerald-500" />{item.watchCount} watching</span>
                                        <span className="flex items-center gap-1.5"><Gavel className="h-4 w-4 text-cyan-500" />{item.bidCount} bids</span>
                                        <span className="flex items-center gap-1.5"><Users className="h-4 w-4 text-indigo-500" />{item.seller.name}</span>
                                    </div>

                                    <h3 className="text-sm font-semibold mb-2">Description</h3>
                                    <p className="text-[var(--color-text-tertiary)] leading-relaxed mb-6">{item.description}</p>

                                    {item.specifications && (
                                        <>
                                            <h3 className="text-sm font-semibold mb-3">Specifications</h3>
                                            <div className="grid sm:grid-cols-2 gap-3">
                                                {Object.entries(item.specifications).map(([key, value]) => (
                                                    <div key={key} className="p-3 rounded-xl bg-[var(--color-bg-card)] border border-[var(--color-border)]">
                                                        <span className="text-xs text-[var(--color-text-muted)]">{key}</span>
                                                        <p className="text-sm font-semibold text-[var(--color-text-primary)]">{value}</p>
                                                    </div>
                                                ))}
                                            </div>
                                        </>
                                    )}
                                </div>

                                <div className="card p-6">
                                    <h3 className="text-sm font-semibold mb-4">Seller Information</h3>
                                    <div className="flex items-center gap-4">
                                        <div className="h-14 w-14 rounded-full bg-gradient-to-br from-emerald-400 to-cyan-400 flex items-center justify-center text-white text-xl font-bold">{item.seller.name.charAt(0)}</div>
                                        <div className="flex-1">
                                            <div className="flex items-center gap-2">
                                                <span className="font-semibold text-[var(--color-text-primary)]">{item.seller.name}</span>
                                                {item.seller.verified && <span className="badge badge-live"><Shield className="h-3 w-3" />Verified</span>}
                                            </div>
                                            <div className="flex items-center gap-3 text-sm text-[var(--color-text-muted)] mt-1">
                                                <span className="flex items-center gap-1"><Star className="h-4 w-4 text-amber-400 fill-amber-400" />{item.seller.rating}</span>
                                                <span>{item.seller.totalSales} sales</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Right Column */}
                            <div className="space-y-6">
                                <div className="lg:sticky lg:top-24">
                                    <div className="card p-6 space-y-6">
                                        <AuctionCountdown endTime={item.endTime} />
                                        <BidInput currentBid={item.currentBid} onPlaceBid={handlePlaceBid} />
                                        <div className="grid grid-cols-2 gap-3">
                                            <div className="flex items-center gap-2 p-3 rounded-xl bg-[var(--color-bg-card)] border border-[var(--color-border)]">
                                                <Shield className="h-5 w-5 text-emerald-500" /><span className="text-xs">Buyer Protected</span>
                                            </div>
                                            <div className="flex items-center gap-2 p-3 rounded-xl bg-[var(--color-bg-card)] border border-[var(--color-border)]">
                                                <CheckCircle className="h-5 w-5 text-emerald-500" /><span className="text-xs">Authenticated</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="card p-6 mt-6">
                                        <div className="flex items-center justify-between mb-4">
                                            <h3 className="font-semibold">Bid History</h3>
                                            <span className="text-xs text-[var(--color-text-muted)]">{bids.length} bids</span>
                                        </div>
                                        <BidHistory bids={bids} />
                                    </div>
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
