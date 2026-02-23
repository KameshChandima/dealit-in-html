import type { BidStatus, DisputePriority, DisputeStatus, PaymentStatus } from "./types";
import { bidStatusStyles, disputePriorityStyles, disputeStatusStyles, paymentStatusStyles } from "./utils";

export function BidStatusBadge({ status }: { status: BidStatus }) {
  return <span className={`inline-flex rounded-full border px-2 py-0.5 text-xs ${bidStatusStyles[status]}`}>{status}</span>;
}

export function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  return <span className={`inline-flex rounded-full border px-2 py-0.5 text-xs ${paymentStatusStyles[status]}`}>{status}</span>;
}

export function DisputeStatusBadge({ status }: { status: DisputeStatus }) {
  return <span className={`inline-flex rounded-full border px-2 py-0.5 text-xs ${disputeStatusStyles[status]}`}>{status.replace("_", " ")}</span>;
}

export function PriorityBadge({ priority }: { priority: DisputePriority }) {
  return <span className={`text-xs font-semibold uppercase ${disputePriorityStyles[priority]}`}>{priority}</span>;
}
