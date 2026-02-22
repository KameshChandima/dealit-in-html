import { auctionCategories, auctionSellers, mockAuctions } from "./mockData";
import {
  allowedStatusTransitions,
  buildDefaultAuctionFormValues,
  toDateTimeInputValue,
} from "./utils";
import type {
  Auction,
  AuctionFormValues,
  AuctionStatus,
  AuctionsListResponse,
  AuctionsQueryParams,
} from "./types";

let auctionsDb: Auction[] = [...mockAuctions];

const statusOrder: Record<AuctionStatus, number> = {
  draft: 0,
  pending: 1,
  active: 2,
  completed: 3,
  canceled: 4,
};

function sleep(ms = 320) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function compare(a: string | number, b: string | number, dir: "asc" | "desc") {
  if (a === b) return 0;
  const output = a > b ? 1 : -1;
  return dir === "asc" ? output : -output;
}

function toNumber(value: string | number | undefined) {
  if (value === undefined || value === "") return undefined;
  const parsed = Number(value);
  return Number.isNaN(parsed) ? undefined : parsed;
}

export async function fetchAuctions(params: AuctionsQueryParams): Promise<AuctionsListResponse> {
  await sleep();

  const query = params.search.trim().toLowerCase();
  const minPrice = toNumber(params.minPrice);
  const maxPrice = toNumber(params.maxPrice);

  let filtered = [...auctionsDb];

  if (query) {
    filtered = filtered.filter((auction) => {
      const haystack = `${auction.id} ${auction.title} ${auction.seller.name}`.toLowerCase();
      return haystack.includes(query);
    });
  }

  if (params.status !== "all") {
    filtered = filtered.filter((auction) => auction.status === params.status);
  }

  if (params.category && params.category !== "all") {
    filtered = filtered.filter((auction) => auction.category === params.category);
  }

  if (params.dateFrom) {
    const fromMs = new Date(params.dateFrom).getTime();
    filtered = filtered.filter((auction) => new Date(auction.startDate).getTime() >= fromMs);
  }

  if (params.dateTo) {
    const toMs = new Date(params.dateTo).getTime();
    filtered = filtered.filter((auction) => new Date(auction.endDate).getTime() <= toMs);
  }

  if (minPrice !== undefined) {
    filtered = filtered.filter((auction) => auction.currentBid >= minPrice);
  }

  if (maxPrice !== undefined) {
    filtered = filtered.filter((auction) => auction.currentBid <= maxPrice);
  }

  filtered.sort((a, b) => {
    if (params.sortBy === "title") return compare(a.title.toLowerCase(), b.title.toLowerCase(), params.sortDirection);
    if (params.sortBy === "startDate") {
      return compare(new Date(a.startDate).getTime(), new Date(b.startDate).getTime(), params.sortDirection);
    }
    if (params.sortBy === "endDate") {
      return compare(new Date(a.endDate).getTime(), new Date(b.endDate).getTime(), params.sortDirection);
    }
    if (params.sortBy === "currentBid") return compare(a.currentBid, b.currentBid, params.sortDirection);
    return compare(statusOrder[a.status], statusOrder[b.status], params.sortDirection);
  });

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / params.limit));
  const page = Math.min(Math.max(params.page, 1), totalPages);
  const offset = (page - 1) * params.limit;
  const auctions = filtered.slice(offset, offset + params.limit);

  const summary = auctionsDb.reduce(
    (acc, auction) => {
      acc.total += 1;
      acc[auction.status] += 1;
      return acc;
    },
    { total: 0, draft: 0, pending: 0, active: 0, completed: 0, canceled: 0 },
  );

  return {
    auctions,
    total,
    page,
    limit: params.limit,
    totalPages,
    summary,
    categories: ["all", ...auctionCategories],
  };
}

export async function fetchAuctionById(id: string) {
  await sleep(220);
  return auctionsDb.find((auction) => auction.id === id) ?? null;
}

export async function createAuction(values: AuctionFormValues) {
  await sleep(360);

  const seller = auctionSellers.find((entry) => entry.id === values.sellerId);
  if (!seller) throw new Error("Seller is required");

  const id = `AUC-${3000 + auctionsDb.length + 1}`;
  const currentBid = values.startPrice;

  const next: Auction = {
    id,
    title: values.title,
    category: values.category,
    description: values.description,
    condition: values.condition,
    itemLocation: values.itemLocation,
    seller,
    status: values.status,
    startPrice: values.startPrice,
    reservePrice: values.reservePrice === "" ? undefined : Number(values.reservePrice),
    currentBid,
    bidIncrement: values.bidIncrement,
    buyNowPrice: values.buyNowPrice === "" ? undefined : Number(values.buyNowPrice),
    startDate: new Date(values.startDate).toISOString(),
    endDate: new Date(values.endDate).toISOString(),
    isFeatured: values.isFeatured,
    allowBestOffer: values.allowBestOffer,
    autoRenewal: values.autoRenewal,
    shippingAvailable: values.shippingAvailable,
    image: values.primaryImage,
    gallery: [values.primaryImage, ...values.additionalImages],
    stats: {
      totalBids: 0,
      uniqueBidders: 0,
      averageBid: 0,
      viewsCount: 0,
    },
    bidHistory: [],
    activityLog: [
      {
        id: `ACT-${id}-1`,
        action: "Auction created",
        timestamp: new Date().toISOString(),
        performedBy: "admin@syntaurix.com",
        details: "Listing created from admin panel",
      },
    ],
  };

  auctionsDb = [next, ...auctionsDb];
  return next;
}

export async function updateAuction(id: string, values: AuctionFormValues) {
  await sleep(360);

  const index = auctionsDb.findIndex((auction) => auction.id === id);
  if (index === -1) throw new Error("Auction not found");

  const seller = auctionSellers.find((entry) => entry.id === values.sellerId);
  if (!seller) throw new Error("Seller is required");

  const existing = auctionsDb[index];

  const next: Auction = {
    ...existing,
    title: values.title,
    category: values.category,
    description: values.description,
    condition: values.condition,
    itemLocation: values.itemLocation,
    seller,
    status: values.status,
    startPrice: values.startPrice,
    reservePrice: values.reservePrice === "" ? undefined : Number(values.reservePrice),
    bidIncrement: values.bidIncrement,
    buyNowPrice: values.buyNowPrice === "" ? undefined : Number(values.buyNowPrice),
    startDate: new Date(values.startDate).toISOString(),
    endDate: new Date(values.endDate).toISOString(),
    isFeatured: values.isFeatured,
    allowBestOffer: values.allowBestOffer,
    autoRenewal: values.autoRenewal,
    shippingAvailable: values.shippingAvailable,
    image: values.primaryImage,
    gallery: [values.primaryImage, ...values.additionalImages],
    activityLog: [
      {
        id: `ACT-${id}-${existing.activityLog.length + 1}`,
        action: "Auction updated",
        timestamp: new Date().toISOString(),
        performedBy: "admin@syntaurix.com",
        details: "Auction details edited from admin panel",
      },
      ...existing.activityLog,
    ],
  };

  auctionsDb[index] = next;
  return next;
}

export async function setAuctionStatus(id: string, nextStatus: AuctionStatus) {
  await sleep(260);
  const index = auctionsDb.findIndex((auction) => auction.id === id);
  if (index === -1) throw new Error("Auction not found");

  const current = auctionsDb[index];
  if (!allowedStatusTransitions[current.status].includes(nextStatus) && current.status !== nextStatus) {
    throw new Error(`Cannot change status from ${current.status} to ${nextStatus}`);
  }

  const next: Auction = {
    ...current,
    status: nextStatus,
    activityLog: [
      {
        id: `ACT-${id}-${current.activityLog.length + 1}`,
        action: "Status updated",
        timestamp: new Date().toISOString(),
        performedBy: "admin@syntaurix.com",
        details: `Status changed to ${nextStatus}`,
      },
      ...current.activityLog,
    ],
  };

  auctionsDb[index] = next;
  return next;
}

export async function extendAuction(id: string, newEndDateIso: string) {
  await sleep(260);
  const index = auctionsDb.findIndex((auction) => auction.id === id);
  if (index === -1) throw new Error("Auction not found");

  const newEndMs = new Date(newEndDateIso).getTime();
  const currentEndMs = new Date(auctionsDb[index].endDate).getTime();
  if (Number.isNaN(newEndMs) || newEndMs <= Date.now()) {
    throw new Error("New end date must be in the future");
  }
  if (newEndMs <= currentEndMs) {
    throw new Error("New end date must be after current end date");
  }

  const current = auctionsDb[index];
  const next: Auction = {
    ...current,
    endDate: new Date(newEndDateIso).toISOString(),
    activityLog: [
      {
        id: `ACT-${id}-${current.activityLog.length + 1}`,
        action: "Auction extended",
        timestamp: new Date().toISOString(),
        performedBy: "admin@syntaurix.com",
        details: `End date updated to ${toDateTimeInputValue(newEndDateIso)}`,
      },
      ...current.activityLog,
    ],
  };
  auctionsDb[index] = next;
  return next;
}

export async function markAuctionSold(id: string) {
  return setAuctionStatus(id, "completed");
}

export async function toggleAuctionFeatured(id: string, featured: boolean) {
  await sleep(220);
  const index = auctionsDb.findIndex((auction) => auction.id === id);
  if (index === -1) throw new Error("Auction not found");

  const current = auctionsDb[index];
  const next: Auction = {
    ...current,
    isFeatured: featured,
    activityLog: [
      {
        id: `ACT-${id}-${current.activityLog.length + 1}`,
        action: featured ? "Promoted" : "Unpromoted",
        timestamp: new Date().toISOString(),
        performedBy: "admin@syntaurix.com",
        details: featured ? "Auction marked as featured" : "Auction removed from featured",
      },
      ...current.activityLog,
    ],
  };

  auctionsDb[index] = next;
  return next;
}

export async function deleteAuction(id: string) {
  await sleep(260);
  auctionsDb = auctionsDb.filter((auction) => auction.id !== id);
}

export async function bulkDeleteAuctions(ids: string[]) {
  await sleep(300);
  const set = new Set(ids);
  auctionsDb = auctionsDb.filter((auction) => !set.has(auction.id));
}

export async function bulkSetAuctionStatus(ids: string[], status: AuctionStatus) {
  await sleep(300);
  const set = new Set(ids);
  auctionsDb = auctionsDb.map((auction) => {
    if (!set.has(auction.id)) return auction;
    if (!allowedStatusTransitions[auction.status].includes(status) && auction.status !== status) return auction;
    return { ...auction, status };
  });
}

export function getAuctionFormDefaults() {
  return buildDefaultAuctionFormValues();
}

export function getAuctionSellers() {
  return auctionSellers;
}

export function getAuctionCategories() {
  return auctionCategories;
}
