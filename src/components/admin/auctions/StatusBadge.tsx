import type { AuctionStatus } from "./types";
import { auctionStatusMeta } from "./utils";

export function StatusBadge({ status }: { status: AuctionStatus }) {
  const meta = auctionStatusMeta[status];
  return <span className={`inline-flex rounded-full border px-2 py-0.5 text-xs font-medium ${meta.badge}`}>{meta.label}</span>;
}
