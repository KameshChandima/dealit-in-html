export type AuctionStatus =
  | "draft"
  | "pending"
  | "active"
  | "completed"
  | "canceled";

export type AuctionCondition = "new" | "like_new" | "used" | "refurbished";

export interface AuctionBidHistory {
  id: string;
  bidderId: string;
  bidderName: string;
  amount: number;
  timestamp: string;
  status: "winning" | "outbid";
}

export interface AuctionStats {
  totalBids: number;
  uniqueBidders: number;
  averageBid: number;
  viewsCount: number;
}

export interface AuctionActivity {
  id: string;
  action: string;
  timestamp: string;
  performedBy: string;
  details: string;
}

export interface AuctionSeller {
  id: string;
  name: string;
  email: string;
  rating: number;
  totalSales: number;
}

export interface Auction {
  id: string;
  title: string;
  category: string;
  description: string;
  condition: AuctionCondition;
  itemLocation?: string;
  seller: AuctionSeller;
  status: AuctionStatus;
  startPrice: number;
  reservePrice?: number;
  currentBid: number;
  bidIncrement: number;
  buyNowPrice?: number;
  startDate: string;
  endDate: string;
  isFeatured: boolean;
  allowBestOffer: boolean;
  autoRenewal: boolean;
  shippingAvailable: boolean;
  image: string;
  gallery: string[];
  stats: AuctionStats;
  bidHistory: AuctionBidHistory[];
  activityLog: AuctionActivity[];
}

export interface AuctionFilters {
  search: string;
  status: AuctionStatus | "all";
  category: string;
  dateFrom: string;
  dateTo: string;
  minPrice?: number;
  maxPrice?: number;
}

export interface AuctionPaginationParams {
  page: number;
  limit: number;
  sortBy: "title" | "startDate" | "endDate" | "currentBid" | "status";
  sortDirection: "asc" | "desc";
}

export interface AuctionsQueryParams extends AuctionFilters, AuctionPaginationParams {}

export interface AuctionsListResponse {
  auctions: Auction[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  summary: {
    total: number;
    active: number;
    pending: number;
    completed: number;
    canceled: number;
    draft: number;
  };
  categories: string[];
}

export interface AuctionFormValues {
  title: string;
  category: string;
  description: string;
  condition: AuctionCondition;
  itemLocation: string;
  sellerId: string;
  startPrice: number;
  reservePrice: number | "";
  bidIncrement: number;
  buyNowPrice: number | "";
  startDate: string;
  endDate: string;
  durationDays: number | "";
  status: AuctionStatus;
  isFeatured: boolean;
  allowBestOffer: boolean;
  autoRenewal: boolean;
  shippingAvailable: boolean;
  primaryImage: string;
  additionalImages: string[];
}
