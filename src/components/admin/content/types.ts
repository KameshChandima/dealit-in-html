export type PageStatus = "Draft" | "Published" | "Scheduled";
export type ContentStatus = "Draft" | "Published" | "Scheduled" | "Active" | "Inactive" | "Expired" | "Archived";

export interface PaginationParams {
  page: number;
  limit: number;
  sortBy: string;
  sortDirection: "asc" | "desc";
}

export interface ContentFilters {
  search?: string;
  status?: string;
  dateFrom?: string;
  dateTo?: string;
  category?: string;
  author?: string;
  location?: string;
}

export interface Content {
  id: string;
  type: "page" | "faq" | "announcement" | "banner" | "blog" | "email";
  title: string;
  status: ContentStatus;
  createdAt: string;
  updatedAt: string;
  author: string;
}

export interface ContentActivity {
  id: string;
  contentType: string;
  title: string;
  author: string;
  lastModified: string;
  status: string;
}

export interface PageVersion {
  id: string;
  summary: string;
  changedBy: string;
  changedAt: string;
}

export interface PageActivity {
  id: string;
  action: string;
  by: string;
  at: string;
}

export interface Page {
  id: string;
  title: string;
  slug: string;
  pageType: "Custom" | "About" | "Terms & Conditions" | "Privacy Policy" | "Contact" | "Help" | "Other";
  content: string;
  status: PageStatus;
  metadata: {
    metaTitle: string;
    metaDescription: string;
    metaKeywords: string[];
  };
  publishedDate?: string;
  scheduledPublishDate?: string;
  scheduledUnpublishDate?: string;
  timezone: string;
  showInMenu: boolean;
  menuOrder: number;
  parentPageId?: string;
  allowComments: boolean;
  showAuthorInfo: boolean;
  specialPage: boolean;
  author: string;
  createdAt: string;
  updatedAt: string;
  updatedBy: string;
  images: string[];
  versions: PageVersion[];
  activityLog: PageActivity[];
}

export interface FAQ {
  id: string;
  question: string;
  answer: string;
  category: string;
  status: "Draft" | "Published";
  viewCount: number;
  order: number;
  relatedFaqIds: string[];
  allowComments: boolean;
  featured: boolean;
  helpfulVotes: number;
  unhelpfulVotes: number;
  updatedAt: string;
  updatedBy: string;
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  status: "Draft" | "Active" | "Scheduled" | "Expired" | "Archived";
  type: "Alert" | "Notice" | "Promotion" | "Information";
  priority: "Low" | "Medium" | "High" | "Critical";
  displayLocation: string[];
  displayTo: "All Users" | "Registered Users Only" | "New Users Only";
  countries: string[];
  startDate: string;
  endDate?: string;
  timezone: string;
  backgroundColor: string;
  textColor: string;
  icon: string;
  displayStyle: "Banner" | "Modal" | "Pop-up" | "Inline";
  ctaEnabled: boolean;
  ctaText?: string;
  ctaLink?: string;
  ctaColor?: string;
  createdBy: string;
  views: number;
  updatedAt: string;
}

export interface Banner {
  id: string;
  title: string;
  description?: string;
  imageUrl: string;
  altText: string;
  bannerType: "Image Banner" | "HTML Banner" | "Video Banner";
  displayLocation: "Homepage Hero" | "Homepage Sidebar" | "Category Pages" | "Search Results" | "Auction Detail Page" | "Custom Page";
  displaySize: "Full Width" | "Half Width" | "Small Sidebar";
  clickable: boolean;
  link?: string;
  openInNewTab: boolean;
  status: "Draft" | "Active" | "Inactive" | "Scheduled";
  startDate: string;
  endDate?: string;
  targetDisplay: "All Users" | "Specific User Groups" | "Geographic Location";
  userGroups: string[];
  countries: string[];
  deviceTypes: Array<"Desktop" | "Tablet" | "Mobile">;
  views: number;
  clicks: number;
  updatedAt: string;
}

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  body: string;
  status: "Draft" | "Published" | "Scheduled";
  author: string;
  category: string;
  tags: string[];
  publishedAt?: string;
  updatedAt: string;
}

export interface EmailTemplate {
  id: string;
  name: string;
  subject: string;
  category: string;
  status: "Active" | "Inactive";
  fromAddress: string;
  fromName: string;
  replyTo?: string;
  body: string;
  preheader?: string;
  variables: string[];
  updatedAt: string;
}

export interface MediaFile {
  id: string;
  name: string;
  url: string;
  type: "Image" | "Video" | "Document";
  size: number;
  uploadDate: string;
  dimensions?: string;
  description?: string;
}

export interface ListResponse<T> {
  rows: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ContentDashboardStats {
  totalPages: number;
  totalFaqs: number;
  activeAnnouncements: number;
  activeBanners: number;
  publishedPages: number;
  draftPages: number;
  scheduledPages: number;
  recentActivity: ContentActivity[];
}
