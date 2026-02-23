import { mockUsers } from "@/components/admin/users/mockData";
import { mockAuctions } from "@/components/admin/auctions/mockData";
import type {
  Bid,
  BidStatus,
  Dispute,
  DisputePriority,
  DisputeReason,
  DisputeStatus,
  PaymentMethod,
  PaymentStatus,
  Transaction,
} from "./types";

function isoOffset(days: number, hours = 12) {
  const dt = new Date();
  dt.setDate(dt.getDate() + days);
  dt.setHours(hours, 0, 0, 0);
  return dt.toISOString();
}

const paymentMethods: PaymentMethod[] = [
  "credit_card",
  "paypal",
  "bank_transfer",
  "apple_pay",
  "cash_deposit",
];

const paymentStatuses: PaymentStatus[] = ["completed", "pending", "failed", "refunded"];
const bidStatuses: BidStatus[] = ["winning", "outbid", "canceled"];
const disputeStatuses: DisputeStatus[] = ["open", "under_review", "resolved", "closed"];
const disputeReasons: DisputeReason[] = [
  "payment_issue",
  "item_not_received",
  "item_not_as_described",
  "other",
];
const priorities: DisputePriority[] = ["high", "medium", "low"];

function makeBidHistory(seed: number, amount: number) {
  return Array.from({ length: 7 }, (_, index) => ({
    id: `BH-${seed}-${index + 1}`,
    bidderName: mockUsers[(seed + index) % mockUsers.length].firstName + " " + mockUsers[(seed + index) % mockUsers.length].lastName,
    amount: amount - (6 - index) * (1200 + (seed % 5) * 250),
    timestamp: isoOffset(-(6 - index), 9 + (index % 6)),
    status: (index === 6 ? "winning" : "outbid") as BidStatus,
  }));
}

export const mockBids: Bid[] = Array.from({ length: 42 }, (_, index) => {
  const auction = mockAuctions[index % mockAuctions.length];
  const user = mockUsers[(index * 3) % mockUsers.length];
  const bidAmount = auction.currentBid - (index % 4) * 1000 + index * 700;
  const status = bidStatuses[index % bidStatuses.length];

  return {
    id: `BID-${5001 + index}`,
    auctionId: auction.id,
    auctionTitle: auction.title,
    auctionStatus: auction.status,
    bidder: {
      id: user.id,
      name: `${user.firstName} ${user.lastName}`,
      email: user.email,
      phone: user.phone,
      memberSince: user.joinDate,
      rating: 4 + (index % 10) / 10,
      totalBidsPlaced: user.stats.totalBids + index,
    },
    bidAmount,
    bidTime: isoOffset(-(index % 18), 8 + (index % 10)),
    status,
    currentHighestBid: auction.currentBid,
    reservePrice: auction.reservePrice,
    auctionEndTime: auction.endDate,
    transactionId: index % 2 === 0 ? `TRX-${9001 + index}` : undefined,
    bidHistoryForAuction: makeBidHistory(index, auction.currentBid),
    activityLog: [
      {
        id: `BA-${index}-1`,
        action: "Bid created",
        timestamp: isoOffset(-(index % 14), 10),
        actor: `${user.firstName} ${user.lastName}`,
        details: "Bid submitted through auction page.",
      },
      {
        id: `BA-${index}-2`,
        action: status === "canceled" ? "Bid canceled" : "Bid status updated",
        timestamp: isoOffset(-(index % 10), 14),
        actor: "system",
        details: `Bid state is now ${status}.`,
      },
    ],
  };
});

export const mockTransactions: Transaction[] = Array.from({ length: 38 }, (_, index) => {
  const bid = mockBids[index % mockBids.length];
  const sellerUser = mockUsers[(index * 2 + 5) % mockUsers.length];
  const status = paymentStatuses[index % paymentStatuses.length];
  const itemPrice = bid.bidAmount;
  const shipping = index % 3 === 0 ? 4500 : 0;
  const tax = Math.round(itemPrice * 0.08);
  const fee = Math.round(itemPrice * 0.05);
  const total = itemPrice + shipping + tax + fee;

  return {
    id: `TRX-${9001 + index}`,
    auctionId: bid.auctionId,
    auctionTitle: bid.auctionTitle,
    buyer: bid.bidder,
    seller: {
      id: sellerUser.id,
      name: `${sellerUser.firstName} ${sellerUser.lastName}`,
      email: sellerUser.email,
      phone: sellerUser.phone,
      memberSince: sellerUser.joinDate,
      rating: 4.1 + (index % 8) / 10,
      totalSales: sellerUser.stats.totalAuctions,
    },
    amount: total,
    paymentStatus: status,
    paymentMethod: paymentMethods[index % paymentMethods.length],
    transactionDate: isoOffset(-(index % 20), 11),
    commissionStatus:
      status === "refunded"
        ? "refunded"
        : status === "completed"
          ? "paid_to_seller"
          : "pending_commission",
    commissionPercentage: 8,
    commissionAmount: Math.round(total * 0.08),
    commissionPaymentDate: status === "completed" ? isoOffset(-(index % 10), 16) : undefined,
    billingAddress: `${14 + index}, Main Street, Colombo, Sri Lanka`,
    shippingAddress: `${60 + index}, Lake Road, Galle, Sri Lanka`,
    sellerPayoutAccount: `SL${(123450000 + index).toString()}`,
    itemDescription: "Verified auction lot with authenticity report.",
    finalBidAmount: itemPrice,
    amountBreakdown: {
      itemPrice,
      shippingCost: shipping,
      tax,
      buyersPremium: fee,
      total,
    },
    paymentDate: status === "completed" ? isoOffset(-(index % 19), 13) : undefined,
    paymentProcessorReference: `PAYREF-${7000 + index}`,
    paymentGatewayResponse: status === "failed" ? "Card authentication failed" : "Authorized",
    shippingMethod: shipping > 0 ? "Express Courier" : undefined,
    trackingNumber: shipping > 0 ? `TRK${30000 + index}` : undefined,
    estimatedDeliveryDate: shipping > 0 ? isoOffset(3 + (index % 5), 17) : undefined,
    deliveryStatus: shipping > 0 ? (["processing", "in_transit", "delivered", "failed"] as const)[index % 4] : undefined,
    invoiceNumber: `INV-${10000 + index}`,
    invoiceDate: isoOffset(-(index % 20), 12),
    refund:
      status === "refunded"
        ? {
            amount: Math.round(total * 0.85),
            reason: "Dispute settlement",
            date: isoOffset(-(index % 5), 10),
          }
        : undefined,
    activityTimeline: [
      {
        id: `TA-${index}-1`,
        action: "Transaction created",
        timestamp: isoOffset(-(index % 20), 11),
        performedBy: "system",
        details: "Transaction record generated from auction winner.",
      },
      {
        id: `TA-${index}-2`,
        action: `Payment ${status}`,
        timestamp: isoOffset(-(index % 18), 14),
        performedBy: "payment-gateway",
        details: `Payment status updated to ${status}.`,
      },
    ],
  };
});

export const mockDisputes: Dispute[] = Array.from({ length: 24 }, (_, index) => {
  const tx = mockTransactions[index % mockTransactions.length];
  const status = disputeStatuses[index % disputeStatuses.length];
  const reason = disputeReasons[index % disputeReasons.length];

  return {
    id: `DSP-${1201 + index}`,
    transactionId: tx.id,
    transactionTitle: tx.auctionTitle,
    buyer: tx.buyer,
    seller: tx.seller,
    amountInvolved: tx.amount,
    reason,
    description:
      reason === "item_not_received"
        ? "Buyer reported that shipment has not arrived within expected delivery window."
        : reason === "payment_issue"
          ? "Payment processing issue reported by seller due to settlement delay."
          : reason === "item_not_as_described"
            ? "Buyer claims the received item differs from listing details."
            : "General issue reported by party for manual review.",
    status,
    priority: priorities[index % priorities.length],
    reporter: index % 2 === 0 ? "buyer" : "seller",
    createdDate: isoOffset(-(index % 16), 9),
    resolvedDate: status === "resolved" || status === "closed" ? isoOffset(-(index % 4), 15) : undefined,
    assignedTo: ["Support A", "Support B", "Escalations Team"][index % 3],
    resolutionType: status === "resolved" ? (["full_refund", "partial_refund", "relist", "other"] as const)[index % 4] : undefined,
    resolutionDescription:
      status === "resolved" ? "Resolution discussed with both parties and confirmed by support." : undefined,
    proposedRefundAmount: status === "resolved" ? Math.round(tx.amount * 0.5) : undefined,
    evidence: [
      {
        id: `EVD-${index}-1`,
        name: "payment_receipt.png",
        type: "image",
        url: "https://images.unsplash.com/photo-1556740749-887f6717d7e4?w=900&q=80",
        uploadedAt: isoOffset(-(index % 13), 10),
      },
      {
        id: `EVD-${index}-2`,
        name: "conversation.pdf",
        type: "document",
        url: "#",
        uploadedAt: isoOffset(-(index % 11), 11),
      },
    ],
    messages: [
      {
        id: `MSG-${index}-1`,
        sender: tx.buyer.name,
        senderRole: "buyer",
        message: "Please review this issue. I attached supporting screenshots.",
        timestamp: isoOffset(-(index % 14), 12),
      },
      {
        id: `MSG-${index}-2`,
        sender: tx.seller.name,
        senderRole: "seller",
        message: "I have provided courier and payment evidence from my side.",
        timestamp: isoOffset(-(index % 13), 13),
      },
      {
        id: `MSG-${index}-3`,
        sender: "Support Team",
        senderRole: "admin",
        message: "Case is under investigation. We will update within 24 hours.",
        timestamp: isoOffset(-(index % 12), 15),
        internalOnly: index % 3 === 0,
      },
    ],
    activityLog: [
      {
        id: `DA-${index}-1`,
        action: "Dispute opened",
        timestamp: isoOffset(-(index % 16), 9),
        actor: tx.buyer.name,
        details: `Dispute created for reason: ${reason}`,
      },
      {
        id: `DA-${index}-2`,
        action: status === "open" ? "Awaiting review" : "Status changed",
        timestamp: isoOffset(-(index % 10), 14),
        actor: "support-system",
        details: `Current status: ${status}`,
      },
    ],
  };
});
