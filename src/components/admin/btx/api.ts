import { mockBids, mockDisputes, mockTransactions } from "./mockData";
import type {
  Bid,
  BidListResponse,
  BidQueryParams,
  Dispute,
  DisputeListResponse,
  DisputeQueryParams,
  DisputeStatus,
  PaymentStatus,
  Transaction,
  TransactionListResponse,
  TransactionQueryParams,
} from "./types";

let bidsDb: Bid[] = [...mockBids];
const transactionsDb: Transaction[] = [...mockTransactions];
let disputesDb: Dispute[] = [...mockDisputes];

const disputeStatusRank: Record<DisputeStatus, number> = {
  open: 1,
  under_review: 2,
  resolved: 3,
  closed: 4,
};

async function sleep(ms = 280) {
  await new Promise((resolve) => setTimeout(resolve, ms));
}

function cmp(a: string | number, b: string | number, dir: "asc" | "desc") {
  if (a === b) return 0;
  const value = a > b ? 1 : -1;
  return dir === "asc" ? value : -value;
}

export async function fetchBids(params: BidQueryParams): Promise<BidListResponse> {
  await sleep();
  const q = params.search.trim().toLowerCase();

  let rows = [...bidsDb];

  if (q) {
    rows = rows.filter((b) =>
      `${b.id} ${b.auctionTitle} ${b.bidder.name}`.toLowerCase().includes(q),
    );
  }

  if (params.status !== "all") rows = rows.filter((b) => b.status === params.status);
  if (params.auctionStatus !== "all") rows = rows.filter((b) => b.auctionStatus === params.auctionStatus);
  if (params.minAmount !== undefined) rows = rows.filter((b) => b.bidAmount >= params.minAmount!);
  if (params.maxAmount !== undefined) rows = rows.filter((b) => b.bidAmount <= params.maxAmount!);
  if (params.dateFrom) {
    const from = new Date(params.dateFrom).getTime();
    rows = rows.filter((b) => new Date(b.bidTime).getTime() >= from);
  }
  if (params.dateTo) {
    const to = new Date(params.dateTo).getTime();
    rows = rows.filter((b) => new Date(b.bidTime).getTime() <= to);
  }

  rows.sort((a, b) => {
    if (params.sortBy === "bidAmount") return cmp(a.bidAmount, b.bidAmount, params.sortDirection);
    if (params.sortBy === "bidTime") return cmp(new Date(a.bidTime).getTime(), new Date(b.bidTime).getTime(), params.sortDirection);
    if (params.sortBy === "bidderName") return cmp(a.bidder.name.toLowerCase(), b.bidder.name.toLowerCase(), params.sortDirection);
    return cmp(a.auctionTitle.toLowerCase(), b.auctionTitle.toLowerCase(), params.sortDirection);
  });

  const total = rows.length;
  const totalPages = Math.max(1, Math.ceil(total / params.limit));
  const page = Math.min(Math.max(1, params.page), totalPages);
  const slice = rows.slice((page - 1) * params.limit, page * params.limit);

  const summary = bidsDb.reduce(
    (acc, b) => {
      acc.totalBids += 1;
      acc.totalValue += b.bidAmount;
      if (b.status === "winning") acc.winning += 1;
      if (b.status === "outbid") acc.outbid += 1;
      if (b.status === "canceled") acc.canceled += 1;
      return acc;
    },
    { totalBids: 0, totalValue: 0, winning: 0, outbid: 0, canceled: 0 },
  );

  return { bids: slice, total, page, limit: params.limit, totalPages, summary };
}

export async function fetchBidById(id: string) {
  await sleep(180);
  return bidsDb.find((b) => b.id === id) ?? null;
}

export async function cancelBid(id: string) {
  await sleep(200);
  const index = bidsDb.findIndex((b) => b.id === id);
  if (index < 0) throw new Error("Bid not found");
  bidsDb[index] = {
    ...bidsDb[index],
    status: "canceled",
    activityLog: [
      {
        id: `BA-C-${Date.now()}`,
        action: "Bid canceled",
        timestamp: new Date().toISOString(),
        actor: "admin@syntaurix.com",
        details: "Bid canceled from admin module.",
      },
      ...bidsDb[index].activityLog,
    ],
  };
  return bidsDb[index];
}

export async function deleteBid(id: string) {
  await sleep(200);
  bidsDb = bidsDb.filter((b) => b.id !== id);
}

export async function bulkCancelBids(ids: string[]) {
  await sleep(220);
  const set = new Set(ids);
  bidsDb = bidsDb.map((b) => (set.has(b.id) ? { ...b, status: "canceled" } : b));
}

export async function bulkDeleteBids(ids: string[]) {
  await sleep(220);
  const set = new Set(ids);
  bidsDb = bidsDb.filter((b) => !set.has(b.id));
}

export async function fetchTransactions(params: TransactionQueryParams): Promise<TransactionListResponse> {
  await sleep();
  const q = params.search.trim().toLowerCase();

  let rows = [...transactionsDb];
  if (q) {
    rows = rows.filter((t) =>
      `${t.id} ${t.buyer.name} ${t.seller.name} ${t.auctionTitle}`.toLowerCase().includes(q),
    );
  }

  if (params.paymentStatus !== "all") rows = rows.filter((t) => t.paymentStatus === params.paymentStatus);
  if (params.paymentMethod !== "all") rows = rows.filter((t) => t.paymentMethod === params.paymentMethod);
  if (params.commissionStatus !== "all") rows = rows.filter((t) => t.commissionStatus === params.commissionStatus);
  if (params.minAmount !== undefined) rows = rows.filter((t) => t.amount >= params.minAmount!);
  if (params.maxAmount !== undefined) rows = rows.filter((t) => t.amount <= params.maxAmount!);
  if (params.dateFrom) {
    const from = new Date(params.dateFrom).getTime();
    rows = rows.filter((t) => new Date(t.transactionDate).getTime() >= from);
  }
  if (params.dateTo) {
    const to = new Date(params.dateTo).getTime();
    rows = rows.filter((t) => new Date(t.transactionDate).getTime() <= to);
  }

  rows.sort((a, b) => {
    if (params.sortBy === "amount") return cmp(a.amount, b.amount, params.sortDirection);
    if (params.sortBy === "transactionDate") return cmp(new Date(a.transactionDate).getTime(), new Date(b.transactionDate).getTime(), params.sortDirection);
    if (params.sortBy === "buyerName") return cmp(a.buyer.name.toLowerCase(), b.buyer.name.toLowerCase(), params.sortDirection);
    return cmp(a.seller.name.toLowerCase(), b.seller.name.toLowerCase(), params.sortDirection);
  });

  const total = rows.length;
  const totalPages = Math.max(1, Math.ceil(total / params.limit));
  const page = Math.min(Math.max(1, params.page), totalPages);
  const slice = rows.slice((page - 1) * params.limit, page * params.limit);

  const summary = transactionsDb.reduce(
    (acc, t) => {
      acc.totalTransactions += 1;
      acc.totalAmount += t.amount;
      if (t.paymentStatus === "completed") acc.completed += 1;
      if (t.paymentStatus === "pending") acc.pending += 1;
      if (t.paymentStatus === "failed") acc.failed += 1;
      if (t.paymentStatus === "refunded") acc.refunded += 1;
      return acc;
    },
    {
      totalTransactions: 0,
      totalAmount: 0,
      completed: 0,
      pending: 0,
      failed: 0,
      refunded: 0,
    },
  );

  return {
    transactions: slice,
    total,
    page,
    limit: params.limit,
    totalPages,
    summary,
  };
}

export async function fetchTransactionById(id: string) {
  await sleep(180);
  return transactionsDb.find((t) => t.id === id) ?? null;
}

export async function setTransactionStatus(id: string, status: PaymentStatus) {
  await sleep(220);
  const index = transactionsDb.findIndex((t) => t.id === id);
  if (index < 0) throw new Error("Transaction not found");

  const tx = transactionsDb[index];
  const next: Transaction = {
    ...tx,
    paymentStatus: status,
    refund:
      status === "refunded"
        ? {
            amount: Math.round(tx.amount * 0.8),
            reason: "Manual refund",
            date: new Date().toISOString(),
          }
        : tx.refund,
    activityTimeline: [
      {
        id: `TA-${Date.now()}`,
        action: "Payment status changed",
        timestamp: new Date().toISOString(),
        performedBy: "admin@syntaurix.com",
        details: `Payment status changed to ${status}`,
      },
      ...tx.activityTimeline,
    ],
  };

  transactionsDb[index] = next;
  return next;
}

export async function processRefund(id: string, amount: number, reason: string) {
  await sleep(220);
  const index = transactionsDb.findIndex((t) => t.id === id);
  if (index < 0) throw new Error("Transaction not found");

  const tx = transactionsDb[index];
  transactionsDb[index] = {
    ...tx,
    paymentStatus: "refunded",
    refund: { amount, reason, date: new Date().toISOString() },
    activityTimeline: [
      {
        id: `TA-R-${Date.now()}`,
        action: "Refund processed",
        timestamp: new Date().toISOString(),
        performedBy: "admin@syntaurix.com",
        details: `Refund processed for ${amount} due to ${reason}`,
      },
      ...tx.activityTimeline,
    ],
  };

  return transactionsDb[index];
}

export async function fetchDisputes(params: DisputeQueryParams): Promise<DisputeListResponse> {
  await sleep();
  const q = params.search.trim().toLowerCase();

  let rows = [...disputesDb];

  if (q) {
    rows = rows.filter((d) =>
      `${d.id} ${d.transactionId} ${d.buyer.name} ${d.seller.name}`.toLowerCase().includes(q),
    );
  }
  if (params.status !== "all") rows = rows.filter((d) => d.status === params.status);
  if (params.reason !== "all") rows = rows.filter((d) => d.reason === params.reason);
  if (params.priority !== "all") rows = rows.filter((d) => d.priority === params.priority);
  if (params.dateFrom) {
    const from = new Date(params.dateFrom).getTime();
    rows = rows.filter((d) => new Date(d.createdDate).getTime() >= from);
  }
  if (params.dateTo) {
    const to = new Date(params.dateTo).getTime();
    rows = rows.filter((d) => new Date(d.createdDate).getTime() <= to);
  }

  rows.sort((a, b) => {
    if (params.sortBy === "createdDate") return cmp(new Date(a.createdDate).getTime(), new Date(b.createdDate).getTime(), params.sortDirection);
    if (params.sortBy === "status") return cmp(disputeStatusRank[a.status], disputeStatusRank[b.status], params.sortDirection);
    const pA = a.priority === "high" ? 1 : a.priority === "medium" ? 2 : 3;
    const pB = b.priority === "high" ? 1 : b.priority === "medium" ? 2 : 3;
    return cmp(pA, pB, params.sortDirection);
  });

  const total = rows.length;
  const totalPages = Math.max(1, Math.ceil(total / params.limit));
  const page = Math.min(Math.max(params.page, 1), totalPages);
  const slice = rows.slice((page - 1) * params.limit, page * params.limit);

  const summary = disputesDb.reduce(
    (acc, d) => {
      acc.totalDisputes += 1;
      if (d.status === "open") acc.open += 1;
      if (d.status === "under_review") acc.underReview += 1;
      if (d.status === "resolved") acc.resolved += 1;
      if (d.status === "closed") acc.closed += 1;
      return acc;
    },
    { totalDisputes: 0, open: 0, underReview: 0, resolved: 0, closed: 0 },
  );

  return { disputes: slice, total, page, limit: params.limit, totalPages, summary };
}

export async function fetchDisputeById(id: string) {
  await sleep(180);
  return disputesDb.find((d) => d.id === id) ?? null;
}

export async function updateDisputeStatus(id: string, status: DisputeStatus, resolutionDescription?: string) {
  await sleep(220);
  const index = disputesDb.findIndex((d) => d.id === id);
  if (index < 0) throw new Error("Dispute not found");
  const d = disputesDb[index];

  disputesDb[index] = {
    ...d,
    status,
    resolutionDescription: resolutionDescription || d.resolutionDescription,
    resolvedDate: status === "resolved" || status === "closed" ? new Date().toISOString() : d.resolvedDate,
    activityLog: [
      {
        id: `DA-${Date.now()}`,
        action: "Dispute status updated",
        timestamp: new Date().toISOString(),
        actor: "admin@syntaurix.com",
        details: `Status changed to ${status}`,
      },
      ...d.activityLog,
    ],
  };

  return disputesDb[index];
}

export async function addDisputeNote(id: string, message: string, internalOnly = true) {
  await sleep(180);
  const index = disputesDb.findIndex((d) => d.id === id);
  if (index < 0) throw new Error("Dispute not found");
  const d = disputesDb[index];
  disputesDb[index] = {
    ...d,
    messages: [
      {
        id: `MSG-${Date.now()}`,
        sender: "Admin",
        senderRole: "admin",
        message,
        timestamp: new Date().toISOString(),
        internalOnly,
      },
      ...d.messages,
    ],
  };
  return disputesDb[index];
}

export async function createDisputeFromBid(
  bidId: string,
  reason: Dispute["reason"],
  description: string,
) {
  await sleep(220);
  const bid = bidsDb.find((b) => b.id === bidId);
  if (!bid) throw new Error("Bid not found");

  const tx = transactionsDb.find((t) => t.id === bid.transactionId) || transactionsDb[0];

  const dispute: Dispute = {
    id: `DSP-${1500 + disputesDb.length + 1}`,
    transactionId: tx.id,
    transactionTitle: tx.auctionTitle,
    buyer: tx.buyer,
    seller: tx.seller,
    amountInvolved: tx.amount,
    reason,
    description,
    status: "open",
    priority: "medium",
    reporter: "buyer",
    createdDate: new Date().toISOString(),
    assignedTo: "Support A",
    evidence: [],
    messages: [],
    activityLog: [
      {
        id: `DA-N-${Date.now()}`,
        action: "Dispute created",
        timestamp: new Date().toISOString(),
        actor: "admin@syntaurix.com",
        details: `Created from bid ${bidId}`,
      },
    ],
  };

  disputesDb = [dispute, ...disputesDb];
  return dispute;
}
