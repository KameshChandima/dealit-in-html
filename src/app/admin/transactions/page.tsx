"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { FileDown, RefreshCw } from "lucide-react";
import { ActionModal } from "@/components/admin/btx/ActionModal";
import { DataTableSkeleton } from "@/components/admin/btx/DataTableSkeleton";
import { TransactionStatsCards } from "@/components/admin/btx/TransactionStatsCards";
import { TransactionTable } from "@/components/admin/btx/TransactionTable";
import { downloadInvoicePdf } from "@/components/admin/btx/pdf/invoicePdf";
import { useDebouncedValue } from "@/components/admin/btx/useDebouncedValue";
import { downloadCsv } from "@/components/admin/btx/utils";
import { fetchTransactions, processRefund, setTransactionStatus } from "@/components/admin/btx/api";
import type { Transaction, TransactionFilters, TransactionListResponse, TransactionQueryParams } from "@/components/admin/btx/types";
import { EmptyState } from "@/components/admin/users/EmptyState";
import { ToastStack } from "@/components/admin/users/Toast";
import { useToasts } from "@/components/admin/users/useToasts";

type Dialog =
  | { type: "none" }
  | { type: "refund"; tx: Transaction }
  | { type: "sendReceipt"; tx: Transaction }
  | { type: "resendPayment"; tx: Transaction }
  | { type: "markPaid"; tx: Transaction }
  | { type: "dispute"; tx: Transaction };

const emptySummary = { totalTransactions: 0, totalAmount: 0, completed: 0, pending: 0, failed: 0, refunded: 0 };

function parseIntSafe(value: string | null, fallback: number) {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

export default function TransactionsListPage() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { toasts, addToast, dismiss } = useToasts();

  const page = parseIntSafe(searchParams.get("page"), 1);
  const limitRaw = parseIntSafe(searchParams.get("limit"), 10);
  const limit = [10, 20, 50].includes(limitRaw) ? limitRaw : 10;
  const sortBy = (searchParams.get("sortBy") ?? "transactionDate") as TransactionQueryParams["sortBy"];
  const sortDirection = (searchParams.get("sortDirection") ?? "desc") as TransactionQueryParams["sortDirection"];

  const [search, setSearch] = useState(searchParams.get("search") ?? "");
  const [paymentStatus, setPaymentStatus] = useState<TransactionFilters["paymentStatus"]>((searchParams.get("paymentStatus") as TransactionFilters["paymentStatus"]) ?? "all");
  const [paymentMethod, setPaymentMethod] = useState<TransactionFilters["paymentMethod"]>((searchParams.get("paymentMethod") as TransactionFilters["paymentMethod"]) ?? "all");
  const [commissionStatus, setCommissionStatus] = useState<TransactionFilters["commissionStatus"]>((searchParams.get("commissionStatus") as TransactionFilters["commissionStatus"]) ?? "all");
  const [dateFrom, setDateFrom] = useState(searchParams.get("dateFrom") ?? "");
  const [dateTo, setDateTo] = useState(searchParams.get("dateTo") ?? "");
  const [minAmount, setMinAmount] = useState(searchParams.get("minAmount") ?? "");
  const [maxAmount, setMaxAmount] = useState(searchParams.get("maxAmount") ?? "");

  const [response, setResponse] = useState<TransactionListResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [dialog, setDialog] = useState<Dialog>({ type: "none" });
  const [dialogLoading, setDialogLoading] = useState(false);
  const [refundAmount, setRefundAmount] = useState("");
  const [refundReason, setRefundReason] = useState("Manual adjustment");

  const debouncedSearch = useDebouncedValue(search);

  const query = useMemo(() => ({
    page,
    limit,
    sortBy,
    sortDirection,
    search: debouncedSearch,
    paymentStatus,
    paymentMethod,
    commissionStatus,
    dateFrom,
    dateTo,
    minAmount: minAmount ? Number(minAmount) : undefined,
    maxAmount: maxAmount ? Number(maxAmount) : undefined,
  }), [page, limit, sortBy, sortDirection, debouncedSearch, paymentStatus, paymentMethod, commissionStatus, dateFrom, dateTo, minAmount, maxAmount]);

  const updateParams = useCallback((next: Partial<Record<string, string | number | undefined>>) => {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(next).forEach(([k, v]) => {
      if (v === undefined || v === "" || v === "all") params.delete(k);
      else params.set(k, String(v));
    });
    const nextQ = params.toString();
    if (nextQ === searchParams.toString()) return;
    router.replace(nextQ ? `${pathname}?${nextQ}` : pathname);
  }, [pathname, router, searchParams]);

  useEffect(() => {
    updateParams({ search: debouncedSearch, paymentStatus, paymentMethod, commissionStatus, dateFrom, dateTo, minAmount, maxAmount, page: 1 });
  }, [debouncedSearch, paymentStatus, paymentMethod, commissionStatus, dateFrom, dateTo, minAmount, maxAmount, updateParams]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    fetchTransactions(query)
      .then((res) => {
        if (!active) return;
        setResponse(res);
        setSelectedIds((prev) => prev.filter((id) => res.transactions.some((t) => t.id === id)));
      })
      .catch((err: unknown) => active && setError(err instanceof Error ? err.message : "Failed to load transactions"))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [query]);

  async function refresh() {
    setLoading(true);
    try {
      setResponse(await fetchTransactions(query));
    } finally {
      setLoading(false);
    }
  }

  function onSort(column: TransactionQueryParams["sortBy"]) {
    const nextDirection = sortBy === column && sortDirection === "asc" ? "desc" : "asc";
    updateParams({ sortBy: column, sortDirection: nextDirection });
  }

  async function runDialogAction() {
    if (dialog.type === "none") return;
    setDialogLoading(true);
    try {
      if (dialog.type === "refund") {
        const amount = Number(refundAmount);
        if (!Number.isFinite(amount) || amount <= 0) throw new Error("Enter valid refund amount");
        await processRefund(dialog.tx.id, amount, refundReason);
        addToast("success", `Refund processed for ${dialog.tx.id}`);
      }
      if (dialog.type === "sendReceipt") addToast("success", `Receipt sent to ${dialog.tx.buyer.email}`);
      if (dialog.type === "resendPayment") addToast("info", `Payment request resent for ${dialog.tx.id}`);
      if (dialog.type === "markPaid") {
        await setTransactionStatus(dialog.tx.id, "completed");
        addToast("success", `Transaction ${dialog.tx.id} marked as paid`);
      }
      if (dialog.type === "dispute") {
        addToast("info", `Dispute creation starts from transaction ${dialog.tx.id}`);
      }
      setDialog({ type: "none" });
      setRefundAmount("");
      await refresh();
    } catch (err) {
      addToast("error", err instanceof Error ? err.message : "Action failed");
    } finally {
      setDialogLoading(false);
    }
  }

  function renderDialog() {
    if (dialog.type === "none") return null;
    return (
      <ActionModal
        open
        title={dialog.type === "refund" ? "Process Refund" : dialog.type === "markPaid" ? "Mark as Paid" : dialog.type === "dispute" ? "Create Dispute" : "Confirm Action"}
        description={dialog.type === "refund" ? "Enter refund amount and reason." : "Confirm this action."}
        confirmLabel={dialog.type === "refund" ? "Process Refund" : "Confirm"}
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
    );
  }

  const transactions = response?.transactions ?? [];
  const empty = !loading && !error && transactions.length === 0;

  return (
    <div className="mx-auto max-w-[1500px] space-y-5">
      <ToastStack toasts={toasts} onDismissAction={dismiss} />
      {renderDialog()}

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-white">Transaction Management</h1>
          <p className="mt-1 text-sm text-slate-400">Track payments, receipts, refunds, and commission status.</p>
        </div>
        <button type="button" onClick={() => {
          const rows = transactions.map((t) => ({ id: t.id, buyer: t.buyer.name, seller: t.seller.name, amount: t.amount, status: t.paymentStatus, date: t.transactionDate }));
          downloadCsv(`transactions-${Date.now()}.csv`, rows);
          addToast("success", "Transaction report exported");
        }} className="inline-flex items-center gap-2 rounded-lg border border-white/15 px-3 py-2 text-sm text-slate-100 hover:bg-white/10">
          <FileDown className="h-4 w-4" /> Export Report
        </button>
      </div>

      <TransactionStatsCards summary={response?.summary ?? emptySummary} />

      <section className="rounded-2xl border border-white/10 bg-[#0c1426] p-4">
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-6">
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search ID, buyer, seller, auction" className="xl:col-span-2 rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white" />
          <select value={paymentStatus} onChange={(e) => setPaymentStatus(e.target.value as TransactionFilters["paymentStatus"])} className="rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white">
            <option className="bg-[#0c1426]" value="all">All Payment Status</option>
            <option className="bg-[#0c1426]" value="completed">Completed</option>
            <option className="bg-[#0c1426]" value="pending">Pending</option>
            <option className="bg-[#0c1426]" value="failed">Failed</option>
            <option className="bg-[#0c1426]" value="refunded">Refunded</option>
          </select>
          <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value as TransactionFilters["paymentMethod"])} className="rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white">
            <option className="bg-[#0c1426]" value="all">All Methods</option>
            <option className="bg-[#0c1426]" value="credit_card">Credit Card</option>
            <option className="bg-[#0c1426]" value="paypal">PayPal</option>
            <option className="bg-[#0c1426]" value="bank_transfer">Bank Transfer</option>
            <option className="bg-[#0c1426]" value="apple_pay">Apple Pay</option>
            <option className="bg-[#0c1426]" value="cash_deposit">Cash Deposit</option>
          </select>
          <select value={commissionStatus} onChange={(e) => setCommissionStatus(e.target.value as TransactionFilters["commissionStatus"])} className="rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white">
            <option className="bg-[#0c1426]" value="all">All Commissions</option>
            <option className="bg-[#0c1426]" value="paid_to_seller">Paid to Seller</option>
            <option className="bg-[#0c1426]" value="pending_commission">Pending Commission</option>
            <option className="bg-[#0c1426]" value="refunded">Refunded</option>
          </select>
          <input type="number" value={minAmount} onChange={(e) => setMinAmount(e.target.value)} placeholder="Min amount" className="rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white" />
          <input type="number" value={maxAmount} onChange={(e) => setMaxAmount(e.target.value)} placeholder="Max amount" className="rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white" />
          <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className="rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white" />
          <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} className="rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white" />
          <select value={String(limit)} onChange={(e) => updateParams({ limit: Number(e.target.value), page: 1 })} className="rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white">
            <option className="bg-[#0c1426]" value="10">10 / page</option>
            <option className="bg-[#0c1426]" value="20">20 / page</option>
            <option className="bg-[#0c1426]" value="50">50 / page</option>
          </select>
        </div>
        <div className="mt-3 flex justify-end">
          <button type="button" onClick={refresh} className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-3 py-1.5 text-xs text-slate-200 hover:bg-white/10"><RefreshCw className="h-3.5 w-3.5" /> Refresh</button>
        </div>
      </section>

      {loading ? <DataTableSkeleton /> : null}
      {!loading && error ? <EmptyState title="Failed to load transactions" description={error} actionLabel="Retry" onAction={refresh} /> : null}
      {empty ? <EmptyState title="No transactions found" description="Adjust filters or search keywords." /> : null}

      {!loading && !error && !empty ? (
        <>
          <TransactionTable
            transactions={transactions}
            selectedIds={selectedIds}
            onSelectAllAction={(checked) => setSelectedIds(checked ? transactions.map((t) => t.id) : [])}
            onSelectOneAction={(id) => setSelectedIds((prev) => prev.includes(id) ? prev.filter((v) => v !== id) : [...prev, id])}
            sortBy={sortBy}
            sortDirection={sortDirection}
            onSortAction={onSort}
            onDownloadAction={(tx) => downloadInvoicePdf(tx)}
            onRefundAction={(tx) => {
              setRefundAmount(String(tx.amount));
              setDialog({ type: "refund", tx });
            }}
            onSendReceiptAction={(tx) => setDialog({ type: "sendReceipt", tx })}
            onResendPaymentAction={(tx) => setDialog({ type: "resendPayment", tx })}
            onMarkPaidAction={(tx) => setDialog({ type: "markPaid", tx })}
            onDisputeAction={(tx) => setDialog({ type: "dispute", tx })}
          />
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-400">Page <span className="text-white">{response?.page ?? 1}</span> of <span className="text-white">{response?.totalPages ?? 1}</span></p>
            <div className="flex gap-2">
              <button type="button" disabled={(response?.page ?? 1) <= 1} onClick={() => updateParams({ page: (response?.page ?? 1) - 1 })} className="rounded-lg border border-white/15 px-3 py-1.5 text-sm text-slate-200 disabled:opacity-50">Previous</button>
              <button type="button" disabled={(response?.page ?? 1) >= (response?.totalPages ?? 1)} onClick={() => updateParams({ page: (response?.page ?? 1) + 1 })} className="rounded-lg border border-white/15 px-3 py-1.5 text-sm text-slate-200 disabled:opacity-50">Next</button>
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}
