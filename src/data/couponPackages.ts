export type CouponTone = "bronze" | "silver" | "gold" | "diamond";

export type CouponPackage = {
  id: string;
  name: string;
  tier: string;
  prefix: string;
  tone: CouponTone;
  lkr: number;
  tokens: number;
  badge?: "Small Bonus" | "Popular" | "Best Value" | "Exclusive";
  offerText: string;
};

export const COUPON_PACKAGES: CouponPackage[] = [
  {
    id: "bronze",
    name: "Bronze Starter",
    tier: "Bronze",
    prefix: "BRZ",
    tone: "bronze",
    lkr: 1000,
    tokens: 1000,
    badge: "Small Bonus",
    offerText: "Great for first bids",
  },
  {
    id: "silver",
    name: "Silver Plus",
    tier: "Silver",
    prefix: "SLV",
    tone: "silver",
    lkr: 2500,
    tokens: 2500,
    badge: "Popular",
    offerText: "Balanced value pack",
  },
  {
    id: "gold",
    name: "Gold Pro",
    tier: "Gold",
    prefix: "GLD",
    tone: "gold",
    lkr: 5000,
    tokens: 5000,
    badge: "Best Value",
    offerText: "High-frequency bidding",
  },
  {
    id: "diamond",
    name: "Diamond Max",
    tier: "Diamond",
    prefix: "DMD",
    tone: "diamond",
    lkr: 10000,
    tokens: 10000,
    badge: "Exclusive",
    offerText: "Premium auction access",
  },
];
