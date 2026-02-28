import type {
  Category,
  FeaturedItem,
  Item,
  ItemCondition,
  ItemStatus,
  ItemType,
  PromotionTier,
  PromotionType,
  Specification,
  Tag,
} from "./types";

function iso(days: number, hours = 12) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(hours, 0, 0, 0);
  return d.toISOString();
}

const baseCategories = [
  "Luxury Watches",
  "Electronics",
  "Art & Collectibles",
  "Vehicles",
  "Fashion",
  "Home & Decor",
  "Sports Memorabilia",
  "Jewelry",
];

const subCategories = {
  "Luxury Watches": ["Swiss", "Vintage", "Sport", "Limited Edition"],
  Electronics: ["Laptops", "Phones", "Audio", "Gaming"],
  "Art & Collectibles": ["Paintings", "Sculptures", "Coins", "Cards"],
  Vehicles: ["Cars", "Motorbikes", "Electric", "Classics"],
  Fashion: ["Bags", "Shoes", "Streetwear", "Designer"],
  "Home & Decor": ["Furniture", "Lighting", "Kitchen", "Wall Art"],
  "Sports Memorabilia": ["Cricket", "Football", "Basketball", "Tennis"],
  Jewelry: ["Rings", "Necklaces", "Bracelets", "Earrings"],
} as const;

function slug(s: string) {
  return s
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

const conditions: ItemCondition[] = ["new", "like_new", "used", "refurbished"];
const itemTypes: ItemType[] = ["physical", "digital", "service"];
const itemStatuses: ItemStatus[] = ["active", "inactive", "archived"];

const tagBank: Tag[] = [
  { id: "tag-1", name: "hot", color: "#f59e0b" },
  { id: "tag-2", name: "verified", color: "#06b6d4" },
  { id: "tag-3", name: "rare", color: "#a855f7" },
  { id: "tag-4", name: "limited", color: "#22c55e" },
  { id: "tag-5", name: "collector", color: "#ef4444" },
];

const imagePool = [
  "https://images.unsplash.com/photo-1547996160-81dfa63595aa?w=900&q=80&fm=png", // Rolex Watch
  "https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=900&q=80&fm=png", // Camera
  "https://images.unsplash.com/photo-1460353581641-37baddab0fa2?w=900&q=80&fm=png", // Running Shoes
  "https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?w=900&q=80&fm=png", // Modern Watch
  "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=900&q=80&fm=png", // Nike Shoes
  "https://images.unsplash.com/photo-1518546305927-5a555bb7020d?w=900&q=80&fm=png", // Ring/Jewelry
  "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=900&q=80&fm=png", // Headphones
  "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=900&q=80&fm=png", // Headphones (reused to avoid 404)
  "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=900&q=80&fm=png", // MacBook
];

const sellers = [
  "Kavindu R.",
  "Dilani P.",
  "Nuwan S.",
  "Amara T.",
  "Roshan M.",
  "Yashoda L.",
  "Sahan K.",
  "Nimali S.",
];

const rootCategories: Category[] = baseCategories.map((name, index) => ({
  id: `CAT-${100 + index}`,
  name,
  slug: slug(name),
  description: `${name} listings and auction-ready inventory`,
  parentId: null,
  status: index % 7 === 0 ? "inactive" : "active",
  displayOrder: index + 1,
  commissionRate: 6 + (index % 4),
  allowBuyItNow: index % 2 === 0,
  minDurationDays: 1,
  maxDurationDays: 14,
  rules: `All ${name} listings require authenticity verification before activation.`,
  prohibitedItems: "Counterfeit, damaged beyond repair, restricted goods",
  allowedConditions: ["new", "like_new", "used", "refurbished"],
  metaTitle: `${name} Auctions`,
  metaDescription: `Browse and bid on top ${name.toLowerCase()} in verified auctions.`,
  metaKeywords: `${name.toLowerCase()}, auctions, bidding`,
  image: { url: imagePool[index % imagePool.length], alt: name },
  icon: { url: imagePool[(index + 1) % imagePool.length], alt: `${name} icon` },
  createdAt: iso(-(45 + index), 10),
  updatedAt: iso(-(8 + index), 15),
  totalItems: 0,
  totalActiveAuctions: 0,
  totalCompletedAuctions: 0,
  featuredItemsCount: 0,
  mostPopularItems: [],
  activityLog: [
    {
      id: `CA-${index}-1`,
      action: "Category created",
      timestamp: iso(-(45 + index), 10),
      actor: "admin@syntaurix.com",
      details: "Initial category setup",
    },
  ],
}));

const childCategories: Category[] = rootCategories.flatMap((parent, pIndex) =>
  subCategories[parent.name as keyof typeof subCategories].map((name, cIndex) => ({
    id: `CAT-${300 + pIndex * 10 + cIndex}`,
    name,
    slug: slug(`${parent.name}-${name}`),
    description: `${name} products under ${parent.name}`,
    parentId: parent.id,
    status: cIndex % 5 === 0 ? "inactive" : "active",
    displayOrder: cIndex + 1,
    commissionRate: 5 + (cIndex % 3),
    allowBuyItNow: true,
    minDurationDays: 1,
    maxDurationDays: 10,
    rules: `Subcategory policy for ${name}`,
    prohibitedItems: "Illegal imports",
    allowedConditions: ["new", "like_new", "used"],
    metaTitle: `${name} Auctions`,
    metaDescription: `Browse ${name.toLowerCase()} items`,
    metaKeywords: `${name.toLowerCase()}, auctions`,
    image: { url: imagePool[(pIndex + cIndex) % imagePool.length], alt: name },
    icon: { url: imagePool[(pIndex + cIndex + 1) % imagePool.length], alt: `${name} icon` },
    createdAt: iso(-(30 + pIndex + cIndex), 11),
    updatedAt: iso(-(5 + pIndex + cIndex), 14),
    totalItems: 0,
    totalActiveAuctions: 0,
    totalCompletedAuctions: 0,
    featuredItemsCount: 0,
    mostPopularItems: [],
    activityLog: [
      {
        id: `CA-CH-${pIndex}-${cIndex}`,
        action: "Subcategory created",
        timestamp: iso(-(30 + pIndex + cIndex), 11),
        actor: "admin@syntaurix.com",
        details: `Created under ${parent.name}`,
      },
    ],
  })),
);

export const mockCategories: Category[] = [...rootCategories, ...childCategories];

function buildSpecs(category: string, idx: number): Specification[] {
  const brands = ["Rolex", "Apple", "Sony", "Nike", "Cartier", "Samsung"];
  const brand = brands[idx % brands.length];
  return [
    { id: `SP-${idx}-1`, key: "Brand", value: brand },
    { id: `SP-${idx}-2`, key: "Authenticity", value: "Verified" },
    { id: `SP-${idx}-3`, key: "Color", value: ["Black", "Space Gray", "Silver", "Gold", "Navy"][idx % 5] },
    { id: `SP-${idx}-4`, key: "Category", value: category },
  ];
}

const itemTitles = [
  "Rolex Submariner Date",
  "Omega Speedmaster Moonwatch",
  "MacBook Pro M3 Max 16-inch",
  "Sony Alpha a7 IV Camera",
  "iPhone 15 Pro Titanium",
  "Cartier Love Bracelet",
  "Air Jordan 1 Retro High",
  "Sony WH-1000XM5 Headphones",
  "Leica M6 Classic Camera",
  "Samsung Galaxy S24 Ultra",
];

export const mockItems: Item[] = Array.from({ length: 80 }, (_, index) => {
  const category = mockCategories[index % mockCategories.length];
  const condition = conditions[index % conditions.length];
  const itemType = itemTypes[index % itemTypes.length];
  const status = itemStatuses[index % itemStatuses.length];
  const currentBid = 150000 + index * 8500;
  const quantity = 1 + (index % 10);
  const sold = Math.floor(quantity * (index % 4 === 0 ? 0.6 : 0.3));

  return {
    id: `ITM-${2000 + index}`,
    auctionId: `AUC-${3000 + (index % 24)}`,
    auctionTitle: `${itemTitles[index % itemTitles.length]} Auction`,
    sellerId: `SEL-${500 + (index % sellers.length)}`,
    sellerName: sellers[index % sellers.length],
    title: `${itemTitles[index % itemTitles.length]} ${index + 1}`,
    sku: `SKU-${4000 + index}`,
    description: "Premium item in verified condition, listed by trusted seller with full inspection records.",
    categoryId: category.id,
    categoryName: category.name,
    condition,
    itemType,
    status,
    inventory: {
      initialQuantity: quantity,
      quantitySold: sold,
      quantityAvailable: Math.max(0, quantity - sold),
    },
    images: Array.from({ length: 4 }, (_, imgIdx) => ({
      id: `IMG-${index}-${imgIdx}`,
      url: imagePool[(index + imgIdx) % imagePool.length],
      alt: `Item ${index + 1} image ${imgIdx + 1}`,
      order: imgIdx + 1,
      isPrimary: imgIdx === 0,
    })),
    specifications: buildSpecs(category.name, index),
    brand: ["Rolex", "Apple", "Sony", "Nike", "Cartier", "Samsung"][index % 6],
    model: ["2024 Edition", "Latest Model", "Series 9", "Ultra High"][index % 4],
    color: ["Black", "Blue", "Silver", "Gold", "Green"][index % 5],
    size: ["S", "M", "L", "XL"][index % 4],
    weight: 0.5 + (index % 7) * 0.2,
    weightUnit: "kg",
    dimensions: {
      length: 10 + (index % 7),
      width: 8 + (index % 5),
      height: 4 + (index % 4),
      unit: "cm",
    },
    shippingWeight: 1.2 + (index % 3) * 0.5,
    packageWeight: 1.5 + (index % 4) * 0.4,
    shippingCost: index % 3 === 0 ? 3500 + index * 10 : 0,
    freeShipping: index % 3 !== 0,
    shipsTo: ["Sri Lanka", "UAE", "Singapore"].slice(0, 1 + (index % 3)),
    tags: [tagBank[index % tagBank.length], tagBank[(index + 2) % tagBank.length]],
    isFeatured: index % 5 === 0,
    archived: status === "archived",
    startingPrice: currentBid - 25000,
    reservePrice: currentBid + 15000,
    currentHighestBid: currentBid,
    bidCount: 8 + (index % 35),
    viewsCount: 300 + index * 13,
    favoriteCount: 20 + (index % 40),
    soldCount: sold,
    metaTitle: `${itemTitles[index % itemTitles.length]} | Deal It`,
    metaDescription: `Bid for ${itemTitles[index % itemTitles.length]} now.`,
    metaKeywords: `${itemTitles[index % itemTitles.length].toLowerCase()}, auction`,
    createdAt: iso(-(45 - (index % 40)), 9),
    updatedAt: iso(-(index % 12), 16),
    activityLog: [
      {
        id: `IA-${index}-1`,
        action: "Item created",
        timestamp: iso(-(45 - (index % 40)), 9),
        actor: "admin@syntaurix.com",
        details: "Item listed by seller.",
      },
      {
        id: `IA-${index}-2`,
        action: "Item updated",
        timestamp: iso(-(index % 12), 16),
        actor: "system",
        details: "Metadata synced.",
      },
    ],
  };
});

const tiers: PromotionTier[] = ["bronze", "silver", "gold"];
const promoTypes: PromotionType[] = ["featured", "best_seller", "new_arrival"];

export const mockFeaturedItems: FeaturedItem[] = mockItems
  .filter((item) => item.isFeatured)
  .slice(0, 25)
  .map((item, index) => ({
    id: `FEA-${700 + index}`,
    itemId: item.id,
    title: item.title,
    image: item.images[0]?.url || imagePool[0],
    categoryId: item.categoryId,
    categoryName: item.categoryName,
    featuredSince: iso(-(index % 20), 10),
    promotionType: promoTypes[index % promoTypes.length],
    tier: tiers[index % tiers.length],
    status: (index % 7 === 0 ? "expired" : index % 5 === 0 ? "scheduled" : "active") as
      | "active"
      | "expired"
      | "scheduled",
    expiryDate: iso(10 + (index % 20), 12),
    priority: index + 1,
    promotionCost: (tiers[index % tiers.length] === "gold" ? 30000 : tiers[index % tiers.length] === "silver" ? 18000 : 9000),
  }));

// hydrate category stats based on items
for (const category of mockCategories) {
  const items = mockItems.filter((item) => item.categoryId === category.id);
  category.totalItems = items.length;
  category.totalActiveAuctions = items.filter((item) => item.status === "active").length;
  category.totalCompletedAuctions = Math.floor(items.length * 0.35);
  category.featuredItemsCount = items.filter((item) => item.isFeatured).length;
  category.mostPopularItems = items
    .sort((a, b) => b.viewsCount - a.viewsCount)
    .slice(0, 3)
    .map((item) => item.title);
}
