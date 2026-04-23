export type UserStatus = "active" | "suspended" | "banned" | "locked";
export type UserType = "buyer" | "seller" | "both";

export interface UserAddress {
  line1?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  country?: string;
}

export interface UserVerification {
  emailVerified: boolean;
  phoneVerified: boolean;
  idVerified: boolean;
}

export interface UserStats {
  totalAuctions: number;
  totalBids: number;
  totalItemsWon: number;
  totalSpent: number;
  successRate: number;
}

export interface UserActivity {
  id: string;
  type: "auction" | "bid" | "payment" | "login" | "status" | "profile";
  action: string;
  details: string;
  timestamp: string;
}

export interface UserAuction {
  id: string;
  title: string;
  status: "active" | "pending" | "completed" | "canceled";
  startingPrice: number;
  currentBid: number;
  endsAt: string;
}

export interface UserBid {
  id: string;
  auctionTitle: string;
  amount: number;
  placedAt: string;
  status: "winning" | "outbid" | "won" | "lost";
}

export interface UserPayment {
  id: string;
  type: "purchase" | "refund" | "commission";
  amount: number;
  status: "success" | "pending" | "failed";
  method: string;
  createdAt: string;
}

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  username: string;
  avatarUrl?: string;
  userType: UserType;
  status: UserStatus;
  bio?: string;
  address?: UserAddress;
  verification: UserVerification;
  commissionRate: number;
  joinDate: string;
  lastLogin: string;
  stats: UserStats;
  activities: UserActivity[];
  auctions: UserAuction[];
  bids: UserBid[];
  payments: UserPayment[];
}

export interface UserFilters {
  search: string;
  status: UserStatus | "all";
  userType: UserType | "all";
}

export interface PaginationParams {
  page: number;
  limit: number;
  sortBy: "name" | "email" | "joinDate" | "status";
  sortDirection: "asc" | "desc";
}

export interface UsersQueryParams extends UserFilters, PaginationParams {}

export interface UsersListResponse {
  users: User[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  summary: {
    totalUsers: number;
    activeUsers: number;
    suspendedUsers: number;
    bannedUsers: number;
    lockedUsers: number;
    buyers: number;
    sellers: number;
    bothTypes: number;
  };
}

export interface UserFormValues {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  username: string;
  userType: UserType;
  status: UserStatus;
  bio: string;
  address: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  emailVerified: boolean;
  phoneVerified: boolean;
  idVerified: boolean;
  commissionRate: number;
}
