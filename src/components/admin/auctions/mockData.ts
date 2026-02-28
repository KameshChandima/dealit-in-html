import type {
  Auction,
  AuctionActivity,
  AuctionBidHistory,
  AuctionCondition,
  AuctionSeller,
  AuctionStatus,
} from "./types";

export const auctionCategories = [
  "Luxury Watches",
  "Electronics",
  "Art & Collectibles",
  "Vehicles",
  "Fashion",
  "Home & Decor",
  "Sports Memorabilia",
  "Jewelry",
];

export const auctionSellers: AuctionSeller[] = [
  { id: "SEL-001", name: "Kavindu Rathnayake", email: "kavindu@mail.com", rating: 4.8, totalSales: 44 },
  { id: "SEL-002", name: "Dilani Perera", email: "dilani@mail.com", rating: 4.7, totalSales: 35 },
  { id: "SEL-003", name: "Nuwan Silva", email: "nuwan@mail.com", rating: 4.6, totalSales: 52 },
  { id: "SEL-004", name: "Amara Theekshana", email: "amara@mail.com", rating: 4.9, totalSales: 61 },
  { id: "SEL-005", name: "Roshan Mendis", email: "roshan@mail.com", rating: 4.5, totalSales: 29 },
  { id: "SEL-006", name: "Sachini Jayasuriya", email: "sachini@mail.com", rating: 4.7, totalSales: 39 },
];

function dateWithOffset(days: number, hour: number): string {
  const dt = new Date();
  dt.setDate(dt.getDate() + days);
  dt.setHours(hour, 0, 0, 0);
  return dt.toISOString();
}

function makeBidHistory(index: number): AuctionBidHistory[] {
  const total = 6 + (index % 8);
  const bids: AuctionBidHistory[] = Array.from({ length: total }, (_, i) => ({
    id: `BID-${index}-${i + 1}`,
    bidderId: `USR-${200 + i}`,
    bidderName: ["Kasun", "Nimali", "Tharindu", "Yashoda", "Faiz", "Malsha", "Sahan"][i % 7] + ` ${String.fromCharCode(65 + (i % 5))}.`,
    amount: 120000 + index * 6500 + i * (2200 + index * 20),
    timestamp: dateWithOffset(-((i % 6) + 1), 10 + (i % 8)),
    status: i === total - 1 ? "winning" : "outbid",
  }));
  return bids;
}

function makeActivity(index: number): AuctionActivity[] {
  return [
    {
      id: `ACT-${index}-1`,
      action: "Auction created",
      timestamp: dateWithOffset(-(20 + index), 9),
      performedBy: "System",
      details: "Initial listing was submitted by seller.",
    },
    {
      id: `ACT-${index}-2`,
      action: "Approved by admin",
      timestamp: dateWithOffset(-(15 + index), 11),
      performedBy: "admin@syntaurix.com",
      details: "Listing approved after moderation checks.",
    },
    {
      id: `ACT-${index}-3`,
      action: "Bid placed",
      timestamp: dateWithOffset(-(index % 4), 15),
      performedBy: "Automated feed",
      details: "Latest bid recorded and ranking updated.",
    },
  ];
}

const titles = [
  "Rolex Submariner Date 2024",
  "Omega Speedmaster Moonwatch",
  "MacBook Pro 16-inch M3 Max",
  "Sony Alpha a7 IV Mirrorless",
  "iPhone 15 Pro Max Titanium",
  "Cartier Love Bracelet Gold",
  "Air Jordan 1 Retro High OG",
  "Sony WH-1000XM5 Headphones",
  "Leica M6 Classic Camera",
  "Samsung Galaxy S24 Ultra",
];

const conditions: AuctionCondition[] = ["new", "like_new", "used", "refurbished"];
const statuses: AuctionStatus[] = ["active", "pending", "completed", "canceled", "draft"];

const images = [
  "https://images.unsplash.com/photo-1547996160-81dfa63595aa?w=1000&q=80&fm=png",
  "https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=1000&q=80&fm=png",
  "https://images.unsplash.com/photo-1460353581641-37baddab0fa2?w=1000&q=80&fm=png",
  "https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?w=1000&q=80&fm=png",
  "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=1000&q=80&fm=png",
  "https://images.unsplash.com/photo-1518546305927-5a555bb7020d?w=1000&q=80&fm=png",
  "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=1000&q=80&fm=png",
  "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=1000&q=80&fm=png",
];

export const mockAuctions: Auction[] = Array.from({ length: 24 }, (_, index) => {
  const bidHistory = makeBidHistory(index);
  const currentBid = bidHistory[bidHistory.length - 1].amount;
  const startPrice = Math.round(currentBid * 0.72);
  const startDate = dateWithOffset(-(10 + (index % 12)), 9 + (index % 5));
  const endDate = dateWithOffset(index % 2 === 0 ? 3 + (index % 5) : -(index % 5), 20 - (index % 6));
  const status = statuses[index % statuses.length];

  return {
    id: `AUC-${(3001 + index).toString()}`,
    title: titles[index % titles.length],
    category: auctionCategories[index % auctionCategories.length],
    description:
      "This premium auction lot includes verified authenticity documents and is inspected by our valuation team. The item has high market demand and competitive bid activity.",
    condition: conditions[index % conditions.length],
    itemLocation: ["Colombo", "Kandy", "Galle", "Negombo"][index % 4],
    seller: auctionSellers[index % auctionSellers.length],
    status,
    startPrice,
    reservePrice: startPrice + 45000,
    currentBid,
    bidIncrement: 1000 + (index % 4) * 500,
    buyNowPrice: currentBid + 90000,
    startDate,
    endDate,
    isFeatured: index % 4 === 0,
    allowBestOffer: index % 2 === 0,
    autoRenewal: index % 5 === 0,
    shippingAvailable: index % 3 !== 0,
    image: images[index % images.length],
    gallery: [
      images[index % images.length],
      images[(index + 1) % images.length],
      images[(index + 2) % images.length],
    ],
    stats: {
      totalBids: bidHistory.length,
      uniqueBidders: Math.max(2, Math.floor(bidHistory.length * 0.65)),
      averageBid: Math.round(bidHistory.reduce((sum, bid) => sum + bid.amount, 0) / bidHistory.length),
      viewsCount: 320 + index * 27,
    },
    bidHistory,
    activityLog: makeActivity(index),
  };
});
