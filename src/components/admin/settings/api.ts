import {
  mockCommissionSettings,
  mockDiscountCodes,
  mockFeeConfigurations,
  mockFeeExemptions,
  mockPaymentSettings,
  mockPricingSettings,
  mockPromotionPackages,
  mockRefundPolicy,
} from "./mockData";
import type {
  CommissionSettings,
  DiscountCode,
  DiscountListQuery,
  DiscountListResponse,
  FeeConfiguration,
  FeeExemption,
  PaymentMethod,
  PaymentSettings,
  PricingSettings,
  PromotionPackage,
  RefundPolicy,
  SettingVersion,
} from "./types";

let commissionDb: CommissionSettings = structuredClone(mockCommissionSettings);
let pricingDb: PricingSettings = structuredClone(mockPricingSettings);
let feesDb: FeeConfiguration[] = structuredClone(mockFeeConfigurations);
let feeExemptionsDb: FeeExemption[] = structuredClone(mockFeeExemptions);
let paymentDb: PaymentSettings = structuredClone(mockPaymentSettings);
let discountDb: DiscountCode[] = structuredClone(mockDiscountCodes);
let promotionDb: PromotionPackage[] = structuredClone(mockPromotionPackages);
let refundDb: RefundPolicy = structuredClone(mockRefundPolicy);

const delay = (ms = 220) => new Promise((resolve) => setTimeout(resolve, ms));

function versionBump(version: string) {
  const match = /v(\d+)\.(\d+)/i.exec(version);
  if (!match) return "v1.0";
  const major = Number(match[1]);
  const minor = Number(match[2]) + 1;
  return `v${major}.${minor}`;
}

function appendVersion(history: SettingVersion[], changedBy: string, previousValues: string): SettingVersion[] {
  const nextVersion = history.length ? versionBump(history[0].version) : "v1.0";
  return [{ version: nextVersion, effectiveDate: new Date().toISOString(), changedBy, previousValues }, ...history];
}

export async function fetchCommissionSettings() {
  await delay();
  return structuredClone(commissionDb);
}

export async function updateCommissionSettings(next: CommissionSettings, changedBy = "Admin") {
  await delay();
  const previousRate = commissionDb.globalRate;
  commissionDb = {
    ...next,
    currentVersion: versionBump(commissionDb.currentVersion),
    lastModifiedAt: new Date().toISOString(),
    lastModifiedBy: changedBy,
    versionHistory: appendVersion(commissionDb.versionHistory, changedBy, `Global ${previousRate}% -> ${next.globalRate}%`),
    auditLogs: [
      {
        id: `audit-${Date.now()}`,
        changeDate: new Date().toISOString(),
        changedBy,
        previousRate,
        newRate: next.globalRate,
        reason: "Manual update",
      },
      ...commissionDb.auditLogs,
    ],
  };
  return structuredClone(commissionDb);
}

export async function scheduleCommissionChange(date: string, changedBy = "Admin") {
  await delay();
  commissionDb.scheduledDate = date;
  commissionDb.versionHistory = appendVersion(
    commissionDb.versionHistory,
    changedBy,
    `Scheduled commission change for ${new Date(date).toDateString()}`,
  );
  return structuredClone(commissionDb);
}

export async function fetchPricingSettings() {
  await delay();
  return structuredClone(pricingDb);
}

export async function updatePricingSettings(next: PricingSettings, changedBy = "Admin") {
  await delay();
  pricingDb = {
    ...next,
    versionHistory: appendVersion(pricingDb.versionHistory, changedBy, "Pricing settings updated"),
  };
  return structuredClone(pricingDb);
}

export async function fetchFeeConfigurations() {
  await delay();
  return structuredClone(feesDb);
}

export async function updateBulkFees(percentageDelta: number, effectiveDate: string) {
  await delay();
  void effectiveDate;
  const multiplier = 1 + percentageDelta / 100;
  feesDb = feesDb.map((item) => ({
    ...item,
    amount: Number((item.amount * multiplier).toFixed(2)),
    percentage: typeof item.percentage === "number" ? Number((item.percentage * multiplier).toFixed(2)) : undefined,
  }));
  return structuredClone(feesDb);
}

export async function fetchFeeExemptions() {
  await delay();
  return structuredClone(feeExemptionsDb);
}

export async function upsertFeeExemption(entry: FeeExemption) {
  await delay();
  const index = feeExemptionsDb.findIndex((row) => row.id === entry.id);
  if (index >= 0) {
    feeExemptionsDb[index] = entry;
  } else {
    feeExemptionsDb = [{ ...entry, id: `ex-${Date.now()}` }, ...feeExemptionsDb];
  }
  return structuredClone(feeExemptionsDb);
}

export async function deleteFeeExemption(id: string) {
  await delay();
  feeExemptionsDb = feeExemptionsDb.filter((row) => row.id !== id);
}

export async function fetchPaymentSettings() {
  await delay();
  return structuredClone(paymentDb);
}

export async function updatePaymentMethod(method: PaymentMethod) {
  await delay();
  paymentDb.methods = paymentDb.methods.map((row) => (row.id === method.id ? method : row));
  return structuredClone(paymentDb.methods);
}

export async function updatePaymentSettings(next: PaymentSettings) {
  await delay();
  paymentDb = structuredClone(next);
  return structuredClone(paymentDb);
}

export async function testWebhook() {
  await delay(500);
  paymentDb.webhookLogs = [
    {
      id: `wh-${Date.now()}`,
      event: "webhook.test",
      status: Math.random() > 0.2 ? "success" : "failed",
      createdAt: new Date().toISOString(),
    },
    ...paymentDb.webhookLogs,
  ];
  return structuredClone(paymentDb.webhookLogs[0]);
}

export async function retryFailedWebhooks() {
  await delay(450);
  paymentDb.webhookLogs = paymentDb.webhookLogs.map((row) => (row.status === "failed" ? { ...row, status: "success" } : row));
  return structuredClone(paymentDb.webhookLogs);
}

export async function fetchDiscounts(query: DiscountListQuery): Promise<DiscountListResponse> {
  await delay(260);
  const now = Date.now();
  let rows = [...discountDb];

  const search = query.search.trim().toLowerCase();
  if (search) {
    rows = rows.filter((row) => `${row.code} ${row.description}`.toLowerCase().includes(search));
  }

  if (query.status !== "all") {
    rows = rows.filter((row) => {
      const expired = row.validTo ? new Date(row.validTo).getTime() < now : false;
      if (query.status === "expired") return expired;
      return row.status === query.status;
    });
  }

  if (query.type !== "all") rows = rows.filter((row) => row.type === query.type);
  if (query.from) rows = rows.filter((row) => new Date(row.validFrom).getTime() >= new Date(query.from as string).getTime());
  if (query.to) rows = rows.filter((row) => new Date(row.validFrom).getTime() <= new Date(query.to as string).getTime());

  rows.sort((a, b) => {
    let left: string | number = a.code;
    let right: string | number = b.code;

    if (query.sortBy === "usage") {
      left = a.usedCount;
      right = b.usedCount;
    }
    if (query.sortBy === "created") {
      left = new Date(a.createdAt).getTime();
      right = new Date(b.createdAt).getTime();
    }

    if (left === right) return 0;
    const result = left > right ? 1 : -1;
    return query.sortDirection === "asc" ? result : -result;
  });

  const total = rows.length;
  const totalPages = Math.max(1, Math.ceil(total / query.limit));
  const page = Math.min(Math.max(query.page, 1), totalPages);
  const start = (page - 1) * query.limit;

  return {
    rows: rows.slice(start, start + query.limit),
    total,
    page,
    limit: query.limit,
    totalPages,
  };
}

export async function fetchDiscountById(id: string) {
  await delay();
  return structuredClone(discountDb.find((row) => row.id === id) ?? null);
}

export async function createDiscount(payload: DiscountCode) {
  await delay();
  if (discountDb.some((row) => row.code.toLowerCase() === payload.code.toLowerCase())) {
    throw new Error("Discount code already exists");
  }
  const created: DiscountCode = {
    ...payload,
    id: `disc-${Date.now()}`,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  discountDb = [created, ...discountDb];
  return structuredClone(created);
}

export async function updateDiscount(id: string, payload: DiscountCode) {
  await delay();
  const index = discountDb.findIndex((row) => row.id === id);
  if (index < 0) throw new Error("Discount not found");
  discountDb[index] = { ...payload, id, updatedAt: new Date().toISOString() };
  return structuredClone(discountDb[index]);
}

export async function deleteDiscount(id: string) {
  await delay();
  discountDb = discountDb.filter((row) => row.id !== id);
}

export async function cloneDiscount(id: string) {
  await delay();
  const current = discountDb.find((row) => row.id === id);
  if (!current) throw new Error("Discount not found");
  const copy: DiscountCode = {
    ...current,
    id: `disc-${Date.now()}`,
    code: `${current.code}-COPY`,
    usedCount: 0,
    usageHistory: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  discountDb = [copy, ...discountDb];
  return structuredClone(copy);
}

export async function bulkUpdateDiscountStatus(ids: string[], status: "active" | "inactive") {
  await delay();
  const idSet = new Set(ids);
  discountDb = discountDb.map((row) => (idSet.has(row.id) ? { ...row, status } : row));
}

export async function bulkDeleteDiscounts(ids: string[]) {
  await delay();
  const idSet = new Set(ids);
  discountDb = discountDb.filter((row) => !idSet.has(row.id));
}

export async function fetchPromotions() {
  await delay();
  return structuredClone(promotionDb).sort((a, b) => a.sortOrder - b.sortOrder);
}

export async function upsertPromotion(pkg: PromotionPackage) {
  await delay();
  const index = promotionDb.findIndex((row) => row.id === pkg.id);
  if (index >= 0) {
    promotionDb[index] = pkg;
  } else {
    promotionDb = [{ ...pkg, id: `promo-${Date.now()}` }, ...promotionDb];
  }
  return structuredClone(promotionDb);
}

export async function deletePromotion(id: string) {
  await delay();
  promotionDb = promotionDb.filter((row) => row.id !== id);
}

export async function fetchRefundPolicy() {
  await delay();
  return structuredClone(refundDb);
}

export async function updateRefundPolicy(next: RefundPolicy) {
  await delay();
  refundDb = structuredClone(next);
  return structuredClone(refundDb);
}
