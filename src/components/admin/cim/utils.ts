import type {
  Category,
  CategoryFormValues,
  CategoryStatus,
  Item,
  ItemCondition,
  ItemFormValues,
  ItemStatus,
  ItemType,
  PromotionTier,
} from "./types";

export function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-LK", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

export function formatDateTime(value: string) {
  return new Intl.DateTimeFormat("en-LK", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

export function formatCurrencyLkr(value: number) {
  return new Intl.NumberFormat("en-LK", {
    style: "currency",
    currency: "LKR",
    maximumFractionDigits: 0,
  }).format(value);
}

export const categoryStatusStyles: Record<CategoryStatus, string> = {
  active: "bg-emerald-500/15 border-emerald-400/30 text-emerald-200",
  inactive: "bg-slate-500/15 border-slate-400/30 text-slate-200",
};

export const itemStatusStyles: Record<ItemStatus, string> = {
  active: "bg-emerald-500/15 border-emerald-400/30 text-emerald-200",
  inactive: "bg-slate-500/15 border-slate-400/30 text-slate-200",
  archived: "bg-rose-500/15 border-rose-400/30 text-rose-200",
};

export const conditionStyles: Record<ItemCondition, string> = {
  new: "bg-cyan-500/15 border-cyan-400/30 text-cyan-200",
  like_new: "bg-sky-500/15 border-sky-400/30 text-sky-200",
  used: "bg-amber-500/15 border-amber-400/30 text-amber-200",
  refurbished: "bg-violet-500/15 border-violet-400/30 text-violet-200",
};

export const itemTypeIconLabel: Record<ItemType, string> = {
  physical: "Physical",
  digital: "Digital",
  service: "Service",
};

export const tierStyles: Record<PromotionTier, string> = {
  bronze: "bg-amber-700/20 border-amber-600/30 text-amber-300",
  silver: "bg-slate-400/20 border-slate-300/30 text-slate-200",
  gold: "bg-yellow-500/20 border-yellow-400/30 text-yellow-200",
};

export function buildCategoryTree(categories: Category[]) {
  const map = new Map<string, Category[]>();
  for (const c of categories) {
    const key = c.parentId || "root";
    const group = map.get(key) || [];
    group.push(c);
    map.set(key, group);
  }

  const walk = (parentId: string | null, depth: number): Array<{ category: Category; depth: number }> => {
    const children = (map.get(parentId || "root") || []).sort((a, b) => a.displayOrder - b.displayOrder);
    return children.flatMap((child) => [{ category: child, depth }, ...walk(child.id, depth + 1)]);
  };

  return walk(null, 0);
}

export function categoryToFormValues(category: Category): CategoryFormValues {
  return {
    name: category.name,
    slug: category.slug,
    description: category.description || "",
    parentId: category.parentId || "",
    status: category.status,
    displayOrder: category.displayOrder,
    commissionRate: category.commissionRate ?? "",
    allowBuyItNow: category.allowBuyItNow,
    minDurationDays: category.minDurationDays,
    maxDurationDays: category.maxDurationDays,
    rules: category.rules || "",
    prohibitedItems: category.prohibitedItems || "",
    allowedConditions: category.allowedConditions,
    metaTitle: category.metaTitle || "",
    metaDescription: category.metaDescription || "",
    metaKeywords: category.metaKeywords || "",
    imageUrl: category.image?.url || "",
    iconUrl: category.icon?.url || "",
  };
}

export function defaultCategoryForm(): CategoryFormValues {
  return {
    name: "",
    slug: "",
    description: "",
    parentId: "",
    status: "active",
    displayOrder: 1,
    commissionRate: "",
    allowBuyItNow: true,
    minDurationDays: 1,
    maxDurationDays: 10,
    rules: "",
    prohibitedItems: "",
    allowedConditions: ["new", "like_new", "used", "refurbished"],
    metaTitle: "",
    metaDescription: "",
    metaKeywords: "",
    imageUrl: "",
    iconUrl: "",
  };
}

export function itemToFormValues(item: Item): ItemFormValues {
  return {
    title: item.title,
    description: item.description,
    categoryId: item.categoryId,
    condition: item.condition,
    itemType: item.itemType,
    sku: item.sku || "",
    sellerId: item.sellerId,
    primaryImage: item.images.find((img) => img.isPrimary)?.url || item.images[0]?.url || "",
    additionalImages: item.images.filter((img) => !img.isPrimary).map((img) => img.url),
    brand: item.brand || "",
    model: item.model || "",
    color: item.color || "",
    size: item.size || "",
    weight: item.weight ?? "",
    weightUnit: item.weightUnit || "kg",
    dimLength: item.dimensions?.length ?? "",
    dimWidth: item.dimensions?.width ?? "",
    dimHeight: item.dimensions?.height ?? "",
    dimUnit: item.dimensions?.unit || "cm",
    quantityAvailable: item.inventory.quantityAvailable,
    initialQuantity: item.inventory.initialQuantity,
    shippingWeight: item.shippingWeight ?? "",
    packageWeight: item.packageWeight ?? "",
    shippingCost: item.shippingCost ?? "",
    freeShipping: item.freeShipping,
    shipsTo: item.shipsTo.join(", "),
    tags: item.tags.map((t) => t.name).join(", "),
    status: item.status,
    featured: item.isFeatured,
    archive: item.archived,
    metaTitle: item.metaTitle || "",
    metaDescription: item.metaDescription || "",
    metaKeywords: item.metaKeywords || "",
    specs: item.specifications.map((s) => ({ key: s.key, value: s.value })),
  };
}

export function defaultItemForm(): ItemFormValues {
  return {
    title: "",
    description: "",
    categoryId: "",
    condition: "new",
    itemType: "physical",
    sku: "",
    sellerId: "",
    primaryImage: "",
    additionalImages: [],
    brand: "",
    model: "",
    color: "",
    size: "",
    weight: "",
    weightUnit: "kg",
    dimLength: "",
    dimWidth: "",
    dimHeight: "",
    dimUnit: "cm",
    quantityAvailable: 1,
    initialQuantity: 1,
    shippingWeight: "",
    packageWeight: "",
    shippingCost: "",
    freeShipping: true,
    shipsTo: "Sri Lanka",
    tags: "",
    status: "active",
    featured: false,
    archive: false,
    metaTitle: "",
    metaDescription: "",
    metaKeywords: "",
    specs: [{ key: "Brand", value: "" }, { key: "Model", value: "" }],
  };
}

export function validateCategoryForm(values: CategoryFormValues) {
  const errors: Partial<Record<keyof CategoryFormValues, string>> = {};
  if (!values.name.trim()) errors.name = "Category name is required";
  if (values.name.trim().length > 100) errors.name = "Max 100 characters";
  if (!values.slug.trim()) errors.slug = "Slug is required";
  if (values.description.length > 500) errors.description = "Max 500 characters";
  if (values.minDurationDays < 1) errors.minDurationDays = "Min duration must be >= 1";
  if (values.maxDurationDays < values.minDurationDays) errors.maxDurationDays = "Max duration must be >= min duration";
  if (values.commissionRate !== "" && (values.commissionRate < 0 || values.commissionRate > 100)) errors.commissionRate = "Commission must be 0-100";
  return errors;
}

export function validateItemForm(values: ItemFormValues) {
  const errors: Partial<Record<keyof ItemFormValues, string>> = {};
  if (!values.title.trim()) errors.title = "Title is required";
  if (values.title.trim().length > 200) errors.title = "Max 200 characters";
  if (!values.description.trim()) errors.description = "Description is required";
  if (!values.categoryId) errors.categoryId = "Category is required";
  if (!values.primaryImage) errors.primaryImage = "Primary image is required";
  if (values.additionalImages.length > 10) errors.additionalImages = "Max 10 additional images";
  if (values.quantityAvailable < 0) errors.quantityAvailable = "Quantity cannot be negative";
  if (values.sku && values.sku.length > 60) errors.sku = "SKU too long";
  return errors;
}
