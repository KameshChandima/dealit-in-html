import type {
  Announcement,
  Banner,
  BlogPost,
  EmailTemplate,
  FAQ,
  MediaFile,
  Page,
} from "./types";

const now = Date.now();
const isoDaysAgo = (days: number) => new Date(now - days * 24 * 60 * 60 * 1000).toISOString();
const isoDaysFromNow = (days: number) => new Date(now + days * 24 * 60 * 60 * 1000).toISOString();

const pageSeeds = [
  ["About Us", "About", true],
  ["Privacy Policy", "Privacy Policy", true],
  ["Terms & Conditions", "Terms & Conditions", true],
  ["Contact", "Contact", true],
  ["Help Center", "Help", true],
  ["How Bidding Works", "Custom", false],
  ["Seller Guide", "Custom", false],
  ["Buyer Protection", "Custom", false],
  ["Shipping Information", "Custom", false],
  ["Returns & Refunds", "Custom", false],
  ["FAQ Overview", "Custom", false],
  ["Accessibility", "Other", false],
] as const;

export const mockPages: Page[] = pageSeeds.map(([title, pageType, special], index) => ({
  id: `page-${index + 1}`,
  title,
  slug: title.toLowerCase().replace(/[^a-z0-9\s]/g, "").replace(/\s+/g, "-"),
  pageType: pageType as Page["pageType"],
  content: `<h2>${title}</h2><p>This is the ${title} content for Dealit.</p><p>It includes rich text, links, and media references for admin preview.</p>`,
  status: (index % 3 === 0 ? "Published" : index % 3 === 1 ? "Draft" : "Scheduled") as Page["status"],
  metadata: {
    metaTitle: `${title} | Dealit`,
    metaDescription: `Read the latest ${title} on Dealit auctions platform.`,
    metaKeywords: ["dealit", "auction", title.toLowerCase()],
  },
  publishedDate: index % 3 === 0 ? isoDaysAgo(30 - index) : undefined,
  scheduledPublishDate: index % 3 === 2 ? isoDaysFromNow(index + 1) : undefined,
  scheduledUnpublishDate: index % 4 === 0 ? isoDaysFromNow(index + 30) : undefined,
  timezone: "America/New_York",
  showInMenu: index < 8,
  menuOrder: index + 1,
  parentPageId: index > 8 ? "page-5" : undefined,
  allowComments: index % 2 === 0,
  showAuthorInfo: index % 2 !== 0,
  specialPage: special,
  author: ["Content Admin", "Marketing Ops", "Legal Team"][index % 3],
  createdAt: isoDaysAgo(80 - index * 2),
  updatedAt: isoDaysAgo(3 + index),
  updatedBy: ["Content Admin", "Editor", "SEO Manager"][index % 3],
  images: [
    "https://images.unsplash.com/photo-1518546305927-5a555bb7020d?w=900",
    "https://images.unsplash.com/photo-1521791136064-7986c2920216?w=900",
  ],
  versions: [
    { id: `pv-${index}-1`, summary: "Initial creation", changedBy: "Content Admin", changedAt: isoDaysAgo(80 - index * 2) },
    { id: `pv-${index}-2`, summary: "SEO metadata updated", changedBy: "SEO Manager", changedAt: isoDaysAgo(12 + index) },
  ],
  activityLog: [
    { id: `pa-${index}-1`, action: "Created", by: "Content Admin", at: isoDaysAgo(80 - index * 2) },
    { id: `pa-${index}-2`, action: "Updated content", by: "Editor", at: isoDaysAgo(10 + index) },
    { id: `pa-${index}-3`, action: "Status changed", by: "Marketing Ops", at: isoDaysAgo(3 + index) },
  ],
}));

const faqCategories = ["Bidding", "Payments", "Shipping", "Sellers", "Account", "Policies"];

export const mockFaqs: FAQ[] = Array.from({ length: 24 }, (_, index) => ({
  id: `faq-${index + 1}`,
  question: `How does FAQ topic ${index + 1} work on Dealit?`,
  answer: `<p>Detailed answer for FAQ ${index + 1}. This can include formatting, links and media.</p>`,
  category: faqCategories[index % faqCategories.length],
  status: index % 4 === 0 ? "Draft" : "Published",
  viewCount: 100 + index * 37,
  order: index + 1,
  relatedFaqIds: index > 2 ? [`faq-${index}`, `faq-${index - 1}`] : [],
  allowComments: index % 2 === 0,
  featured: index % 7 === 0,
  helpfulVotes: 10 + index * 3,
  unhelpfulVotes: 1 + (index % 4),
  updatedAt: isoDaysAgo(index + 1),
  updatedBy: ["Support Lead", "Content Admin", "CX Team"][index % 3],
}));

const announcementLocations = [
  "Homepage",
  "Header Banner",
  "Footer Banner",
  "User Dashboard",
  "Auction Pages",
  "Search Results",
];

export const mockAnnouncements: Announcement[] = Array.from({ length: 12 }, (_, index) => ({
  id: `ann-${index + 1}`,
  title: `Platform Update ${index + 1}`,
  content: `<p>Announcement content ${index + 1} with rich formatting support.</p>`,
  status: (index % 4 === 0
    ? "Active"
    : index % 4 === 1
      ? "Scheduled"
      : index % 4 === 2
        ? "Expired"
        : "Archived") as Announcement["status"],
  type: (["Alert", "Notice", "Promotion", "Information"] as const)[index % 4],
  priority: (["Low", "Medium", "High", "Critical"] as const)[index % 4],
  displayLocation: [announcementLocations[index % announcementLocations.length]],
  displayTo: (["All Users", "Registered Users Only", "New Users Only"] as const)[index % 3],
  countries: index % 3 === 0 ? ["US", "CA"] : [],
  startDate: isoDaysAgo(5 + index),
  endDate: index % 2 ? isoDaysFromNow(10 + index) : isoDaysAgo(1 + index),
  timezone: "America/New_York",
  backgroundColor: ["#0ea5e9", "#f59e0b", "#ef4444", "#22c55e"][index % 4],
  textColor: "#ffffff",
  icon: ["📣", "⚠️", "🎉", "ℹ️"][index % 4],
  displayStyle: (["Banner", "Modal", "Pop-up", "Inline"] as const)[index % 4],
  ctaEnabled: index % 2 === 0,
  ctaText: index % 2 === 0 ? "Learn More" : undefined,
  ctaLink: index % 2 === 0 ? "/auctions" : undefined,
  ctaColor: index % 2 === 0 ? "#0ea5e9" : undefined,
  createdBy: ["Marketing Ops", "Admin", "Content Team"][index % 3],
  views: 500 + index * 120,
  updatedAt: isoDaysAgo(index),
}));

export const mockBanners: Banner[] = Array.from({ length: 12 }, (_, index) => ({
  id: `ban-${index + 1}`,
  title: `Promo Banner ${index + 1}`,
  description: `Seasonal promotion banner ${index + 1}`,
  imageUrl: `https://images.unsplash.com/photo-${1510000000000 + index}?w=1200`,
  altText: `Banner alt text ${index + 1}`,
  bannerType: (["Image Banner", "HTML Banner", "Video Banner"] as const)[index % 3],
  displayLocation: ([
    "Homepage Hero",
    "Homepage Sidebar",
    "Category Pages",
    "Search Results",
    "Auction Detail Page",
    "Custom Page",
  ] as const)[index % 6],
  displaySize: (["Full Width", "Half Width", "Small Sidebar"] as const)[index % 3],
  clickable: index % 5 !== 0,
  link: index % 5 !== 0 ? "/auctions" : undefined,
  openInNewTab: index % 2 === 0,
  status: (index % 4 === 0 ? "Active" : index % 4 === 1 ? "Inactive" : index % 4 === 2 ? "Scheduled" : "Draft") as Banner["status"],
  startDate: isoDaysAgo(12 + index),
  endDate: isoDaysFromNow(20 + index),
  targetDisplay: (["All Users", "Specific User Groups", "Geographic Location"] as const)[index % 3],
  userGroups: index % 3 === 1 ? ["VIP Buyers", "Premium Sellers"] : [],
  countries: index % 3 === 2 ? ["US", "UK"] : [],
  deviceTypes: ([
    ["Desktop", "Mobile"],
    ["Desktop", "Tablet"],
    ["Desktop", "Tablet", "Mobile"],
  ] as Array<Array<"Desktop" | "Tablet" | "Mobile">>)[index % 3],
  views: 3000 + index * 400,
  clicks: 120 + index * 20,
  updatedAt: isoDaysAgo(index + 1),
}));

export const mockBlogPosts: BlogPost[] = Array.from({ length: 12 }, (_, index) => ({
  id: `blog-${index + 1}`,
  title: `Auction Insights ${index + 1}`,
  slug: `auction-insights-${index + 1}`,
  excerpt: "Latest strategies and news from the bidding world.",
  body: "<p>Rich blog article body with tips for buyers and sellers.</p>",
  status: (index % 3 === 0 ? "Published" : index % 3 === 1 ? "Draft" : "Scheduled") as BlogPost["status"],
  author: ["Editorial", "SEO Team", "Guest Author"][index % 3],
  category: ["Market", "Tips", "Guides", "News"][index % 4],
  tags: ["auctions", "bids", "strategy"],
  publishedAt: index % 3 === 0 ? isoDaysAgo(20 - index) : undefined,
  updatedAt: isoDaysAgo(index + 2),
}));

const emailCategories = [
  "Welcome Emails",
  "Order Confirmation",
  "Shipping",
  "Refund",
  "Notifications",
  "Security",
];

export const mockEmailTemplates: EmailTemplate[] = Array.from({ length: 16 }, (_, index) => ({
  id: `email-${index + 1}`,
  name: `Template ${index + 1}`,
  subject: `Dealit update #{order_id} - ${index + 1}`,
  category: emailCategories[index % emailCategories.length],
  status: index % 4 === 0 ? "Inactive" : "Active",
  fromAddress: "no-reply@dealit.example",
  fromName: "Dealit",
  replyTo: "support@dealit.example",
  body: "<h2>Hello {first_name}</h2><p>Your order {order_id} has been updated.</p>",
  preheader: "Quick update from Dealit",
  variables: ["{first_name}", "{order_id}", "{tracking_number}", "{auction_title}"],
  updatedAt: isoDaysAgo(index + 3),
}));

export const mockMediaFiles: MediaFile[] = Array.from({ length: 24 }, (_, index) => ({
  id: `media-${index + 1}`,
  name: `media_file_${index + 1}.${index % 3 === 0 ? "jpg" : index % 3 === 1 ? "mp4" : "pdf"}`,
  url: `https://picsum.photos/seed/dealit-${index + 1}/900/500`,
  type: (index % 3 === 0 ? "Image" : index % 3 === 1 ? "Video" : "Document") as MediaFile["type"],
  size: 80_000 + index * 21_000,
  uploadDate: isoDaysAgo(index),
  dimensions: index % 3 === 0 ? "1920x1080" : undefined,
  description: `Media asset ${index + 1}`,
}));

export const availableEmailVariables = [
  "{first_name}",
  "{last_name}",
  "{order_id}",
  "{tracking_number}",
  "{auction_title}",
  "{bid_amount}",
  "{support_email}",
];
