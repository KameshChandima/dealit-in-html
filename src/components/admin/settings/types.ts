export type CommissionAppliesTo = "buyers" | "sellers" | "both";
export type CommissionCalculationMethod = "fixed" | "tiered" | "custom";
export type Status = "active" | "inactive";
export type DiscountType = "percentage" | "fixed";

export interface TierRate {
  id: string;
  tierLevel: number;
  minAmount: number;
  maxAmount: number;
  rate: number;
}

export interface CategoryCommissionOverride {
  id: string;
  category: string;
  overrideRate: number;
  defaultRate: number;
  status: Status;
  useGlobalRate: boolean;
}

export interface SellerSpecificCommission {
  id: string;
  sellerName: string;
  rate: number;
  validFrom: string;
  validTo: string;
  status: Status;
}

export interface CommissionAuditLogEntry {
  id: string;
  changeDate: string;
  changedBy: string;
  previousRate: number;
  newRate: number;
  category?: string;
  reason: string;
}

export interface SettingVersion {
  version: string;
  effectiveDate: string;
  changedBy: string;
  previousValues: string;
}

export interface CommissionSettings {
  globalRate: number;
  description: string;
  appliesTo: CommissionAppliesTo;
  calculationMethod: CommissionCalculationMethod;
  tieredRates: TierRate[];
  categoryOverrides: CategoryCommissionOverride[];
  sellerSpecific: SellerSpecificCommission[];
  currentVersion: string;
  lastModifiedAt: string;
  lastModifiedBy: string;
  effectiveDate: string;
  scheduledDate?: string;
  versionHistory: SettingVersion[];
  auditLogs: CommissionAuditLogEntry[];
}

export interface ListingFeeConfiguration {
  freeListings: boolean;
  type: "fixed" | "per_category" | "tiered";
  baseFee: number;
  appliesTo: "duration" | "item_count" | "category";
  categoryFees: Array<{
    id: string;
    category: string;
    feeAmount: number;
    status: Status;
  }>;
}

export interface FinalValueFeeConfiguration {
  rate: number;
  appliesTo: "sale_price" | "sale_plus_shipping" | "total";
  minFee: number;
  maxFee?: number;
  categoryFees: Array<{
    id: string;
    category: string;
    rate: number;
    status: Status;
  }>;
}

export interface AddOnFee {
  id: string;
  featureName: string;
  feeType: "fixed" | "percentage";
  feeAmount: number;
  status: Status;
}

export interface ShippingRate {
  id: string;
  region: string;
  shippingCost: number;
  status: Status;
}

export interface PricingSettings {
  listingFee: ListingFeeConfiguration;
  finalValueFee: FinalValueFeeConfiguration;
  addOnFees: AddOnFee[];
  shipping: {
    flatRate: number;
    enableFreeThreshold: boolean;
    freeThreshold: number;
    regionalRates: ShippingRate[];
  };
  buyerProtection: {
    percentage: number;
    optionalForBuyers: boolean;
  };
  promotionFees: {
    homepageFeaturedPerDay: number;
    categoryFeaturedPerDay: number;
    premiumTierCost: number;
  };
  currency: {
    primary: string;
    alternatives: string[];
    exchangeMode: "auto" | "manual";
    lastUpdated: string;
  };
  priceDisplay: {
    showPricesIn: "single" | "all";
    precision: number;
  };
  effectiveDate: string;
  versionHistory: SettingVersion[];
}

export interface FeeConfiguration {
  id: string;
  type: string;
  amount: number;
  percentage?: number;
  categoryOverrides: number;
  status: Status;
}

export interface FeeExemption {
  id: string;
  actor: string;
  exemptionType: "category" | "duration";
  expiryDate: string;
  status: Status;
}

export interface PaymentMethod {
  id: string;
  name: string;
  enabled: boolean;
  processingFee: number;
  fixedFee?: number;
  minAmount: number;
  maxAmount: number;
  settlementDays: number;
  currencies: string[];
  regions: string[];
  requiredFields: string[];
}

export interface PaymentGateway {
  id: string;
  name: string;
  status: "connected" | "disconnected";
  mode: "test" | "live";
  accountInfo: string;
}

export interface WebhookLog {
  id: string;
  event: string;
  status: "success" | "failed";
  createdAt: string;
}

export interface PaymentSettings {
  methods: PaymentMethod[];
  gateways: PaymentGateway[];
  webhookUrl: string;
  webhookLogs: WebhookLog[];
  processing: {
    autoCapture: boolean;
    require3DS: boolean;
    requireAvs: boolean;
    requireCvv: boolean;
  };
  fraudProtection: {
    enabled: boolean;
    velocityCount: number;
    velocityWindowMinutes: number;
    allowedCountries: string[];
    maxWithoutReview: number;
  };
  settlement: {
    schedule: "daily" | "weekly" | "monthly";
    cutoffTime: string;
    minPayout: number;
    payoutMethods: string[];
    sellerAutomatic: boolean;
    sellerManualApproval: boolean;
    holdPeriodDays: number;
  };
  declines: {
    autoRetry: boolean;
    retryAttempts: number;
    retryIntervalHours: number;
    notifyUsers: boolean;
  };
  refunds: {
    allowRefunds: boolean;
    fullRefundDeadlineDays: number;
    allowPartial: boolean;
    processingDays: number;
    refundToOriginal: boolean;
  };
}

export interface DiscountUsage {
  id: string;
  user: string;
  amount: number;
  usedAt: string;
}

export interface DiscountCode {
  id: string;
  code: string;
  description: string;
  type: DiscountType;
  value: number;
  usageLimit: number | null;
  usedCount: number;
  validFrom: string;
  validTo?: string;
  status: Status;
  createdAt: string;
  updatedAt: string;
  maxDiscount?: number;
  minimumPurchase?: number;
  maxPerCustomer?: number;
  applyTo: "all" | "categories" | "sellers" | "users";
  selectedCategories: string[];
  selectedSellers: string[];
  selectedUsers: string[];
  excludeCategories: string[];
  stackable: boolean;
  appliesTo: "item_price" | "item_plus_shipping" | "total";
  requiresMembership: boolean;
  timezone: string;
  sendEmailOnCreate: boolean;
  announcement: string;
  usageHistory: DiscountUsage[];
}

export interface PromotionPackage {
  id: string;
  name: string;
  price: number;
  duration: string;
  features: string[];
  activeListingsUsing: number;
  status: Status;
  maxItems: number;
  multiUnitDiscount: number;
  sortOrder: number;
}

export interface CategoryRefundPolicy {
  id: string;
  category: string;
  allowRefunds: boolean;
  deadlineDays: number;
  returnShippingPaidBy: "seller" | "buyer" | "both";
}

export interface SellerRefundPolicy {
  id: string;
  seller: string;
  policyType: string;
  details: string;
  status: Status;
}

export interface RefundPolicy {
  allowRefunds: boolean;
  deadline: number;
  reasonTypes: string[];
  allowPartial: boolean;
  allowExchanges: boolean;
  processingTime: number;
  method: "original" | "store_credit" | "seller_choice";
  deductShipping: boolean;
  restockingFee?: number;
  returnShippingPaidBy: "seller" | "buyer" | "both";
  categoryPolicies: CategoryRefundPolicy[];
  sellerPolicies: SellerRefundPolicy[];
  policyText: string;
  sellerRefusalOutcome: string;
  adminInterventionThreshold: number;
  autoRefundTrigger: string;
}

export interface FeeBreakdown {
  itemPrice: number;
  listingFee: number;
  finalValueFee: number;
  shippingFee: number;
  buyerProtectionFee: number;
  addOnFees: number;
  total: number;
}

export interface DiscountListQuery {
  page: number;
  limit: number;
  search: string;
  status: "all" | Status | "expired";
  type: "all" | DiscountType;
  from?: string;
  to?: string;
  sortBy: "code" | "usage" | "created";
  sortDirection: "asc" | "desc";
}

export interface DiscountListResponse {
  rows: DiscountCode[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
