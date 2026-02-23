import { mockCategories, mockFeaturedItems, mockItems } from "./mockData";
import { defaultCategoryForm, defaultItemForm, slugify } from "./utils";
import type {
  Category,
  CategoryFormValues,
  CategoryListResponse,
  CategoryQueryParams,
  FeaturedItem,
  FeaturedListResponse,
  FeaturedQueryParams,
  Item,
  ItemFormValues,
  ItemListResponse,
  ItemQueryParams,
  ItemStatus,
  PromotionTier,
} from "./types";

let categoriesDb: Category[] = [...mockCategories];
let itemsDb: Item[] = [...mockItems];
let featuredDb: FeaturedItem[] = [...mockFeaturedItems];

function delay(ms = 260) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function cmp(a: string | number, b: string | number, dir: "asc" | "desc") {
  if (a === b) return 0;
  const out = a > b ? 1 : -1;
  return dir === "asc" ? out : -out;
}

export async function fetchCategories(params: CategoryQueryParams): Promise<CategoryListResponse> {
  await delay();
  const q = params.search.trim().toLowerCase();
  let rows = [...categoriesDb];

  if (q) {
    rows = rows.filter((c) => `${c.name} ${c.description || ""}`.toLowerCase().includes(q));
  }
  if (params.status !== "all") rows = rows.filter((c) => c.status === params.status);
  if (params.hasParent === "yes") rows = rows.filter((c) => Boolean(c.parentId));
  if (params.hasParent === "no") rows = rows.filter((c) => !c.parentId);

  rows.sort((a, b) => {
    if (params.sortBy === "name") return cmp(a.name.toLowerCase(), b.name.toLowerCase(), params.sortDirection);
    if (params.sortBy === "totalItems") return cmp(a.totalItems, b.totalItems, params.sortDirection);
    return cmp(new Date(a.createdAt).getTime(), new Date(b.createdAt).getTime(), params.sortDirection);
  });

  const total = rows.length;
  const totalPages = Math.max(1, Math.ceil(total / params.limit));
  const page = Math.min(Math.max(params.page, 1), totalPages);
  const categories = rows.slice((page - 1) * params.limit, page * params.limit);

  const summary = categoriesDb.reduce(
    (acc, c) => {
      acc.total += 1;
      if (c.status === "active") acc.active += 1;
      if (c.status === "inactive") acc.inactive += 1;
      if (c.parentId) acc.withParent += 1;
      if (!c.parentId) acc.rootCategories += 1;
      return acc;
    },
    { total: 0, active: 0, inactive: 0, withParent: 0, rootCategories: 0 },
  );

  return { categories, total, page, limit: params.limit, totalPages, summary };
}

export async function fetchCategoryById(id: string) {
  await delay(180);
  return categoriesDb.find((c) => c.id === id) ?? null;
}

export async function createCategory(values: CategoryFormValues) {
  await delay();
  const slug = values.slug.trim() || slugify(values.name);
  if (categoriesDb.some((c) => c.slug === slug)) throw new Error("Slug already exists");

  const category: Category = {
    id: `CAT-${1000 + categoriesDb.length + 1}`,
    name: values.name.trim(),
    slug,
    description: values.description.trim(),
    parentId: values.parentId || null,
    status: values.status,
    displayOrder: values.displayOrder,
    commissionRate: values.commissionRate === "" ? undefined : Number(values.commissionRate),
    allowBuyItNow: values.allowBuyItNow,
    minDurationDays: values.minDurationDays,
    maxDurationDays: values.maxDurationDays,
    rules: values.rules,
    prohibitedItems: values.prohibitedItems,
    allowedConditions: values.allowedConditions,
    metaTitle: values.metaTitle,
    metaDescription: values.metaDescription,
    metaKeywords: values.metaKeywords,
    image: values.imageUrl ? { url: values.imageUrl } : undefined,
    icon: values.iconUrl ? { url: values.iconUrl } : undefined,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    totalItems: 0,
    totalActiveAuctions: 0,
    totalCompletedAuctions: 0,
    featuredItemsCount: 0,
    mostPopularItems: [],
    activityLog: [
      {
        id: `CA-${Date.now()}`,
        action: "Category created",
        timestamp: new Date().toISOString(),
        actor: "admin@syntaurix.com",
        details: "Created via admin panel",
      },
    ],
  };

  categoriesDb = [category, ...categoriesDb];
  return category;
}

export async function updateCategory(id: string, values: CategoryFormValues) {
  await delay();
  const index = categoriesDb.findIndex((c) => c.id === id);
  if (index < 0) throw new Error("Category not found");
  const slug = values.slug.trim() || slugify(values.name);
  if (categoriesDb.some((c) => c.id !== id && c.slug === slug)) throw new Error("Slug already exists");

  const prev = categoriesDb[index];
  const updated: Category = {
    ...prev,
    name: values.name.trim(),
    slug,
    description: values.description.trim(),
    parentId: values.parentId || null,
    status: values.status,
    displayOrder: values.displayOrder,
    commissionRate: values.commissionRate === "" ? undefined : Number(values.commissionRate),
    allowBuyItNow: values.allowBuyItNow,
    minDurationDays: values.minDurationDays,
    maxDurationDays: values.maxDurationDays,
    rules: values.rules,
    prohibitedItems: values.prohibitedItems,
    allowedConditions: values.allowedConditions,
    metaTitle: values.metaTitle,
    metaDescription: values.metaDescription,
    metaKeywords: values.metaKeywords,
    image: values.imageUrl ? { url: values.imageUrl } : undefined,
    icon: values.iconUrl ? { url: values.iconUrl } : undefined,
    updatedAt: new Date().toISOString(),
    activityLog: [
      {
        id: `CA-U-${Date.now()}`,
        action: "Category updated",
        timestamp: new Date().toISOString(),
        actor: "admin@syntaurix.com",
        details: "Settings updated",
      },
      ...prev.activityLog,
    ],
  };

  categoriesDb[index] = updated;
  return updated;
}

export async function duplicateCategory(id: string) {
  await delay();
  const source = categoriesDb.find((c) => c.id === id);
  if (!source) throw new Error("Category not found");
  const copyName = `${source.name} Copy`;
  const copySlug = `${source.slug}-copy-${Date.now().toString().slice(-4)}`;
  const next = await createCategory({
    ...defaultCategoryForm(),
    ...{
      name: copyName,
      slug: copySlug,
      description: source.description || "",
      parentId: source.parentId || "",
      status: source.status,
      displayOrder: source.displayOrder + 1,
      commissionRate: source.commissionRate ?? "",
      allowBuyItNow: source.allowBuyItNow,
      minDurationDays: source.minDurationDays,
      maxDurationDays: source.maxDurationDays,
      rules: source.rules || "",
      prohibitedItems: source.prohibitedItems || "",
      allowedConditions: source.allowedConditions,
      metaTitle: source.metaTitle || "",
      metaDescription: source.metaDescription || "",
      metaKeywords: source.metaKeywords || "",
      imageUrl: source.image?.url || "",
      iconUrl: source.icon?.url || "",
    },
  });
  return next;
}

export async function setCategoryStatus(ids: string[], status: Category["status"]) {
  await delay();
  const set = new Set(ids);
  categoriesDb = categoriesDb.map((c) => (set.has(c.id) ? { ...c, status, updatedAt: new Date().toISOString() } : c));
}

export async function deleteCategories(ids: string[]) {
  await delay();
  const set = new Set(ids);
  categoriesDb = categoriesDb.filter((c) => !set.has(c.id));
  // orphan move to root
  categoriesDb = categoriesDb.map((c) => (c.parentId && set.has(c.parentId) ? { ...c, parentId: null } : c));
}

export async function reorderCategories(parentId: string | null, orderedIds: string[]) {
  await delay(120);
  const orderMap = new Map(orderedIds.map((id, idx) => [id, idx + 1]));
  categoriesDb = categoriesDb.map((cat) => {
    if ((cat.parentId || null) !== parentId) return cat;
    const order = orderMap.get(cat.id);
    return order ? { ...cat, displayOrder: order } : cat;
  });
}

export async function fetchItems(params: ItemQueryParams): Promise<ItemListResponse> {
  await delay();
  const q = params.search.trim().toLowerCase();
  let rows = [...itemsDb];

  if (q) {
    rows = rows.filter((i) => `${i.id} ${i.title} ${i.sellerName} ${i.sku || ""} ${i.auctionTitle}`.toLowerCase().includes(q));
  }
  if (params.categoryId && params.categoryId !== "all") rows = rows.filter((i) => i.categoryId === params.categoryId);
  if (params.status !== "all") rows = rows.filter((i) => i.status === params.status);
  if (params.condition !== "all") rows = rows.filter((i) => i.condition === params.condition);
  if (params.itemType !== "all") rows = rows.filter((i) => i.itemType === params.itemType);
  if (params.seller) rows = rows.filter((i) => i.sellerName.toLowerCase().includes(params.seller.toLowerCase()));
  if (params.dateFrom) {
    const from = new Date(params.dateFrom).getTime();
    rows = rows.filter((i) => new Date(i.createdAt).getTime() >= from);
  }
  if (params.dateTo) {
    const to = new Date(params.dateTo).getTime();
    rows = rows.filter((i) => new Date(i.createdAt).getTime() <= to);
  }

  rows.sort((a, b) => {
    if (params.sortBy === "title") return cmp(a.title.toLowerCase(), b.title.toLowerCase(), params.sortDirection);
    if (params.sortBy === "category") return cmp(a.categoryName.toLowerCase(), b.categoryName.toLowerCase(), params.sortDirection);
    if (params.sortBy === "itemCount") return cmp(a.inventory.quantityAvailable, b.inventory.quantityAvailable, params.sortDirection);
    return cmp(new Date(a.createdAt).getTime(), new Date(b.createdAt).getTime(), params.sortDirection);
  });

  const total = rows.length;
  const totalPages = Math.max(1, Math.ceil(total / params.limit));
  const page = Math.min(Math.max(params.page, 1), totalPages);
  const items = rows.slice((page - 1) * params.limit, page * params.limit);

  const summary = itemsDb.reduce(
    (acc, i) => {
      acc.total += 1;
      if (i.status === "active") acc.active += 1;
      if (i.status === "inactive") acc.inactive += 1;
      if (i.status === "archived") acc.archived += 1;
      return acc;
    },
    { total: 0, active: 0, inactive: 0, archived: 0 },
  );

  return { items, total, page, limit: params.limit, totalPages, summary };
}

export async function fetchItemById(id: string) {
  await delay(180);
  return itemsDb.find((i) => i.id === id) ?? null;
}

function nextSku(base: string) {
  return `${base || "SKU"}-${Math.floor(Math.random() * 9000 + 1000)}`;
}

export async function createItem(values: ItemFormValues) {
  await delay();
  if (values.sku && itemsDb.some((i) => i.sku?.toLowerCase() === values.sku.toLowerCase())) {
    throw new Error("SKU already exists");
  }
  const category = categoriesDb.find((c) => c.id === values.categoryId);
  if (!category) throw new Error("Category not found");

  const id = `ITM-${5000 + itemsDb.length + 1}`;
  const sku = values.sku || nextSku("SKU");
  const tags = values.tags
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean)
    .map((name, idx) => ({ id: `T-${id}-${idx}`, name, color: "#06b6d4" }));

  const item: Item = {
    id,
    auctionId: `AUC-${Math.floor(Math.random() * 900 + 3000)}`,
    auctionTitle: `${values.title} Auction`,
    sellerId: values.sellerId || "SEL-500",
    sellerName: "Admin Seller",
    title: values.title,
    sku,
    description: values.description,
    categoryId: category.id,
    categoryName: category.name,
    condition: values.condition,
    itemType: values.itemType,
    status: values.archive ? "archived" : values.status,
    inventory: {
      initialQuantity: values.initialQuantity,
      quantitySold: 0,
      quantityAvailable: values.quantityAvailable,
    },
    images: [
      { id: `IMG-${id}-0`, url: values.primaryImage, order: 1, isPrimary: true },
      ...values.additionalImages.map((url, idx) => ({ id: `IMG-${id}-${idx + 1}`, url, order: idx + 2, isPrimary: false })),
    ],
    specifications: values.specs.filter((s) => s.key.trim() || s.value.trim()).map((s, idx) => ({ id: `SP-${id}-${idx}`, key: s.key, value: s.value })),
    brand: values.brand,
    model: values.model,
    color: values.color,
    size: values.size,
    weight: values.weight === "" ? undefined : Number(values.weight),
    weightUnit: values.weightUnit,
    dimensions:
      values.dimLength === "" || values.dimWidth === "" || values.dimHeight === ""
        ? undefined
        : { length: Number(values.dimLength), width: Number(values.dimWidth), height: Number(values.dimHeight), unit: values.dimUnit },
    shippingWeight: values.shippingWeight === "" ? undefined : Number(values.shippingWeight),
    packageWeight: values.packageWeight === "" ? undefined : Number(values.packageWeight),
    shippingCost: values.shippingCost === "" ? undefined : Number(values.shippingCost),
    freeShipping: values.freeShipping,
    shipsTo: values.shipsTo.split(",").map((s) => s.trim()).filter(Boolean),
    tags,
    isFeatured: values.featured,
    archived: values.archive,
    startingPrice: 100000,
    reservePrice: 125000,
    currentHighestBid: 100000,
    bidCount: 0,
    viewsCount: 0,
    favoriteCount: 0,
    soldCount: 0,
    metaTitle: values.metaTitle,
    metaDescription: values.metaDescription,
    metaKeywords: values.metaKeywords,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    activityLog: [
      {
        id: `IA-${Date.now()}`,
        action: "Item created",
        timestamp: new Date().toISOString(),
        actor: "admin@syntaurix.com",
        details: "Created from item form",
      },
    ],
  };

  itemsDb = [item, ...itemsDb];
  if (item.isFeatured) {
    featuredDb = [
      {
        id: `FEA-${Date.now()}`,
        itemId: item.id,
        title: item.title,
        image: item.images[0]?.url || "",
        categoryId: item.categoryId,
        categoryName: item.categoryName,
        featuredSince: new Date().toISOString(),
        promotionType: "featured",
        tier: "bronze",
        status: "active",
        expiryDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 14).toISOString(),
        priority: featuredDb.length + 1,
        promotionCost: 9000,
      },
      ...featuredDb,
    ];
  }
  return item;
}

export async function updateItem(id: string, values: ItemFormValues) {
  await delay();
  const index = itemsDb.findIndex((i) => i.id === id);
  if (index < 0) throw new Error("Item not found");
  if (values.sku && itemsDb.some((i) => i.id !== id && i.sku?.toLowerCase() === values.sku.toLowerCase())) {
    throw new Error("SKU already exists");
  }
  const existing = itemsDb[index];
  const category = categoriesDb.find((c) => c.id === values.categoryId);
  if (!category) throw new Error("Category not found");

  const updated: Item = {
    ...existing,
    title: values.title,
    description: values.description,
    categoryId: category.id,
    categoryName: category.name,
    condition: values.condition,
    itemType: values.itemType,
    sku: values.sku || existing.sku,
    sellerId: values.sellerId || existing.sellerId,
    brand: values.brand,
    model: values.model,
    color: values.color,
    size: values.size,
    weight: values.weight === "" ? undefined : Number(values.weight),
    weightUnit: values.weightUnit,
    dimensions:
      values.dimLength === "" || values.dimWidth === "" || values.dimHeight === ""
        ? undefined
        : { length: Number(values.dimLength), width: Number(values.dimWidth), height: Number(values.dimHeight), unit: values.dimUnit },
    inventory: {
      initialQuantity: values.initialQuantity,
      quantitySold: existing.inventory.quantitySold,
      quantityAvailable: values.quantityAvailable,
    },
    shippingWeight: values.shippingWeight === "" ? undefined : Number(values.shippingWeight),
    packageWeight: values.packageWeight === "" ? undefined : Number(values.packageWeight),
    shippingCost: values.shippingCost === "" ? undefined : Number(values.shippingCost),
    freeShipping: values.freeShipping,
    shipsTo: values.shipsTo.split(",").map((s) => s.trim()).filter(Boolean),
    tags: values.tags.split(",").map((name, idx) => ({ id: `T-${id}-${idx}`, name: name.trim(), color: "#06b6d4" })).filter((t) => t.name),
    status: values.archive ? "archived" : values.status,
    isFeatured: values.featured,
    archived: values.archive,
    images: [
      { id: `IMG-${id}-0`, url: values.primaryImage, order: 1, isPrimary: true },
      ...values.additionalImages.map((url, idx) => ({ id: `IMG-${id}-${idx + 1}`, url, order: idx + 2, isPrimary: false })),
    ],
    specifications: values.specs.filter((s) => s.key.trim() || s.value.trim()).map((s, idx) => ({ id: `SP-${id}-${idx}`, key: s.key, value: s.value })),
    metaTitle: values.metaTitle,
    metaDescription: values.metaDescription,
    metaKeywords: values.metaKeywords,
    updatedAt: new Date().toISOString(),
    activityLog: [
      {
        id: `IA-U-${Date.now()}`,
        action: "Item updated",
        timestamp: new Date().toISOString(),
        actor: "admin@syntaurix.com",
        details: "Edited item details",
      },
      ...existing.activityLog,
    ],
  };

  itemsDb[index] = updated;

  const featureIndex = featuredDb.findIndex((f) => f.itemId === id);
  if (updated.isFeatured && featureIndex < 0) {
    featuredDb = [
      {
        id: `FEA-${Date.now()}`,
        itemId: updated.id,
        title: updated.title,
        image: updated.images[0]?.url || "",
        categoryId: updated.categoryId,
        categoryName: updated.categoryName,
        featuredSince: new Date().toISOString(),
        promotionType: "featured",
        tier: "bronze",
        status: "active",
        expiryDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 14).toISOString(),
        priority: featuredDb.length + 1,
        promotionCost: 9000,
      },
      ...featuredDb,
    ];
  }
  if (!updated.isFeatured && featureIndex >= 0) {
    featuredDb = featuredDb.filter((f) => f.itemId !== id);
  }

  return updated;
}

export async function duplicateItem(id: string) {
  await delay();
  const source = itemsDb.find((i) => i.id === id);
  if (!source) throw new Error("Item not found");
  const copy = await createItem({
    ...defaultItemForm(),
    ...{
      title: `${source.title} Copy`,
      description: source.description,
      categoryId: source.categoryId,
      condition: source.condition,
      itemType: source.itemType,
      sku: nextSku(source.sku || "SKU"),
      sellerId: source.sellerId,
      primaryImage: source.images.find((img) => img.isPrimary)?.url || source.images[0]?.url || "",
      additionalImages: source.images.filter((img) => !img.isPrimary).map((img) => img.url),
      brand: source.brand || "",
      model: source.model || "",
      color: source.color || "",
      size: source.size || "",
      weight: source.weight ?? "",
      weightUnit: source.weightUnit || "kg",
      dimLength: source.dimensions?.length ?? "",
      dimWidth: source.dimensions?.width ?? "",
      dimHeight: source.dimensions?.height ?? "",
      dimUnit: source.dimensions?.unit || "cm",
      quantityAvailable: source.inventory.quantityAvailable,
      initialQuantity: source.inventory.initialQuantity,
      shippingWeight: source.shippingWeight ?? "",
      packageWeight: source.packageWeight ?? "",
      shippingCost: source.shippingCost ?? "",
      freeShipping: source.freeShipping,
      shipsTo: source.shipsTo.join(", "),
      tags: source.tags.map((t) => t.name).join(", "),
      status: "inactive" as ItemStatus,
      featured: false,
      archive: false,
      metaTitle: source.metaTitle || "",
      metaDescription: source.metaDescription || "",
      metaKeywords: source.metaKeywords || "",
      specs: source.specifications.map((s) => ({ key: s.key, value: s.value })),
    },
  });
  return copy;
}

export async function setItemStatus(ids: string[], status: ItemStatus) {
  await delay();
  const set = new Set(ids);
  itemsDb = itemsDb.map((item) => (set.has(item.id) ? { ...item, status, archived: status === "archived", updatedAt: new Date().toISOString() } : item));
}

export async function deleteItems(ids: string[]) {
  await delay();
  const set = new Set(ids);
  itemsDb = itemsDb.filter((i) => !set.has(i.id));
  featuredDb = featuredDb.filter((f) => !set.has(f.itemId));
}

export async function moveItemsToCategory(ids: string[], categoryId: string) {
  await delay();
  const category = categoriesDb.find((c) => c.id === categoryId);
  if (!category) throw new Error("Category not found");
  const set = new Set(ids);
  itemsDb = itemsDb.map((item) =>
    set.has(item.id)
      ? { ...item, categoryId: category.id, categoryName: category.name, updatedAt: new Date().toISOString() }
      : item,
  );
}

export async function fetchFeaturedItems(params: FeaturedQueryParams): Promise<FeaturedListResponse> {
  await delay();
  const q = params.search.trim().toLowerCase();
  let rows = [...featuredDb];

  if (q) rows = rows.filter((f) => `${f.title} ${f.itemId} ${f.categoryName}`.toLowerCase().includes(q));
  if (params.categoryId && params.categoryId !== "all") rows = rows.filter((f) => f.categoryId === params.categoryId);
  if (params.promotionType !== "all") rows = rows.filter((f) => f.promotionType === params.promotionType);
  if (params.status !== "all") rows = rows.filter((f) => f.status === params.status);
  if (params.tier !== "all") rows = rows.filter((f) => f.tier === params.tier);

  rows.sort((a, b) => {
    if (params.sortBy === "priority") return cmp(a.priority, b.priority, params.sortDirection);
    if (params.sortBy === "featuredSince") return cmp(new Date(a.featuredSince).getTime(), new Date(b.featuredSince).getTime(), params.sortDirection);
    return cmp(a.title.toLowerCase(), b.title.toLowerCase(), params.sortDirection);
  });

  const total = rows.length;
  const totalPages = Math.max(1, Math.ceil(total / params.limit));
  const page = Math.min(Math.max(1, params.page), totalPages);
  const featuredItems = rows.slice((page - 1) * params.limit, page * params.limit);

  const summary = featuredDb.reduce(
    (acc, item) => {
      acc.total += 1;
      if (item.tier === "bronze") acc.bronze += 1;
      if (item.tier === "silver") acc.silver += 1;
      if (item.tier === "gold") acc.gold += 1;
      return acc;
    },
    { total: 0, bronze: 0, silver: 0, gold: 0 },
  );

  return { featuredItems, total, page, limit: params.limit, totalPages, summary };
}

export async function promoteItem(itemId: string, tier: PromotionTier, promotionType: FeaturedItem["promotionType"], days: number) {
  await delay();
  const item = itemsDb.find((i) => i.id === itemId);
  if (!item) throw new Error("Item not found");
  const existing = featuredDb.find((f) => f.itemId === itemId);
  const cost = tier === "gold" ? 30000 : tier === "silver" ? 18000 : 9000;

  if (existing) {
    featuredDb = featuredDb.map((f) =>
      f.itemId === itemId
        ? {
            ...f,
            tier,
            promotionType,
            status: "active",
            featuredSince: new Date().toISOString(),
            expiryDate: new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString(),
            promotionCost: cost,
          }
        : f,
    );
  } else {
    featuredDb = [
      {
        id: `FEA-${Date.now()}`,
        itemId: item.id,
        title: item.title,
        image: item.images[0]?.url || "",
        categoryId: item.categoryId,
        categoryName: item.categoryName,
        featuredSince: new Date().toISOString(),
        promotionType,
        tier,
        status: "active",
        expiryDate: new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString(),
        priority: featuredDb.length + 1,
        promotionCost: cost,
      },
      ...featuredDb,
    ];
  }

  itemsDb = itemsDb.map((i) => (i.id === itemId ? { ...i, isFeatured: true } : i));
}

export async function demoteItem(itemId: string) {
  await delay();
  featuredDb = featuredDb.filter((f) => f.itemId !== itemId);
  itemsDb = itemsDb.map((i) => (i.id === itemId ? { ...i, isFeatured: false } : i));
}

export async function reorderFeatured(orderedIds: string[]) {
  await delay(120);
  const orderMap = new Map(orderedIds.map((id, idx) => [id, idx + 1]));
  featuredDb = featuredDb.map((f) => {
    const priority = orderMap.get(f.id);
    return priority ? { ...f, priority } : f;
  });
}

export async function bulkPromote(itemIds: string[], tier: PromotionTier) {
  for (const id of itemIds) {
    await promoteItem(id, tier, "featured", 14);
  }
}

export async function bulkDemote(itemIds: string[]) {
  await delay();
  const set = new Set(itemIds);
  featuredDb = featuredDb.filter((f) => !set.has(f.itemId));
  itemsDb = itemsDb.map((i) => (set.has(i.id) ? { ...i, isFeatured: false } : i));
}

export function getAllCategories() {
  return categoriesDb;
}

export function getAllItems() {
  return itemsDb;
}

export function getCategoryFormDefaults() {
  return defaultCategoryForm();
}

export function getItemFormDefaults() {
  return defaultItemForm();
}
