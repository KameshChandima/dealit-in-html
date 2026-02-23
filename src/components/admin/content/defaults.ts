import type { Announcement, Banner, BlogPost, FAQ, Page } from "./types";

export function buildDefaultPage(): Page {
  const now = new Date().toISOString();
  return {
    id: "",
    title: "",
    slug: "",
    pageType: "Custom",
    content: "<p></p>",
    status: "Draft",
    metadata: {
      metaTitle: "",
      metaDescription: "",
      metaKeywords: [],
    },
    timezone: "America/New_York",
    showInMenu: true,
    menuOrder: 1,
    allowComments: false,
    showAuthorInfo: false,
    specialPage: false,
    author: "Content Admin",
    createdAt: now,
    updatedAt: now,
    updatedBy: "Content Admin",
    images: [],
    versions: [],
    activityLog: [],
  };
}

export function buildDefaultFaq(): FAQ {
  return {
    id: "",
    question: "",
    answer: "",
    category: "General",
    status: "Draft",
    viewCount: 0,
    order: 1,
    relatedFaqIds: [],
    allowComments: false,
    featured: false,
    helpfulVotes: 0,
    unhelpfulVotes: 0,
    updatedAt: new Date().toISOString(),
    updatedBy: "Support Lead",
  };
}

export function buildDefaultAnnouncement(): Announcement {
  return {
    id: "",
    title: "",
    content: "",
    status: "Draft",
    type: "Notice",
    priority: "Medium",
    displayLocation: ["Homepage"],
    displayTo: "All Users",
    countries: [],
    startDate: new Date().toISOString(),
    endDate: undefined,
    timezone: "America/New_York",
    backgroundColor: "#0ea5e9",
    textColor: "#ffffff",
    icon: "📣",
    displayStyle: "Banner",
    ctaEnabled: false,
    ctaText: "",
    ctaLink: "",
    ctaColor: "#0ea5e9",
    createdBy: "Marketing Ops",
    views: 0,
    updatedAt: new Date().toISOString(),
  };
}

export function buildDefaultBanner(): Banner {
  return {
    id: "",
    title: "",
    description: "",
    imageUrl: "",
    altText: "",
    bannerType: "Image Banner",
    displayLocation: "Homepage Hero",
    displaySize: "Full Width",
    clickable: true,
    link: "",
    openInNewTab: true,
    status: "Draft",
    startDate: new Date().toISOString(),
    endDate: undefined,
    targetDisplay: "All Users",
    userGroups: [],
    countries: [],
    deviceTypes: ["Desktop", "Mobile"],
    views: 0,
    clicks: 0,
    updatedAt: new Date().toISOString(),
  };
}

export function buildDefaultBlog(): BlogPost {
  return {
    id: "",
    title: "",
    slug: "",
    excerpt: "",
    body: "",
    status: "Draft",
    author: "Editorial",
    category: "News",
    tags: [],
    updatedAt: new Date().toISOString(),
  };
}
