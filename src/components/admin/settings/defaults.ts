import type { DiscountCode, PromotionPackage } from "./types";

export function buildDefaultDiscount(): DiscountCode {
  const now = new Date().toISOString();
  const week = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

  return {
    id: "",
    code: "",
    description: "",
    type: "percentage",
    value: 10,
    usageLimit: 100,
    usedCount: 0,
    validFrom: now,
    validTo: week,
    status: "active",
    createdAt: now,
    updatedAt: now,
    maxDiscount: 50,
    minimumPurchase: 0,
    maxPerCustomer: 1,
    applyTo: "all",
    selectedCategories: [],
    selectedSellers: [],
    selectedUsers: [],
    excludeCategories: [],
    stackable: false,
    appliesTo: "item_price",
    requiresMembership: false,
    timezone: "America/New_York",
    sendEmailOnCreate: false,
    announcement: "",
    usageHistory: [],
  };
}

export function buildDefaultPromotion(): PromotionPackage {
  return {
    id: "",
    name: "",
    price: 0,
    duration: "7 days",
    features: [],
    activeListingsUsing: 0,
    status: "active",
    maxItems: 10,
    multiUnitDiscount: 0,
    sortOrder: 1,
  };
}
