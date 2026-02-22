export type CategoryStatus = "active" | "inactive";
export type ItemCondition = "new" | "like_new" | "used" | "refurbished";
export type ItemType = "physical" | "digital" | "service";
export type ItemStatus = "active" | "inactive" | "archived";
export type PromotionTier = "bronze" | "silver" | "gold";
export type PromotionType = "featured" | "best_seller" | "new_arrival";

export interface CategoryImage {
  url: string;
  alt?: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  parentId?: string | null;
  status: CategoryStatus;
  displayOrder: number;
  commissionRate?: number;
  allowBuyItNow: boolean;
  minDurationDays: number;
  maxDurationDays: number;
  rules?: string;
  prohibitedItems?: string;
  allowedConditions: ItemCondition[];
  metaTitle?: string;
  metaDescription?: string;
  metaKeywords?: string;
  image?: CategoryImage;
  icon?: CategoryImage;
  createdAt: string;
  updatedAt: string;
  totalItems: number;
  totalActiveAuctions: number;
  totalCompletedAuctions: number;
  featuredItemsCount: number;
  mostPopularItems: string[];
  activityLog: Array<{
    id: string;
    action: string;
    timestamp: string;
    actor: string;
    details: string;
  }>;
}

export interface Specification {
  id: string;
  key: string;
  value: string;
}

export interface ItemImage {
  id: string;
  url: string;
  alt?: string;
  order: number;
  isPrimary: boolean;
}

export interface Inventory {
  initialQuantity: number;
  quantitySold: number;
  quantityAvailable: number;
}

export interface Tag {
  id: string;
  name: string;
  color: string;
}

export interface Item {
  id: string;
  auctionId: string;
  auctionTitle: string;
  sellerId: string;
  sellerName: string;
  title: string;
  sku?: string;
  description: string;
  categoryId: string;
  categoryName: string;
  condition: ItemCondition;
  itemType: ItemType;
  status: ItemStatus;
  inventory: Inventory;
  images: ItemImage[];
  specifications: Specification[];
  brand?: string;
  model?: string;
  color?: string;
  size?: string;
  weight?: number;
  weightUnit?: "kg" | "g";
  dimensions?: {
    length: number;
    width: number;
    height: number;
    unit: "cm" | "in";
  };
  shippingWeight?: number;
  packageWeight?: number;
  shippingCost?: number;
  freeShipping: boolean;
  shipsTo: string[];
  tags: Tag[];
  isFeatured: boolean;
  archived: boolean;
  startingPrice: number;
  reservePrice?: number;
  currentHighestBid: number;
  bidCount: number;
  viewsCount: number;
  favoriteCount: number;
  soldCount: number;
  metaTitle?: string;
  metaDescription?: string;
  metaKeywords?: string;
  createdAt: string;
  updatedAt: string;
  activityLog: Array<{
    id: string;
    action: string;
    timestamp: string;
    actor: string;
    details: string;
  }>;
}

export interface FeaturedItem {
  id: string;
  itemId: string;
  title: string;
  image: string;
  categoryId: string;
  categoryName: string;
  featuredSince: string;
  promotionType: PromotionType;
  tier: PromotionTier;
  status: "active" | "expired" | "scheduled";
  expiryDate?: string;
  priority: number;
  promotionCost: number;
}

export interface CategoryFilters {
  search: string;
  status: CategoryStatus | "all";
  hasParent: "yes" | "no" | "all";
}

export interface ItemFilters {
  search: string;
  categoryId: string;
  status: ItemStatus | "all";
  condition: ItemCondition | "all";
  itemType: ItemType | "all";
  dateFrom: string;
  dateTo: string;
  seller: string;
}

export interface FeaturedFilters {
  search: string;
  categoryId: string;
  promotionType: PromotionType | "all";
  status: "active" | "expired" | "scheduled" | "all";
  tier: PromotionTier | "all";
}

export interface PaginationParams {
  page: number;
  limit: number;
  sortBy: string;
  sortDirection: "asc" | "desc";
}

export interface CategoryQueryParams extends CategoryFilters, PaginationParams {
  sortBy: "name" | "totalItems" | "createdAt";
}

export interface ItemQueryParams extends ItemFilters, PaginationParams {
  sortBy: "title" | "category" | "createdAt" | "itemCount";
}

export interface FeaturedQueryParams extends FeaturedFilters, PaginationParams {
  sortBy: "priority" | "featuredSince" | "title";
}

export interface CategoryListResponse {
  categories: Category[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  summary: {
    total: number;
    active: number;
    inactive: number;
    withParent: number;
    rootCategories: number;
  };
}

export interface ItemListResponse {
  items: Item[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  summary: {
    total: number;
    active: number;
    inactive: number;
    archived: number;
  };
}

export interface FeaturedListResponse {
  featuredItems: FeaturedItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  summary: {
    total: number;
    bronze: number;
    silver: number;
    gold: number;
  };
}

export interface CategoryFormValues {
  name: string;
  slug: string;
  description: string;
  parentId: string;
  status: CategoryStatus;
  displayOrder: number;
  commissionRate: number | "";
  allowBuyItNow: boolean;
  minDurationDays: number;
  maxDurationDays: number;
  rules: string;
  prohibitedItems: string;
  allowedConditions: ItemCondition[];
  metaTitle: string;
  metaDescription: string;
  metaKeywords: string;
  imageUrl: string;
  iconUrl: string;
}

export interface ItemFormValues {
  title: string;
  description: string;
  categoryId: string;
  condition: ItemCondition;
  itemType: ItemType;
  sku: string;
  sellerId: string;
  primaryImage: string;
  additionalImages: string[];
  brand: string;
  model: string;
  color: string;
  size: string;
  weight: number | "";
  weightUnit: "kg" | "g";
  dimLength: number | "";
  dimWidth: number | "";
  dimHeight: number | "";
  dimUnit: "cm" | "in";
  quantityAvailable: number;
  initialQuantity: number;
  shippingWeight: number | "";
  packageWeight: number | "";
  shippingCost: number | "";
  freeShipping: boolean;
  shipsTo: string;
  tags: string;
  status: ItemStatus;
  featured: boolean;
  archive: boolean;
  metaTitle: string;
  metaDescription: string;
  metaKeywords: string;
  specs: Array<{ key: string; value: string }>;
}
