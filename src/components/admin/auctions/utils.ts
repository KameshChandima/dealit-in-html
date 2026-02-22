import type { Auction, AuctionFormValues, AuctionStatus } from "./types";

export const auctionStatusMeta: Record<AuctionStatus, { label: string; badge: string }> = {
  draft: { label: "Draft", badge: "bg-slate-500/15 border-slate-400/30 text-slate-200" },
  pending: { label: "Pending", badge: "bg-amber-500/15 border-amber-400/30 text-amber-200" },
  active: { label: "Active", badge: "bg-emerald-500/15 border-emerald-400/30 text-emerald-200" },
  completed: { label: "Completed", badge: "bg-sky-500/15 border-sky-400/30 text-sky-200" },
  canceled: { label: "Canceled", badge: "bg-rose-500/15 border-rose-400/30 text-rose-200" },
};

export const conditionLabels: Record<Auction["condition"], string> = {
  new: "New",
  like_new: "Like New",
  used: "Used",
  refurbished: "Refurbished",
};

export const allowedStatusTransitions: Record<AuctionStatus, AuctionStatus[]> = {
  draft: ["pending", "canceled"],
  pending: ["active", "canceled", "draft"],
  active: ["completed", "canceled"],
  completed: [],
  canceled: [],
};

export function formatCurrencyLkr(value: number) {
  return new Intl.NumberFormat("en-LK", {
    style: "currency",
    currency: "LKR",
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-LK", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

export function formatDateTime(value: string) {
  return new Intl.DateTimeFormat("en-LK", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

export function formatDuration(start: string, end: string) {
  const startMs = new Date(start).getTime();
  const endMs = new Date(end).getTime();
  const diff = Math.max(0, endMs - startMs);
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const days = Math.floor(hours / 24);
  const remHours = hours % 24;
  return `${days}d ${remHours}h`;
}

export function getTimeRemaining(endDate: string) {
  const diff = new Date(endDate).getTime() - Date.now();
  if (diff <= 0) return "Ended";
  const totalMin = Math.floor(diff / (1000 * 60));
  const days = Math.floor(totalMin / (60 * 24));
  const hours = Math.floor((totalMin % (60 * 24)) / 60);
  const mins = totalMin % 60;
  if (days > 0) return `${days}d ${hours}h ${mins}m`;
  return `${hours}h ${mins}m`;
}

export function getProgressPercent(startDate: string, endDate: string) {
  const startMs = new Date(startDate).getTime();
  const endMs = new Date(endDate).getTime();
  const now = Date.now();
  if (now <= startMs) return 0;
  if (now >= endMs) return 100;
  return Math.round(((now - startMs) / (endMs - startMs)) * 100);
}

export function validateAuctionForm(values: AuctionFormValues) {
  const errors: Partial<Record<keyof AuctionFormValues, string>> = {};

  if (!values.title.trim()) errors.title = "Title is required";
  if (values.title.length > 200) errors.title = "Title must be 200 characters or less";
  if (!values.category.trim()) errors.category = "Category is required";
  if (!values.description.trim()) errors.description = "Description is required";
  if (!values.sellerId.trim()) errors.sellerId = "Seller is required";

  if (values.startPrice < 0) errors.startPrice = "Starting price cannot be negative";
  if (values.bidIncrement <= 0) errors.bidIncrement = "Bid increment must be greater than zero";
  if (values.reservePrice !== "" && values.reservePrice < 0) errors.reservePrice = "Reserve price cannot be negative";
  if (values.buyNowPrice !== "" && values.buyNowPrice < 0) errors.buyNowPrice = "Buy now price cannot be negative";

  if (!values.startDate) errors.startDate = "Start date is required";
  if (!values.endDate && values.durationDays === "") errors.endDate = "End date or duration is required";

  const startMs = values.startDate ? new Date(values.startDate).getTime() : 0;
  const endMs = values.endDate ? new Date(values.endDate).getTime() : 0;
  if (values.startDate && values.endDate && endMs <= startMs) {
    errors.endDate = "End date must be after start date";
  }

  if (!values.primaryImage) {
    errors.primaryImage = "Primary image is required";
  }
  if (values.additionalImages.length > 5) {
    errors.additionalImages = "Maximum 5 additional images are allowed";
  }

  return errors;
}

export function auctionToFormValues(auction: Auction): AuctionFormValues {
  return {
    title: auction.title,
    category: auction.category,
    description: auction.description,
    condition: auction.condition,
    itemLocation: auction.itemLocation || "",
    sellerId: auction.seller.id,
    startPrice: auction.startPrice,
    reservePrice: auction.reservePrice ?? "",
    bidIncrement: auction.bidIncrement,
    buyNowPrice: auction.buyNowPrice ?? "",
    startDate: toDateTimeInputValue(auction.startDate),
    endDate: toDateTimeInputValue(auction.endDate),
    durationDays: "",
    status: auction.status,
    isFeatured: auction.isFeatured,
    allowBestOffer: auction.allowBestOffer,
    autoRenewal: auction.autoRenewal,
    shippingAvailable: auction.shippingAvailable,
    primaryImage: auction.image,
    additionalImages: auction.gallery.slice(1),
  };
}

export function buildDefaultAuctionFormValues() {
  const start = new Date();
  start.setHours(start.getHours() + 1);
  const end = new Date(start);
  end.setDate(end.getDate() + 3);

  return {
    title: "",
    category: "",
    description: "",
    condition: "new" as const,
    itemLocation: "",
    sellerId: "",
    startPrice: 0,
    reservePrice: "" as const,
    bidIncrement: 1,
    buyNowPrice: "" as const,
    startDate: toDateTimeInputValue(start.toISOString()),
    endDate: toDateTimeInputValue(end.toISOString()),
    durationDays: "" as const,
    status: "draft" as const,
    isFeatured: false,
    allowBestOffer: false,
    autoRenewal: false,
    shippingAvailable: true,
    primaryImage: "",
    additionalImages: [] as string[],
  };
}

export function toDateTimeInputValue(iso: string) {
  const dt = new Date(iso);
  const pad = (num: number) => String(num).padStart(2, "0");
  return `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}T${pad(dt.getHours())}:${pad(dt.getMinutes())}`;
}
