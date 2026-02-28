"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowLeft, Ban, Check, Clock3, Pencil, Star, Trash2, X } from "lucide-react";
import { fetchAuctionById, deleteAuction, extendAuction, markAuctionSold, setAuctionStatus, toggleAuctionFeatured } from "@/components/admin/auctions/api";
import { AuctionActionDialog } from "@/components/admin/auctions/AuctionActionDialog";
import { BidHistoryTable } from "@/components/admin/auctions/BidHistoryTable";
import { CountdownTimer } from "@/components/admin/auctions/CountdownTimer";
import { ImageGallery } from "@/components/admin/auctions/ImageGallery";
import { StatusBadge } from "@/components/admin/auctions/StatusBadge";
import type { Auction } from "@/components/admin/auctions/types";
import { ActivityTimeline } from "@/components/admin/auctions/ActivityTimeline";
import { AuctionTableSkeleton } from "@/components/admin/auctions/AuctionTableSkeleton";
import { EmptyState } from "@/components/admin/users/EmptyState";
import { ToastStack } from "@/components/admin/users/Toast";
import { useToasts } from "@/components/admin/users/useToasts";
import { conditionLabels, formatCurrencyLkr, formatDateTime, formatDuration, getProgressPercent } from "@/components/admin/auctions/utils";

type Tab = "overview" | "bids" | "item" | "seller" | "activity";

type DialogState =
  | { type: "none" }
  | { type: "extend" }
  | { type: "cancel" }
  | { type: "delete" }
  | { type: "approve" }
  | { type: "reject" }
  | { type: "sold" }
  | { type: "feature" };

const tabs: Array<{ id: Tab; label: string }> = [
  { id: "overview", label: "Overview" },
  { id: "bids", label: "Bid History" },
  { id: "item", label: "Item Details" },
  { id: "seller", label: "Seller Information" },
  { id: "activity", label: "Activity Log" },
];

export default function AuctionDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { toasts, addToast, dismiss } = useToasts();

  const [auction, setAuction] = useState<Auction | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>("overview");
  const [dialog, setDialog] = useState<DialogState>({ type: "none" });
  const [dialogLoading, setDialogLoading] = useState(false);
  const [extendDate, setExtendDate] = useState("");
  const [featureDays, setFeatureDays] = useState(7);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    fetchAuctionById(params.id)
      .then((res) => {
        if (!active) return;
        if (!res) {
          setError("Auction not found");
          return;
        }
        setAuction(res);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Failed to load auction");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [params.id]);

  async function runDialogAction() {
    if (!auction || dialog.type === "none") return;
    setDialogLoading(true);
    try {
      if (dialog.type === "extend") {
        if (!extendDate) throw new Error("Please choose a date");
        const next = await extendAuction(auction.id, new Date(extendDate).toISOString());
        setAuction(next);
        addToast("success", "Auction extended");
      }
      if (dialog.type === "cancel") {
        const next = await setAuctionStatus(auction.id, "canceled");
        setAuction(next);
        addToast("success", "Auction canceled");
      }
      if (dialog.type === "delete") {
        await deleteAuction(auction.id);
        addToast("success", "Auction deleted");
        router.push("/admin/auctions");
      }
      if (dialog.type === "approve") {
        const next = await setAuctionStatus(auction.id, "active");
        setAuction(next);
        addToast("success", "Auction approved");
      }
      if (dialog.type === "reject") {
        const next = await setAuctionStatus(auction.id, "canceled");
        setAuction(next);
        addToast("success", "Auction rejected");
      }
      if (dialog.type === "sold") {
        const next = await markAuctionSold(auction.id);
        setAuction(next);
        addToast("success", "Auction marked as sold");
      }
      if (dialog.type === "feature") {
        const next = await toggleAuctionFeatured(auction.id, !auction.isFeatured);
        setAuction(next);
        addToast("success", auction.isFeatured ? "Auction unfeatured" : `Auction featured for ${featureDays} days`);
      }
      setDialog({ type: "none" });
    } catch (err) {
      addToast("error", err instanceof Error ? err.message : "Action failed");
    } finally {
      setDialogLoading(false);
    }
  }

  function renderDialog() {
    if (dialog.type === "none" || !auction) return null;

    if (dialog.type === "extend") {
      return (
        <AuctionActionDialog
          open
          title="Extend Auction"
          description="Set the new auction end date."
          confirmLabel="Extend"
          confirmClassName="bg-cyan-400 hover:bg-cyan-300"
          extendDate={extendDate}
          onExtendDateChangeAction={setExtendDate}
          loading={dialogLoading}
          onCloseAction={() => setDialog({ type: "none" })}
          onConfirmAction={runDialogAction}
        />
      );
    }

    if (dialog.type === "feature") {
      return (
        <AuctionActionDialog
          open
          title={auction.isFeatured ? "Remove Featured" : "Feature / Promote"}
          description={auction.isFeatured ? "Remove featured status from this auction." : "Promote this listing to featured section."}
          confirmLabel={auction.isFeatured ? "Remove" : "Feature"}
          confirmClassName="bg-amber-400 hover:bg-amber-300"
          featureDays={featureDays}
          onFeatureDaysChangeAction={setFeatureDays}
          loading={dialogLoading}
          onCloseAction={() => setDialog({ type: "none" })}
          onConfirmAction={runDialogAction}
        />
      );
    }

    const titleMap: Record<Exclude<DialogState["type"], "none" | "extend" | "feature">, string> = {
      cancel: "Cancel Auction",
      delete: "Delete Auction",
      approve: "Approve Auction",
      reject: "Reject Auction",
      sold: "Mark as Sold",
    };

    const labelMap: Record<Exclude<DialogState["type"], "none" | "extend" | "feature">, string> = {
      cancel: "Cancel Auction",
      delete: "Delete Auction",
      approve: "Approve",
      reject: "Reject",
      sold: "Mark Sold",
    };

    const dialogType = dialog.type as Exclude<DialogState["type"], "none" | "extend" | "feature">;

    return (
      <AuctionActionDialog
        open
        title={titleMap[dialogType]}
        description="This action will immediately update this auction."
        confirmLabel={labelMap[dialogType]}
        confirmClassName={dialogType === "approve" ? "bg-emerald-400 hover:bg-emerald-300" : "bg-rose-500 hover:bg-rose-400"}
        loading={dialogLoading}
        onCloseAction={() => setDialog({ type: "none" })}
        onConfirmAction={runDialogAction}
      />
    );
  }

  if (loading) return <AuctionTableSkeleton />;

  if (!auction || error) {
    return (
      <EmptyState
        title="Auction not found"
        description={error ?? "This auction might have been removed."}
        actionLabel="Back to auctions"
        onAction={() => router.push("/admin/auctions")}
      />
    );
  }

  const progress = auction.status === "active" ? getProgressPercent(auction.startDate, auction.endDate) : 100;

  return (
    <div className="mx-auto max-w-7xl space-y-5">
      <ToastStack toasts={toasts} onDismissAction={dismiss} />
      {renderDialog()}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href="/admin/auctions" className="inline-flex items-center gap-2 text-sm text-slate-300 hover:text-white">
          <ArrowLeft className="h-4 w-4" /> Back to auctions
        </Link>
        <div className="flex flex-wrap gap-2">
          <Link href={`/admin/auctions/${auction.id}/edit`} className="inline-flex items-center gap-2 rounded-lg border border-white/15 px-3 py-2 text-sm text-slate-100 hover:bg-white/10">
            <Pencil className="h-4 w-4" /> Edit
          </Link>
          <button type="button" onClick={() => setDialog({ type: "approve" })} className="rounded-lg border border-emerald-500/35 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-200 hover:bg-emerald-500/20"><Check className="mr-1 inline h-4 w-4" />Approve</button>
          <button type="button" onClick={() => setDialog({ type: "reject" })} className="rounded-lg border border-amber-500/35 bg-amber-500/10 px-3 py-2 text-sm text-amber-200 hover:bg-amber-500/20"><X className="mr-1 inline h-4 w-4" />Reject</button>
          <button type="button" onClick={() => setDialog({ type: "extend" })} className="rounded-lg border border-cyan-500/35 bg-cyan-500/10 px-3 py-2 text-sm text-cyan-200 hover:bg-cyan-500/20"><Clock3 className="mr-1 inline h-4 w-4" />Extend</button>
          <button type="button" onClick={() => setDialog({ type: "cancel" })} className="rounded-lg border border-rose-500/35 bg-rose-500/10 px-3 py-2 text-sm text-rose-200 hover:bg-rose-500/20"><Ban className="mr-1 inline h-4 w-4" />Cancel</button>
          <button type="button" onClick={() => setDialog({ type: "sold" })} className="rounded-lg border border-sky-500/35 bg-sky-500/10 px-3 py-2 text-sm text-sky-200 hover:bg-sky-500/20">Mark as Sold</button>
          <button type="button" onClick={() => setDialog({ type: "feature" })} className="rounded-lg border border-amber-500/35 bg-amber-500/10 px-3 py-2 text-sm text-amber-200 hover:bg-amber-500/20"><Star className="mr-1 inline h-4 w-4" />{auction.isFeatured ? "Unfeature" : "Feature"}</button>
          <button type="button" onClick={() => setDialog({ type: "delete" })} className="rounded-lg border border-rose-500/35 bg-rose-500/10 px-3 py-2 text-sm text-rose-200 hover:bg-rose-500/20"><Trash2 className="mr-1 inline h-4 w-4" />Delete</button>
        </div>
      </div>

      <section className="grid gap-4 lg:grid-cols-[1.2fr,1fr]">
        <article className="rounded-2xl border border-white/10 bg-[#0c1426] p-5">
          <h1 className="text-2xl font-semibold text-white">{auction.title}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <StatusBadge status={auction.status} />
            {auction.status === "active" ? (
              <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-xs text-emerald-200">
                <CountdownTimer endDate={auction.endDate} />
              </span>
            ) : null}
          </div>

          <div className="mt-4 h-2 rounded-full bg-white/10">
            <div className="h-full rounded-full bg-cyan-400" style={{ width: `${progress}%` }} />
          </div>
          <p className="mt-1 text-xs text-slate-400">Progress {progress}%</p>

          <div className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
            <Info label="Auction ID" value={auction.id} />
            <Info label="Category" value={auction.category} />
            <Info label="Seller" value={auction.seller.name} />
            <Info label="Condition" value={conditionLabels[auction.condition]} />
            <Info label="Start" value={formatDateTime(auction.startDate)} />
            <Info label="End" value={formatDateTime(auction.endDate)} />
            <Info label="Duration" value={formatDuration(auction.startDate, auction.endDate)} />
            <Info label="Location" value={auction.itemLocation || "-"} />
          </div>
        </article>

        <article className="rounded-2xl border border-white/10 bg-[#0c1426] p-5">
          <h2 className="text-sm uppercase tracking-wide text-slate-400">Pricing & Stats</h2>
          <div className="mt-3 grid gap-2 text-sm">
            <Info label="Starting Price" value={formatCurrencyLkr(auction.startPrice)} />
            <Info label="Reserve Price" value={auction.reservePrice ? formatCurrencyLkr(auction.reservePrice) : "-"} />
            <Info label="Current Highest Bid" value={formatCurrencyLkr(auction.currentBid)} />
            <Info label="Bid Increment" value={formatCurrencyLkr(auction.bidIncrement)} />
            <Info label="Total Bids" value={String(auction.stats.totalBids)} />
            <Info label="Unique Bidders" value={String(auction.stats.uniqueBidders)} />
            <Info label="Average Bid" value={formatCurrencyLkr(auction.stats.averageBid)} />
            <Info label="Views" value={String(auction.stats.viewsCount)} />
          </div>
        </article>
      </section>

      <section className="rounded-2xl border border-white/10 bg-[#0c1426] p-4">
        <div className="mb-4 flex flex-wrap gap-2 border-b border-white/10 pb-3">
          {tabs.map((entry) => (
            <button key={entry.id} type="button" onClick={() => setTab(entry.id)} className={`rounded-lg px-3 py-1.5 text-sm ${tab === entry.id ? "bg-cyan-500/15 text-cyan-100" : "text-slate-300 hover:bg-white/10"}`}>
              {entry.label}
            </button>
          ))}
        </div>

        {tab === "overview" ? (
          <div className="space-y-4">
            <p className="text-sm text-slate-200 whitespace-pre-wrap">{auction.description}</p>
            <ImageGallery images={auction.gallery} alt={auction.title} />
          </div>
        ) : null}

        {tab === "bids" ? <BidHistoryTable bids={auction.bidHistory} /> : null}

        {tab === "item" ? (
          <div className="grid gap-2 text-sm sm:grid-cols-2">
            <Info label="Condition" value={conditionLabels[auction.condition]} />
            <Info label="Shipping" value={auction.shippingAvailable ? "Available" : "Not available"} />
            <Info label="Best Offer" value={auction.allowBestOffer ? "Enabled" : "Disabled"} />
            <Info label="Auto Renewal" value={auction.autoRenewal ? "Enabled" : "Disabled"} />
            <Info label="Featured" value={auction.isFeatured ? "Yes" : "No"} />
            <Info label="Buy Now" value={auction.buyNowPrice ? formatCurrencyLkr(auction.buyNowPrice) : "-"} />
          </div>
        ) : null}

        {tab === "seller" ? (
          <div className="space-y-2 rounded-lg border border-white/10 bg-white/[0.02] p-4 text-sm">
            <Info label="Name" value={auction.seller.name} />
            <Info label="Email" value={auction.seller.email} />
            <Info label="Rating" value={auction.seller.rating.toFixed(1)} />
            <Info label="Total Sales" value={String(auction.seller.totalSales)} />
            <Link href={`/admin/users?search=${encodeURIComponent(auction.seller.name)}`} className="text-cyan-200 hover:underline">View seller profile</Link>
          </div>
        ) : null}

        {tab === "activity" ? <ActivityTimeline activities={auction.activityLog} /> : null}
      </section>
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <p className="rounded-md border border-white/10 bg-white/[0.02] px-3 py-2 text-sm text-slate-300">
      <span className="mr-2 text-xs uppercase tracking-wide text-slate-400">{label}:</span>
      {value}
    </p>
  );
}
