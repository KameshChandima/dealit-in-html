"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowLeft, FileText } from "lucide-react";
import { ActionModal } from "@/components/admin/btx/ActionModal";
import { BidStatusBadge } from "@/components/admin/btx/StatusBadge";
import { Timeline } from "@/components/admin/btx/Timeline";
import { cancelBid, createDisputeFromBid, deleteBid, fetchBidById } from "@/components/admin/btx/api";
import type { Bid } from "@/components/admin/btx/types";
import { formatCurrencyLkr, formatDateTime } from "@/components/admin/btx/utils";
import { DataTableSkeleton } from "@/components/admin/btx/DataTableSkeleton";
import { EmptyState } from "@/components/admin/users/EmptyState";
import { ToastStack } from "@/components/admin/users/Toast";
import { useToasts } from "@/components/admin/users/useToasts";

type Tab = "overview" | "auction" | "bidder" | "transaction" | "activity";
type Dialog = { type: "none" } | { type: "cancel" } | { type: "contact" } | { type: "dispute" } | { type: "delete" } | { type: "markPaid" } | { type: "invoice" };

const tabs: Array<{ id: Tab; label: string }> = [
  { id: "overview", label: "Bid Overview" },
  { id: "auction", label: "Auction Details" },
  { id: "bidder", label: "Bidder Information" },
  { id: "transaction", label: "Transaction Status" },
  { id: "activity", label: "Activity Log" },
];

export default function BidDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { toasts, addToast, dismiss } = useToasts();

  const [bid, setBid] = useState<Bid | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>("overview");
  const [dialog, setDialog] = useState<Dialog>({ type: "none" });
  const [dialogLoading, setDialogLoading] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    fetchBidById(params.id)
      .then((res) => {
        if (!active) return;
        if (!res) {
          setError("Bid not found");
          return;
        }
        setBid(res);
      })
      .catch((err: unknown) => active && setError(err instanceof Error ? err.message : "Failed to load bid"))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [params.id]);

  async function runDialogAction() {
    if (!bid || dialog.type === "none") return;
    setDialogLoading(true);
    try {
      if (dialog.type === "cancel") {
        const next = await cancelBid(bid.id);
        setBid(next);
        addToast("success", "Bid canceled");
      }
      if (dialog.type === "contact") addToast("success", `Message sent to ${bid.bidder.name}`);
      if (dialog.type === "dispute") {
        const dispute = await createDisputeFromBid(bid.id, "payment_issue", "Created from bid detail");
        addToast("success", `Dispute ${dispute.id} created`);
      }
      if (dialog.type === "markPaid") addToast("success", "Payment status marked as paid");
      if (dialog.type === "invoice") addToast("success", "Invoice generated (mock)");
      if (dialog.type === "delete") {
        await deleteBid(bid.id);
        addToast("success", "Bid deleted");
        router.push("/admin/bids");
      }
      setDialog({ type: "none" });
    } catch (err) {
      addToast("error", err instanceof Error ? err.message : "Action failed");
    } finally {
      setDialogLoading(false);
    }
  }

  if (loading) return <DataTableSkeleton />;
  if (!bid || error) {
    return <EmptyState title="Bid not found" description={error ?? "Bid not available."} actionLabel="Back" onAction={() => router.push("/admin/bids")} />;
  }

  return (
    <div className="mx-auto max-w-7xl space-y-5">
      <ToastStack toasts={toasts} onDismissAction={dismiss} />
      <ActionModal
        open={dialog.type !== "none"}
        title="Confirm Action"
        description="Please confirm this action"
        confirmLabel="Confirm"
        confirmClassName={dialog.type === "cancel" || dialog.type === "delete" ? "bg-rose-500 hover:bg-rose-400" : "bg-cyan-400 hover:bg-cyan-300"}
        loading={dialogLoading}
        onCloseAction={() => setDialog({ type: "none" })}
        onConfirmAction={runDialogAction}
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href="/admin/bids" className="inline-flex items-center gap-2 text-sm text-slate-300 hover:text-white"><ArrowLeft className="h-4 w-4" /> Back to bids</Link>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => setDialog({ type: "cancel" })} className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-sm text-rose-200">Cancel Bid</button>
          <button onClick={() => setDialog({ type: "contact" })} className="rounded-lg border border-cyan-500/30 bg-cyan-500/10 px-3 py-2 text-sm text-cyan-200">Contact Bidder</button>
          <button onClick={() => setDialog({ type: "dispute" })} className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-sm text-amber-200">Create Dispute</button>
          <button onClick={() => setDialog({ type: "markPaid" })} className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-200">Mark as Paid</button>
          <button onClick={() => setDialog({ type: "invoice" })} className="rounded-lg border border-violet-500/30 bg-violet-500/10 px-3 py-2 text-sm text-violet-200">Generate Invoice</button>
          <button onClick={() => setDialog({ type: "delete" })} className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-sm text-rose-200">Delete Bid</button>
        </div>
      </div>

      <section className="grid gap-4 lg:grid-cols-3">
        <article className="rounded-xl border border-white/10 bg-[#0c1426] p-4 lg:col-span-2">
          <h1 className="text-xl font-semibold text-white">{bid.id}</h1>
          <p className="mt-1 text-sm text-slate-400">{bid.auctionTitle}</p>
          <div className="mt-3 flex items-center gap-2"><BidStatusBadge status={bid.status} /></div>
          <p className="mt-3 text-3xl font-black text-emerald-300">{formatCurrencyLkr(bid.bidAmount)}</p>
          <p className="mt-1 text-xs text-slate-400">{formatDateTime(bid.bidTime)}</p>
        </article>
        <article className="rounded-xl border border-white/10 bg-[#0c1426] p-4 text-sm">
          <Info label="Auction ID" value={bid.auctionId} />
          <Info label="Current highest" value={formatCurrencyLkr(bid.currentHighestBid)} />
          <Info label="Reserve" value={bid.reservePrice ? formatCurrencyLkr(bid.reservePrice) : "-"} />
          <Info label="Auction status" value={bid.auctionStatus} />
          <Info label="Auction end" value={formatDateTime(bid.auctionEndTime)} />
        </article>
      </section>

      <section className="rounded-2xl border border-white/10 bg-[#0c1426] p-4">
        <div className="mb-4 flex flex-wrap gap-2 border-b border-white/10 pb-3">
          {tabs.map((t) => (
            <button key={t.id} onClick={() => setTab(t.id)} className={`rounded px-3 py-1.5 text-sm ${tab === t.id ? "bg-cyan-500/15 text-cyan-100" : "text-slate-300 hover:bg-white/10"}`}>{t.label}</button>
          ))}
        </div>

        {tab === "overview" ? (
          <div className="grid gap-4 lg:grid-cols-2">
            <div className="rounded-lg border border-white/10 p-3">
              <h3 className="text-sm font-semibold text-white">Bid Information</h3>
              <div className="mt-2 space-y-1 text-sm text-slate-300">
                <p>Bid ID: {bid.id}</p>
                <p>Amount: {formatCurrencyLkr(bid.bidAmount)}</p>
                <p>Time: {formatDateTime(bid.bidTime)}</p>
                <p>Status: {bid.status}</p>
              </div>
            </div>
            <div className="rounded-lg border border-white/10 p-3">
              <h3 className="text-sm font-semibold text-white">Bid History (Auction)</h3>
              <div className="mt-2 max-h-64 overflow-auto space-y-1">
                {bid.bidHistoryForAuction.map((row) => (
                  <p key={row.id} className="text-xs text-slate-300">{row.bidderName} • {formatCurrencyLkr(row.amount)} • {formatDateTime(row.timestamp)}</p>
                ))}
              </div>
            </div>
          </div>
        ) : null}

        {tab === "auction" ? (
          <div className="space-y-2 text-sm text-slate-300">
            <p>Auction: <Link href={`/admin/auctions/${bid.auctionId}`} className="text-cyan-200 hover:underline">{bid.auctionTitle}</Link></p>
            <p>Current highest bid: {formatCurrencyLkr(bid.currentHighestBid)}</p>
            <p>Reserve price: {bid.reservePrice ? formatCurrencyLkr(bid.reservePrice) : "-"}</p>
            <p>Auction end time: {formatDateTime(bid.auctionEndTime)}</p>
          </div>
        ) : null}

        {tab === "bidder" ? (
          <div className="space-y-2 text-sm text-slate-300">
            <p>Name: <Link href={`/admin/users/${bid.bidder.id}`} className="text-cyan-200 hover:underline">{bid.bidder.name}</Link></p>
            <p>Email: {bid.bidder.email}</p>
            <p>Phone: {bid.bidder.phone || "-"}</p>
            <p>Rating: {bid.bidder.rating.toFixed(1)}</p>
            <p>Total bids: {bid.bidder.totalBidsPlaced}</p>
            <p>Member since: {formatDateTime(bid.bidder.memberSince)}</p>
          </div>
        ) : null}

        {tab === "transaction" ? (
          <div className="space-y-2 text-sm text-slate-300">
            <p>Transaction ID: {bid.transactionId || "Not generated"}</p>
            <p>Payment status: pending</p>
            <p>Payment method: credit card</p>
            <p>Invoice: INV-MOCK-{bid.id}</p>
            <button className="inline-flex items-center gap-2 rounded-lg border border-white/15 px-3 py-2 text-sm hover:bg-white/10"><FileText className="h-4 w-4" /> Download Invoice</button>
          </div>
        ) : null}

        {tab === "activity" ? <Timeline entries={bid.activityLog} formatDateTime={formatDateTime} /> : null}
      </section>
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <p className="rounded-md border border-white/10 bg-white/[0.02] px-3 py-2 text-sm text-slate-300">
      <span className="mr-2 text-xs uppercase tracking-wide text-slate-400">{label}:</span>{value}
    </p>
  );
}
