import {
  availableEmailVariables,
  mockAnnouncements,
  mockBanners,
  mockBlogPosts,
  mockEmailTemplates,
  mockFaqs,
  mockMediaFiles,
  mockPages,
} from "./mockData";
import type {
  Announcement,
  Banner,
  BlogPost,
  ContentActivity,
  ContentDashboardStats,
  ContentFilters,
  EmailTemplate,
  FAQ,
  ListResponse,
  MediaFile,
  Page,
  PaginationParams,
} from "./types";
import { paginate, sortBy } from "./utils";

let pagesDb: Page[] = structuredClone(mockPages);
let faqsDb: FAQ[] = structuredClone(mockFaqs);
let announcementsDb: Announcement[] = structuredClone(mockAnnouncements);
let bannersDb: Banner[] = structuredClone(mockBanners);
let blogDb: BlogPost[] = structuredClone(mockBlogPosts);
let emailsDb: EmailTemplate[] = structuredClone(mockEmailTemplates);
let mediaDb: MediaFile[] = structuredClone(mockMediaFiles);

const delay = (ms = 220) => new Promise((resolve) => setTimeout(resolve, ms));

function textIncludes(value: string, search?: string) {
  if (!search) return true;
  return value.toLowerCase().includes(search.toLowerCase());
}

function applyDateRange<T extends { updatedAt?: string; uploadDate?: string; createdAt?: string }>(rows: T[], filters: ContentFilters) {
  return rows.filter((row) => {
    const source = row.updatedAt ?? row.uploadDate ?? row.createdAt;
    if (!source) return true;
    const ts = new Date(source).getTime();
    if (filters.dateFrom && ts < new Date(filters.dateFrom).getTime()) return false;
    if (filters.dateTo && ts > new Date(filters.dateTo).getTime()) return false;
    return true;
  });
}

function finalizeList<T>(rows: T[], pagination: PaginationParams): ListResponse<T> {
  const sorted = sortBy(rows, pagination.sortBy, pagination.sortDirection);
  return paginate(sorted, pagination.page, pagination.limit);
}

function toActivity(): ContentActivity[] {
  const activity: ContentActivity[] = [
    ...pagesDb.map((p) => ({ id: `act-page-${p.id}`, contentType: "Page", title: p.title, author: p.updatedBy, lastModified: p.updatedAt, status: p.status })),
    ...faqsDb.map((f) => ({ id: `act-faq-${f.id}`, contentType: "FAQ", title: f.question, author: f.updatedBy, lastModified: f.updatedAt, status: f.status })),
    ...announcementsDb.map((a) => ({ id: `act-ann-${a.id}`, contentType: "Announcement", title: a.title, author: a.createdBy, lastModified: a.updatedAt, status: a.status })),
    ...bannersDb.map((b) => ({ id: `act-ban-${b.id}`, contentType: "Banner", title: b.title, author: "Marketing", lastModified: b.updatedAt, status: b.status })),
  ];
  return activity.sort((a, b) => new Date(b.lastModified).getTime() - new Date(a.lastModified).getTime()).slice(0, 15);
}

export async function fetchContentDashboard(): Promise<ContentDashboardStats> {
  await delay();
  return {
    totalPages: pagesDb.length,
    totalFaqs: faqsDb.length,
    activeAnnouncements: announcementsDb.filter((row) => row.status === "Active").length,
    activeBanners: bannersDb.filter((row) => row.status === "Active").length,
    publishedPages: pagesDb.filter((row) => row.status === "Published").length,
    draftPages: pagesDb.filter((row) => row.status === "Draft").length,
    scheduledPages: pagesDb.filter((row) => row.status === "Scheduled").length,
    recentActivity: toActivity(),
  };
}

export async function fetchPages(filters: ContentFilters, pagination: PaginationParams): Promise<ListResponse<Page>> {
  await delay();
  let rows = [...pagesDb];
  rows = rows.filter((row) => textIncludes(`${row.title} ${row.slug}`, filters.search));
  if (filters.status && filters.status !== "All") rows = rows.filter((row) => row.status === filters.status);
  if (filters.author && filters.author !== "All") rows = rows.filter((row) => row.author === filters.author);
  rows = applyDateRange(rows, filters);
  return finalizeList(rows, pagination);
}

export async function fetchPageById(id: string) {
  await delay();
  return structuredClone(pagesDb.find((row) => row.id === id) ?? null);
}

export async function createPage(payload: Page) {
  await delay();
  const created: Page = { ...payload, id: `page-${Date.now()}`, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
  pagesDb = [created, ...pagesDb];
  return structuredClone(created);
}

export async function updatePage(id: string, payload: Page) {
  await delay();
  const index = pagesDb.findIndex((row) => row.id === id);
  if (index < 0) throw new Error("Page not found");
  pagesDb[index] = { ...payload, id, updatedAt: new Date().toISOString() };
  return structuredClone(pagesDb[index]);
}

export async function deletePage(id: string) {
  await delay();
  pagesDb = pagesDb.filter((row) => row.id !== id);
}

export async function duplicatePage(id: string) {
  await delay();
  const current = pagesDb.find((row) => row.id === id);
  if (!current) throw new Error("Page not found");
  const copy: Page = {
    ...current,
    id: `page-${Date.now()}`,
    title: `${current.title} (Copy)`,
    slug: `${current.slug}-copy`,
    status: "Draft",
    updatedAt: new Date().toISOString(),
  };
  pagesDb = [copy, ...pagesDb];
  return structuredClone(copy);
}

export async function bulkUpdatePageStatus(ids: string[], status: Page["status"]) {
  await delay();
  const set = new Set(ids);
  pagesDb = pagesDb.map((row) => (set.has(row.id) ? { ...row, status, updatedAt: new Date().toISOString() } : row));
}

export async function bulkDeletePages(ids: string[]) {
  await delay();
  const set = new Set(ids);
  pagesDb = pagesDb.filter((row) => !set.has(row.id));
}

export async function fetchFaqs(filters: ContentFilters, pagination: PaginationParams): Promise<ListResponse<FAQ>> {
  await delay();
  let rows = [...faqsDb];
  rows = rows.filter((row) => textIncludes(row.question, filters.search));
  if (filters.status && filters.status !== "All") rows = rows.filter((row) => row.status === filters.status);
  if (filters.category && filters.category !== "All") rows = rows.filter((row) => row.category === filters.category);
  rows = applyDateRange(rows, filters);
  return finalizeList(rows, pagination);
}

export async function fetchFaqById(id: string) {
  await delay();
  return structuredClone(faqsDb.find((row) => row.id === id) ?? null);
}

export async function upsertFaq(payload: FAQ) {
  await delay();
  if (!payload.id) {
    const created = { ...payload, id: `faq-${Date.now()}`, updatedAt: new Date().toISOString() };
    faqsDb = [created, ...faqsDb];
    return structuredClone(created);
  }
  const index = faqsDb.findIndex((row) => row.id === payload.id);
  if (index < 0) throw new Error("FAQ not found");
  faqsDb[index] = { ...payload, updatedAt: new Date().toISOString() };
  return structuredClone(faqsDb[index]);
}

export async function deleteFaq(id: string) {
  await delay();
  faqsDb = faqsDb.filter((row) => row.id !== id);
}

export async function bulkUpdateFaqStatus(ids: string[], status: FAQ["status"]) {
  await delay();
  const set = new Set(ids);
  faqsDb = faqsDb.map((row) => (set.has(row.id) ? { ...row, status } : row));
}

export async function reorderFaqs(idsInOrder: string[]) {
  await delay();
  const map = new Map(idsInOrder.map((id, index) => [id, index + 1]));
  faqsDb = faqsDb
    .map((row) => ({ ...row, order: map.get(row.id) ?? row.order }))
    .sort((a, b) => a.order - b.order);
  return structuredClone(faqsDb);
}

export async function fetchAnnouncements(filters: ContentFilters, pagination: PaginationParams): Promise<ListResponse<Announcement>> {
  await delay();
  let rows = [...announcementsDb];
  rows = rows.filter((row) => textIncludes(row.title, filters.search));
  if (filters.status && filters.status !== "All") rows = rows.filter((row) => row.status === filters.status);
  if (filters.location && filters.location !== "All") rows = rows.filter((row) => row.displayLocation.includes(filters.location as string));
  rows = applyDateRange(rows.map((x) => ({ ...x, updatedAt: x.startDate })), filters) as Announcement[];
  return finalizeList(rows, pagination);
}

export async function fetchAnnouncementById(id: string) {
  await delay();
  return structuredClone(announcementsDb.find((row) => row.id === id) ?? null);
}

export async function upsertAnnouncement(payload: Announcement) {
  await delay();
  if (!payload.id) {
    const created = { ...payload, id: `ann-${Date.now()}`, updatedAt: new Date().toISOString() };
    announcementsDb = [created, ...announcementsDb];
    return structuredClone(created);
  }
  const index = announcementsDb.findIndex((row) => row.id === payload.id);
  if (index < 0) throw new Error("Announcement not found");
  announcementsDb[index] = { ...payload, updatedAt: new Date().toISOString() };
  return structuredClone(announcementsDb[index]);
}

export async function deleteAnnouncement(id: string) {
  await delay();
  announcementsDb = announcementsDb.filter((row) => row.id !== id);
}

export async function bulkSetAnnouncementStatus(ids: string[], status: Announcement["status"]) {
  await delay();
  const set = new Set(ids);
  announcementsDb = announcementsDb.map((row) => (set.has(row.id) ? { ...row, status } : row));
}

export async function fetchBanners(filters: ContentFilters, pagination: PaginationParams): Promise<ListResponse<Banner>> {
  await delay();
  let rows = [...bannersDb];
  rows = rows.filter((row) => textIncludes(row.title, filters.search));
  if (filters.status && filters.status !== "All") rows = rows.filter((row) => row.status === filters.status);
  if (filters.location && filters.location !== "All") rows = rows.filter((row) => row.displayLocation === filters.location);
  rows = applyDateRange(rows.map((x) => ({ ...x, updatedAt: x.startDate })), filters) as Banner[];
  return finalizeList(rows, pagination);
}

export async function fetchBannerById(id: string) {
  await delay();
  return structuredClone(bannersDb.find((row) => row.id === id) ?? null);
}

export async function upsertBanner(payload: Banner) {
  await delay();
  if (!payload.id) {
    const created = { ...payload, id: `ban-${Date.now()}`, updatedAt: new Date().toISOString() };
    bannersDb = [created, ...bannersDb];
    return structuredClone(created);
  }
  const index = bannersDb.findIndex((row) => row.id === payload.id);
  if (index < 0) throw new Error("Banner not found");
  bannersDb[index] = { ...payload, updatedAt: new Date().toISOString() };
  return structuredClone(bannersDb[index]);
}

export async function deleteBanner(id: string) {
  await delay();
  bannersDb = bannersDb.filter((row) => row.id !== id);
}

export async function bulkSetBannerStatus(ids: string[], status: Banner["status"]) {
  await delay();
  const set = new Set(ids);
  bannersDb = bannersDb.map((row) => (set.has(row.id) ? { ...row, status } : row));
}

export async function fetchBlog(filters: ContentFilters, pagination: PaginationParams): Promise<ListResponse<BlogPost>> {
  await delay();
  let rows = [...blogDb];
  rows = rows.filter((row) => textIncludes(`${row.title} ${row.slug}`, filters.search));
  if (filters.status && filters.status !== "All") rows = rows.filter((row) => row.status === filters.status);
  return finalizeList(rows, pagination);
}

export async function fetchBlogById(id: string) {
  await delay();
  return structuredClone(blogDb.find((row) => row.id === id) ?? null);
}

export async function upsertBlog(payload: BlogPost) {
  await delay();
  if (!payload.id) {
    const created = { ...payload, id: `blog-${Date.now()}`, updatedAt: new Date().toISOString() };
    blogDb = [created, ...blogDb];
    return structuredClone(created);
  }
  const index = blogDb.findIndex((row) => row.id === payload.id);
  if (index < 0) throw new Error("Blog post not found");
  blogDb[index] = { ...payload, updatedAt: new Date().toISOString() };
  return structuredClone(blogDb[index]);
}

export async function deleteBlog(id: string) {
  await delay();
  blogDb = blogDb.filter((row) => row.id !== id);
}

export async function fetchEmailTemplates(filters: ContentFilters, pagination: PaginationParams): Promise<ListResponse<EmailTemplate>> {
  await delay();
  let rows = [...emailsDb];
  rows = rows.filter((row) => textIncludes(`${row.name} ${row.subject}`, filters.search));
  if (filters.status && filters.status !== "All") rows = rows.filter((row) => row.status === filters.status);
  if (filters.category && filters.category !== "All") rows = rows.filter((row) => row.category === filters.category);
  return finalizeList(rows, pagination);
}

export async function fetchEmailTemplateById(id: string) {
  await delay();
  return structuredClone(emailsDb.find((row) => row.id === id) ?? null);
}

export async function updateEmailTemplate(id: string, payload: EmailTemplate) {
  await delay();
  const index = emailsDb.findIndex((row) => row.id === id);
  if (index < 0) throw new Error("Email template not found");
  emailsDb[index] = { ...payload, id, updatedAt: new Date().toISOString() };
  return structuredClone(emailsDb[index]);
}

export async function deleteEmailTemplate(id: string) {
  await delay();
  emailsDb = emailsDb.filter((row) => row.id !== id);
}

export async function duplicateEmailTemplate(id: string) {
  await delay();
  const item = emailsDb.find((row) => row.id === id);
  if (!item) throw new Error("Template not found");
  const copy: EmailTemplate = {
    ...item,
    id: `email-${Date.now()}`,
    name: `${item.name} Copy`,
    updatedAt: new Date().toISOString(),
  };
  emailsDb = [copy, ...emailsDb];
  return structuredClone(copy);
}

export async function sendTestEmail(_templateId: string, email: string) {
  await delay(500);
  return { success: true, message: `Test email sent to ${email}` };
}

export async function fetchEmailVariables() {
  await delay();
  return availableEmailVariables;
}

export async function fetchMedia(filters: ContentFilters, pagination: PaginationParams): Promise<ListResponse<MediaFile>> {
  await delay();
  let rows = [...mediaDb];
  rows = rows.filter((row) => textIncludes(row.name, filters.search));
  if (filters.category && filters.category !== "All") rows = rows.filter((row) => row.type === filters.category);
  rows = applyDateRange(rows.map((x) => ({ ...x, updatedAt: x.uploadDate })), filters) as MediaFile[];
  return finalizeList(rows, pagination);
}

export async function uploadMedia(files: Array<{ name: string; type: string; size: number; url: string }>) {
  await delay(450);
  const created: MediaFile[] = files.map((file, index) => ({
    id: `media-${Date.now()}-${index}`,
    name: file.name,
    url: file.url,
    type: file.type.includes("image") ? "Image" : file.type.includes("video") ? "Video" : "Document",
    size: file.size,
    uploadDate: new Date().toISOString(),
  }));
  mediaDb = [...created, ...mediaDb];
  return created;
}

export async function updateMedia(id: string, payload: Partial<MediaFile>) {
  await delay();
  const index = mediaDb.findIndex((row) => row.id === id);
  if (index < 0) throw new Error("Media not found");
  mediaDb[index] = { ...mediaDb[index], ...payload };
  return structuredClone(mediaDb[index]);
}

export async function deleteMedia(id: string) {
  await delay();
  mediaDb = mediaDb.filter((row) => row.id !== id);
}

export async function bulkDeleteMedia(ids: string[]) {
  await delay();
  const set = new Set(ids);
  mediaDb = mediaDb.filter((row) => !set.has(row.id));
}

export async function mediaStats() {
  await delay();
  const total = mediaDb.length;
  const storageUsed = mediaDb.reduce((sum, file) => sum + file.size, 0);
  return { total, storageUsed, storageLimit: 2_000_000_000 };
}
