import type {
  CommissionSettings,
  DiscountCode,
  FeeBreakdown,
  PricingSettings,
  TierRate,
} from "./types";

export function formatCurrency(amount: number, currency = "USD") {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatPercent(value: number) {
  return `${value.toFixed(2)}%`;
}

export function formatDate(value: string) {
  if (!value) return "-";
  return new Intl.DateTimeFormat("en-US", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

export function formatDateTime(value: string) {
  if (!value) return "-";
  return new Intl.DateTimeFormat("en-US", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

export function getTierForAmount(tiers: TierRate[], amount: number) {
  return tiers.find((tier) => amount >= tier.minAmount && amount <= tier.maxAmount);
}

export function calculateCommission(settings: CommissionSettings, amount: number, category?: string, seller?: string) {
  const sellerRate = seller
    ? settings.sellerSpecific.find((entry) => entry.sellerName === seller && entry.status === "active")
    : undefined;
  if (sellerRate) return (amount * sellerRate.rate) / 100;

  const categoryRate = category
    ? settings.categoryOverrides.find(
        (entry) => entry.category === category && entry.status === "active" && !entry.useGlobalRate,
      )
    : undefined;
  if (categoryRate) return (amount * categoryRate.overrideRate) / 100;

  if (settings.calculationMethod === "tiered") {
    const tier = getTierForAmount(settings.tieredRates, amount);
    if (tier) return (amount * tier.rate) / 100;
  }

  return (amount * settings.globalRate) / 100;
}

export function calculateFeeBreakdown(
  pricing: PricingSettings,
  payload: {
    itemPrice: number;
    shipping: number;
    category?: string;
    addOnIds?: string[];
  },
): FeeBreakdown {
  const addOnIds = new Set(payload.addOnIds ?? []);
  const listingCategoryFee = pricing.listingFee.categoryFees.find(
    (row) => row.category === payload.category && row.status === "active",
  );
  const listingFee = pricing.listingFee.freeListings
    ? 0
    : listingCategoryFee?.feeAmount ?? pricing.listingFee.baseFee;

  const fvfCategory = pricing.finalValueFee.categoryFees.find(
    (row) => row.category === payload.category && row.status === "active",
  );
  const fvfRate = fvfCategory?.rate ?? pricing.finalValueFee.rate;

  const fvfBase =
    pricing.finalValueFee.appliesTo === "sale_price"
      ? payload.itemPrice
      : pricing.finalValueFee.appliesTo === "sale_plus_shipping"
        ? payload.itemPrice + payload.shipping
        : payload.itemPrice + payload.shipping;

  let finalValueFee = (fvfBase * fvfRate) / 100;
  finalValueFee = Math.max(pricing.finalValueFee.minFee, finalValueFee);
  if (typeof pricing.finalValueFee.maxFee === "number") {
    finalValueFee = Math.min(finalValueFee, pricing.finalValueFee.maxFee);
  }

  const shippingFee =
    pricing.shipping.enableFreeThreshold && payload.itemPrice > pricing.shipping.freeThreshold
      ? 0
      : payload.shipping || pricing.shipping.flatRate;

  const buyerProtectionFee = (payload.itemPrice * pricing.buyerProtection.percentage) / 100;

  const addOnFees = pricing.addOnFees
    .filter((item) => item.status === "active" && addOnIds.has(item.id))
    .reduce((sum, item) => {
      if (item.feeType === "percentage") return sum + (payload.itemPrice * item.feeAmount) / 100;
      return sum + item.feeAmount;
    }, 0);

  const total = listingFee + finalValueFee + shippingFee + buyerProtectionFee + addOnFees;

  return {
    itemPrice: payload.itemPrice,
    listingFee,
    finalValueFee,
    shippingFee,
    buyerProtectionFee,
    addOnFees,
    total,
  };
}

export function calculateDiscountAmount(discount: DiscountCode, amount: number) {
  let result = 0;
  if (discount.type === "percentage") {
    result = (amount * discount.value) / 100;
    if (discount.maxDiscount) result = Math.min(result, discount.maxDiscount);
  } else {
    result = discount.value;
  }

  if (discount.minimumPurchase && amount < discount.minimumPurchase) {
    return 0;
  }

  return Math.max(0, result);
}

export function validateDiscountCode(code: DiscountCode) {
  const errors: string[] = [];
  if (!code.code.trim()) errors.push("Discount code is required");
  if (code.value <= 0) errors.push("Discount value must be greater than 0");
  if (code.type === "percentage" && code.value > 100) errors.push("Percentage discount cannot exceed 100");
  if (!code.validFrom) errors.push("Valid from date is required");
  if (code.validTo && new Date(code.validTo).getTime() < new Date(code.validFrom).getTime()) {
    errors.push("Valid to date cannot be before valid from date");
  }
  return errors;
}

export function generateDiscountCode(prefix = "DEAL") {
  const random = Math.random().toString(36).slice(2, 6).toUpperCase();
  const suffix = `${Date.now()}`.slice(-4);
  return `${prefix}-${random}${suffix}`;
}
