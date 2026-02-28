"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowLeft, Download, Mail, ShieldAlert } from "lucide-react";
import { ActionModal } from "@/components/admin/btx/ActionModal";
import { AmountBreakdown } from "@/components/admin/btx/AmountBreakdown";
import { DocumentViewer } from "@/components/admin/btx/DocumentViewer";
import { PaymentMethodBadge } from "@/components/admin/btx/PaymentMethodIcon";
import { downloadInvoicePdf } from "@/components/admin/btx/pdf/invoicePdf";
import { PaymentStatusBadge } from "@/components/admin/btx/StatusBadge";
import { Timeline } from "@/components/admin/btx/Timeline";
import { fetchTransactionById, processRefund, setTransactionStatus } from "@/components/admin/btx/api";
import type { Transaction } from "@/components/admin/btx/types";
import { formatCurrencyLkr, formatDateTime } from "@/components/admin/btx/utils";
import { DataTableSkeleton } from "@/components/admin/btx/DataTableSkeleton";
import { EmptyState } from "@/components/admin/users/EmptyState";
import { ToastStack } from "@/components/admin/users/Toast";
import { useToasts } from "@/components/admin/users/useToasts";

type Tab = "summary" | "payment" | "shipping" | "invoice" | "refund" | "activity";
type Dialog = { type: "none" } | { type: "refund" } | { type: "markPaid" } | { type: "dispute" } | { type: "contactBuyer" } | { type: "contactSeller" };

const tabs: Array<{ id: Tab; label: string }> = [
  { id: "summary", label: "Transaction Summary" },
  { id: "payment", label: "Payment Details" },
  { id: "shipping", label: "Shipping Information" },
  { id: "invoice", label: "Invoice" },
  { id: "refund", label: "Refunds" },
  { id: "activity", label: "Activity Log" },
];

export default function TransactionDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { toasts, addToast, dismiss } = useToasts();

  const [tx, setTx] = useState<Transaction | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>("summary");
  const [dialog, setDialog] = useState<Dialog>({ type: "none" });
  const [dialogLoading, setDialogLoading] = useState(false);
  const [refundAmount, setRefundAmount] = useState("");
  const [refundReason, setRefundReason] = useState("Customer request");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    fetchTransactionById(params.id)
      .then((res) => {
        if (!active) return;
        if (!res) {
          setError("Transaction not found");
          return;
        }
        setTx(res);
      })
      .catch((err: unknown) => active && setError(err instanceof Error ? err.message : "Failed to load transaction"))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [params.id]);

  async function runDialogAction() {
    if (!tx || dialog.type === "none") return;
    setDialogLoading(true);
    try {
      if (dialog.type === "refund") {
        const amount = Number(refundAmount);
        if (!Number.isFinite(amount) || amount <= 0) throw new Error("Enter valid refund amount");
        const next = await processRefund(tx.id, amount, refundReason);
        setTx(next);
        addToast("success", "Refund processed");
      }
      if (dialog.type === "markPaid") {
        const next = await setTransactionStatus(tx.id, "completed");
        setTx(next);
        addToast("success", "Marked as paid");
      }
      if (dialog.type === "dispute") addToast("success", "Dispute created from transaction");
      if (dialog.type === "contactBuyer") addToast("info", `Message sent to ${tx.buyer.email}`);
      if (dialog.type === "contactSeller") addToast("info", `Message sent to ${tx.seller.email}`);
      setDialog({ type: "none" });
    } catch (err) {
      addToast("error", err instanceof Error ? err.message : "Action failed");
    } finally {
      setDialogLoading(false);
    }
  }

  if (loading) return <DataTableSkeleton />;
  if (!tx || error) return <EmptyState title="Transaction not found" description={error ?? "No record found."} actionLabel="Back" onAction={() => router.push("/admin/transactions")} />;

  return (
    <div className="mx-auto max-w-7xl space-y-5">
      <ToastStack toasts={toasts} onDismissAction={dismiss} />
      <ActionModal
        open={dialog.type !== "none"}
        title="Confirm Action"
        description="Proceed with this action"
        confirmLabel="Confirm"
        confirmClassName={dialog.type === "refund" ? "bg-rose-500 hover:bg-rose-400" : "bg-cyan-400 hover:bg-cyan-300"}
        loading={dialogLoading}
        onCloseAction={() => setDialog({ type: "none" })}
        onConfirmAction={runDialogAction}
      >
        {dialog.type === "refund" ? (
          <div className="space-y-2">
            <input type="number" value={refundAmount} onChange={(e) => setRefundAmount(e.target.value)} placeholder="Refund amount" className="w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white" />
            <input value={refundReason} onChange={(e) => setRefundReason(e.target.value)} placeholder="Reason" className="w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white" />
          </div>
        ) : null}
      </ActionModal>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href="/admin/transactions" className="inline-flex items-center gap-2 text-sm text-slate-300 hover:text-white"><ArrowLeft className="h-4 w-4" /> Back to transactions</Link>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => downloadInvoicePdf(tx)} className="rounded-lg border border-cyan-500/30 bg-cyan-500/10 px-3 py-2 text-sm text-cyan-200"><Download className="mr-1 inline h-4 w-4" />Download Invoice</button>
          <button onClick={() => setDialog({ type: "refund" })} className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-sm text-rose-200">Process Refund</button>
          <button onClick={() => addToast("success", "Receipt resent") } className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-200">Resend Receipt</button>
          <button onClick={() => setDialog({ type: "markPaid" })} className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-200">Mark as Paid</button>
          <button onClick={() => setDialog({ type: "dispute" })} className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-sm text-amber-200"><ShieldAlert className="mr-1 inline h-4 w-4" />Create Dispute</button>
          <button onClick={() => setDialog({ type: "contactBuyer" })} className="rounded-lg border border-white/20 px-3 py-2 text-sm text-slate-200"><Mail className="mr-1 inline h-4 w-4" />Contact Buyer</button>
          <button onClick={() => setDialog({ type: "contactSeller" })} className="rounded-lg border border-white/20 px-3 py-2 text-sm text-slate-200"><Mail className="mr-1 inline h-4 w-4" />Contact Seller</button>
        </div>
      </div>

      <section className="rounded-2xl border border-white/10 bg-[#0c1426] p-4">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-xl font-semibold text-white">{tx.id}</h1>
          <PaymentStatusBadge status={tx.paymentStatus} />
          <span className="text-xs text-slate-400">{formatDateTime(tx.transactionDate)}</span>
        </div>
        <p className="mt-2 text-sm text-slate-300">Invoice {tx.invoiceNumber} • Auction: <Link className="text-cyan-200 hover:underline" href={`/admin/auctions/${tx.auctionId}`}>{tx.auctionTitle}</Link></p>
      </section>

      <section className="rounded-2xl border border-white/10 bg-[#0c1426] p-4">
        <div className="mb-4 flex flex-wrap gap-2 border-b border-white/10 pb-3">
          {tabs.map((t) => (
            <button key={t.id} onClick={() => setTab(t.id)} className={`rounded px-3 py-1.5 text-sm ${tab === t.id ? "bg-cyan-500/15 text-cyan-100" : "text-slate-300 hover:bg-white/10"}`}>{t.label}</button>
          ))}
        </div>

        {tab === "summary" ? (
          <div className="grid gap-4 lg:grid-cols-2">
            <article className="rounded-lg border border-white/10 p-3 text-sm text-slate-300">
              <h3 className="text-sm font-semibold text-white">Buyer Information</h3>
              <p className="mt-2">{tx.buyer.name} ({tx.buyer.email})</p>
              <p>{tx.buyer.phone || "-"}</p>
              <p>Billing: {tx.billingAddress}</p>
              <p>Shipping: {tx.shippingAddress || "-"}</p>
            </article>
            <article className="rounded-lg border border-white/10 p-3 text-sm text-slate-300">
              <h3 className="text-sm font-semibold text-white">Seller Information</h3>
              <p className="mt-2">{tx.seller.name} ({tx.seller.email})</p>
              <p>Payout account: {tx.sellerPayoutAccount}</p>
              <p>Commission: {tx.commissionPercentage}% ({formatCurrencyLkr(tx.commissionAmount)})</p>
              <p>Commission status: {tx.commissionStatus}</p>
            </article>
            <AmountBreakdown breakdown={tx.amountBreakdown} />
          </div>
        ) : null}

        {tab === "payment" ? (
          <div className="space-y-2 text-sm text-slate-300">
            <p>Amount: {formatCurrencyLkr(tx.amount)}</p>
            <p>Method: <PaymentMethodBadge method={tx.paymentMethod} /></p>
            <p>Payment date: {tx.paymentDate ? formatDateTime(tx.paymentDate) : "-"}</p>
            <p>Processor ref: {tx.paymentProcessorReference || "-"}</p>
            <p>Gateway response: {tx.paymentGatewayResponse || "-"}</p>
          </div>
        ) : null}

        {tab === "shipping" ? (
          <div className="space-y-2 text-sm text-slate-300">
            <p>Shipping method: {tx.shippingMethod || "-"}</p>
            <p>Tracking: {tx.trackingNumber || "-"}</p>
            <p>Estimated delivery: {tx.estimatedDeliveryDate ? formatDateTime(tx.estimatedDeliveryDate) : "-"}</p>
            <p>Delivery status: {tx.deliveryStatus || "-"}</p>
          </div>
        ) : null}

        {tab === "invoice" ? (
          <DocumentViewer title={tx.invoiceNumber} description={`Invoice date: ${formatDateTime(tx.invoiceDate)}`} />
        ) : null}

        {tab === "refund" ? (
          <div className="space-y-2 text-sm text-slate-300">
            <p>Refund status: {tx.refund ? "Refunded" : "Not refunded"}</p>
            <p>Refund amount: {tx.refund ? formatCurrencyLkr(tx.refund.amount) : "-"}</p>
            <p>Reason: {tx.refund?.reason || "-"}</p>
            <p>Date: {tx.refund?.date ? formatDateTime(tx.refund.date) : "-"}</p>
          </div>
        ) : null}

        {tab === "activity" ? <Timeline entries={tx.activityTimeline} formatDateTime={formatDateTime} /> : null}
      </section>
    </div>
  );
}
