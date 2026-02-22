export type BidStatus = "winning" | "outbid" | "canceled";
export type AuctionStatus = "draft" | "pending" | "active" | "completed" | "canceled";

export type PaymentStatus = "pending" | "completed" | "failed" | "refunded";
export type PaymentMethod =
  | "credit_card"
  | "paypal"
  | "bank_transfer"
  | "apple_pay"
  | "cash_deposit";

export type CommissionStatus = "paid_to_seller" | "pending_commission" | "refunded";

export type DisputeStatus = "open" | "under_review" | "resolved" | "closed";
export type DisputeReason =
  | "payment_issue"
  | "item_not_received"
  | "item_not_as_described"
  | "other";
export type DisputePriority = "high" | "medium" | "low";

export interface PartyProfile {
  id: string;
  name: string;
  email: string;
  phone?: string;
  memberSince: string;
  rating: number;
  totalBidsPlaced?: number;
  totalSales?: number;
}

export interface BidActivity {
  id: string;
  action: string;
  timestamp: string;
  actor: string;
  details: string;
}

export interface Bid {
  id: string;
  auctionId: string;
  auctionTitle: string;
  auctionStatus: AuctionStatus;
  bidder: PartyProfile;
  bidAmount: number;
  bidTime: string;
  status: BidStatus;
  currentHighestBid: number;
  reservePrice?: number;
  auctionEndTime: string;
  transactionId?: string;
  bidHistoryForAuction: Array<{
    id: string;
    bidderName: string;
    amount: number;
    timestamp: string;
    status: BidStatus;
  }>;
  activityLog: BidActivity[];
}

export interface AmountBreakdown {
  itemPrice: number;
  shippingCost: number;
  tax: number;
  buyersPremium: number;
  total: number;
}

export interface RefundRequest {
  amount: number;
  reason: string;
  date: string;
}

export interface TransactionActivity {
  id: string;
  action: string;
  timestamp: string;
  performedBy: string;
  details: string;
}

export interface Transaction {
  id: string;
  auctionId: string;
  auctionTitle: string;
  buyer: PartyProfile;
  seller: PartyProfile;
  amount: number;
  paymentStatus: PaymentStatus;
  paymentMethod: PaymentMethod;
  transactionDate: string;
  commissionStatus: CommissionStatus;
  commissionPercentage: number;
  commissionAmount: number;
  commissionPaymentDate?: string;
  billingAddress: string;
  shippingAddress?: string;
  sellerPayoutAccount: string;
  itemDescription: string;
  finalBidAmount: number;
  amountBreakdown: AmountBreakdown;
  paymentDate?: string;
  paymentProcessorReference?: string;
  paymentGatewayResponse?: string;
  shippingMethod?: string;
  trackingNumber?: string;
  estimatedDeliveryDate?: string;
  deliveryStatus?: "processing" | "in_transit" | "delivered" | "failed";
  invoiceNumber: string;
  invoiceDate: string;
  refund?: RefundRequest;
  activityTimeline: TransactionActivity[];
}

export interface DisputeMessage {
  id: string;
  sender: string;
  senderRole: "buyer" | "seller" | "admin";
  message: string;
  timestamp: string;
  internalOnly?: boolean;
}

export interface DisputeEvidence {
  id: string;
  name: string;
  type: "image" | "document";
  url: string;
  uploadedAt: string;
}

export interface Dispute {
  id: string;
  transactionId: string;
  transactionTitle: string;
  buyer: PartyProfile;
  seller: PartyProfile;
  amountInvolved: number;
  reason: DisputeReason;
  description: string;
  status: DisputeStatus;
  priority: DisputePriority;
  reporter: "buyer" | "seller";
  createdDate: string;
  resolvedDate?: string;
  assignedTo?: string;
  resolutionType?: "full_refund" | "partial_refund" | "relist" | "other";
  resolutionDescription?: string;
  proposedRefundAmount?: number;
  evidence: DisputeEvidence[];
  messages: DisputeMessage[];
  activityLog: Array<{
    id: string;
    action: string;
    timestamp: string;
    actor: string;
    details: string;
  }>;
}

export interface PaginationParams {
  page: number;
  limit: number;
  sortBy: string;
  sortDirection: "asc" | "desc";
}

export interface BidFilters {
  search: string;
  status: BidStatus | "all";
  minAmount?: number;
  maxAmount?: number;
  dateFrom: string;
  dateTo: string;
  auctionStatus: AuctionStatus | "all";
}

export interface TransactionFilters {
  search: string;
  paymentStatus: PaymentStatus | "all";
  paymentMethod: PaymentMethod | "all";
  minAmount?: number;
  maxAmount?: number;
  dateFrom: string;
  dateTo: string;
  commissionStatus: CommissionStatus | "all";
}

export interface DisputeFilters {
  search: string;
  status: DisputeStatus | "all";
  reason: DisputeReason | "all";
  dateFrom: string;
  dateTo: string;
  priority: DisputePriority | "all";
}

export interface BidQueryParams extends BidFilters, PaginationParams {
  sortBy: "bidAmount" | "bidTime" | "bidderName" | "auctionTitle";
}

export interface TransactionQueryParams extends TransactionFilters, PaginationParams {
  sortBy: "amount" | "transactionDate" | "buyerName" | "sellerName";
}

export interface DisputeQueryParams extends DisputeFilters, PaginationParams {
  sortBy: "createdDate" | "status" | "priority";
}

export interface BidListResponse {
  bids: Bid[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  summary: {
    totalBids: number;
    totalValue: number;
    winning: number;
    outbid: number;
    canceled: number;
  };
}

export interface TransactionListResponse {
  transactions: Transaction[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  summary: {
    totalTransactions: number;
    totalAmount: number;
    completed: number;
    pending: number;
    failed: number;
    refunded: number;
  };
}

export interface DisputeListResponse {
  disputes: Dispute[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  summary: {
    totalDisputes: number;
    open: number;
    underReview: number;
    resolved: number;
    closed: number;
  };
}
