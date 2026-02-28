"use client";

import Link from "next/link";
import { ArrowDown, ArrowUp, Download, Eye, Mail, RefreshCw, ShieldAlert } from "lucide-react";
import type { Transaction, TransactionQueryParams } from "./types";
import { PaymentStatusBadge } from "./StatusBadge";
import { PaymentMethodBadge } from "./PaymentMethodIcon";
import { formatCurrencyLkr, formatDateTime } from "./utils";

type Props = {
  transactions: Transaction[];
  selectedIds: string[];
  onSelectAllAction: (checked: boolean) => void;
  onSelectOneAction: (id: string) => void;
  sortBy: TransactionQueryParams["sortBy"];
  sortDirection: TransactionQueryParams["sortDirection"];
  onSortAction: (value: TransactionQueryParams["sortBy"]) => void;
  onDownloadAction: (tx: Transaction) => void;
  onRefundAction: (tx: Transaction) => void;
  onSendReceiptAction: (tx: Transaction) => void;
  onResendPaymentAction: (tx: Transaction) => void;
  onMarkPaidAction: (tx: Transaction) => void;
  onDisputeAction: (tx: Transaction) => void;
};

function SortButton({ id, label, sortBy, sortDirection, onSort }: { id: TransactionQueryParams["sortBy"]; label: string; sortBy: TransactionQueryParams["sortBy"]; sortDirection: TransactionQueryParams["sortDirection"]; onSort: (v: TransactionQueryParams["sortBy"]) => void }) {
  const active = id === sortBy;
  return (
    <button type="button" onClick={() => onSort(id)} className="inline-flex items-center gap-1 text-xs uppercase tracking-wide text-slate-300 hover:text-white">
      {label}
      {active ? (sortDirection === "asc" ? <ArrowUp className="h-3.5 w-3.5" /> : <ArrowDown className="h-3.5 w-3.5" />) : null}
    </button>
  );
}

export function TransactionTable({ transactions, selectedIds, onSelectAllAction, onSelectOneAction, sortBy, sortDirection, onSortAction, onDownloadAction, onRefundAction, onSendReceiptAction, onResendPaymentAction, onMarkPaidAction, onDisputeAction }: Props) {
  const allSelected = transactions.length > 0 && transactions.every((t) => selectedIds.includes(t.id));

  return (
    <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#0c1426]">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1300px] text-left">
          <thead className="bg-white/[0.03]">
            <tr>
              <th className="px-3 py-3"><input type="checkbox" checked={allSelected} onChange={(e) => onSelectAllAction(e.target.checked)} className="h-4 w-4" /></th>
              <th className="px-3 py-3 text-xs uppercase tracking-wide text-slate-400">Transaction ID</th>
              <th className="px-3 py-3"><SortButton id="buyerName" label="Buyer" sortBy={sortBy} sortDirection={sortDirection} onSort={onSortAction} /></th>
              <th className="px-3 py-3"><SortButton id="sellerName" label="Seller" sortBy={sortBy} sortDirection={sortDirection} onSort={onSortAction} /></th>
              <th className="px-3 py-3 text-xs uppercase tracking-wide text-slate-400">Auction</th>
              <th className="px-3 py-3"><SortButton id="amount" label="Amount" sortBy={sortBy} sortDirection={sortDirection} onSort={onSortAction} /></th>
              <th className="px-3 py-3 text-xs uppercase tracking-wide text-slate-400">Payment Status</th>
              <th className="px-3 py-3 text-xs uppercase tracking-wide text-slate-400">Method</th>
              <th className="px-3 py-3"><SortButton id="transactionDate" label="Date" sortBy={sortBy} sortDirection={sortDirection} onSort={onSortAction} /></th>
              <th className="px-3 py-3 text-xs uppercase tracking-wide text-slate-400">Actions</th>
            </tr>
          </thead>
          <tbody>
            {transactions.map((tx) => (
              <tr key={tx.id} className="border-t border-white/5 hover:bg-white/[0.03]">
                <td className="px-3 py-3"><input type="checkbox" checked={selectedIds.includes(tx.id)} onChange={() => onSelectOneAction(tx.id)} className="h-4 w-4" /></td>
                <td className="px-3 py-3 text-xs text-slate-300">{tx.id}</td>
                <td className="px-3 py-3 text-sm text-slate-200">{tx.buyer.name}</td>
                <td className="px-3 py-3 text-sm text-slate-200">{tx.seller.name}</td>
                <td className="px-3 py-3 text-sm text-white max-w-[220px] truncate" title={tx.auctionTitle}>{tx.auctionTitle}</td>
                <td className="px-3 py-3 text-sm text-slate-200">{formatCurrencyLkr(tx.amount)}</td>
                <td className="px-3 py-3"><PaymentStatusBadge status={tx.paymentStatus} /></td>
                <td className="px-3 py-3"><PaymentMethodBadge method={tx.paymentMethod} /></td>
                <td className="px-3 py-3 text-sm text-slate-300">{formatDateTime(tx.transactionDate)}</td>
                <td className="px-3 py-3">
                  <div className="flex items-center gap-1">
                    <Link href={`/admin/transactions/${tx.id}`} className="rounded p-1.5 text-slate-200 hover:bg-white/10" title="View"><Eye className="h-4 w-4" /></Link>
                    <button type="button" onClick={() => onDownloadAction(tx)} className="rounded p-1.5 text-cyan-200 hover:bg-cyan-500/10" title="Download invoice"><Download className="h-4 w-4" /></button>
                    <button type="button" onClick={() => onRefundAction(tx)} className="rounded p-1.5 text-rose-200 hover:bg-rose-500/10" title="Process refund"><RefreshCw className="h-4 w-4" /></button>
                    <button type="button" onClick={() => onSendReceiptAction(tx)} className="rounded p-1.5 text-emerald-200 hover:bg-emerald-500/10" title="Send receipt"><Mail className="h-4 w-4" /></button>
                    <button type="button" onClick={() => onResendPaymentAction(tx)} className="rounded p-1.5 text-amber-200 hover:bg-amber-500/10" title="Resend payment"><RefreshCw className="h-4 w-4" /></button>
                    <button type="button" onClick={() => onMarkPaidAction(tx)} className="rounded p-1.5 text-emerald-200 hover:bg-emerald-500/10" title="Mark paid"><Mail className="h-4 w-4" /></button>
                    <button type="button" onClick={() => onDisputeAction(tx)} className="rounded p-1.5 text-amber-200 hover:bg-amber-500/10" title="Create dispute"><ShieldAlert className="h-4 w-4" /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
