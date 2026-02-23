"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { fetchContentDashboard } from "@/components/admin/content/api";
import { ContentPageHeader } from "@/components/admin/content/ContentPageHeader";
import { ContentStatusBadge } from "@/components/admin/content/ContentStatusBadge";
import { ContentSubnav } from "@/components/admin/content/ContentSubnav";
import { formatDateTime } from "@/components/admin/content/utils";
import type { ContentDashboardStats } from "@/components/admin/content/types";

export default function AdminContentDashboardPage() {
  const [data, setData] = useState<ContentDashboardStats | null>(null);

  useEffect(() => {
    fetchContentDashboard().then(setData);
  }, []);

  if (!data) {
    return <div className="rounded-xl border border-white/10 bg-[#0f1729] p-5 text-slate-300">Loading content dashboard...</div>;
  }

  return (
    <div>
      <ContentPageHeader title="Content Management" subtitle="Manage static pages, FAQs, announcements, banners, blog, emails, and media." />
      <ContentSubnav />

      <section className="mb-5 grid gap-3 md:grid-cols-4">
        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-4"><p className="text-xs text-slate-400">Total Pages</p><p className="mt-1 text-xl font-semibold text-white">{data.totalPages}</p></article>
        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-4"><p className="text-xs text-slate-400">Total FAQs</p><p className="mt-1 text-xl font-semibold text-white">{data.totalFaqs}</p></article>
        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-4"><p className="text-xs text-slate-400">Active Announcements</p><p className="mt-1 text-xl font-semibold text-white">{data.activeAnnouncements}</p></article>
        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-4"><p className="text-xs text-slate-400">Active Banners</p><p className="mt-1 text-xl font-semibold text-white">{data.activeBanners}</p></article>
      </section>

      <section className="mb-5 grid gap-4 lg:grid-cols-2">
        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-4">
          <p className="text-sm font-semibold text-white">Content Status Summary</p>
          <div className="mt-3 grid gap-2 text-sm">
            <p className="rounded-lg border border-white/10 bg-white/5 p-2 text-slate-200">Published Pages: {data.publishedPages}</p>
            <p className="rounded-lg border border-white/10 bg-white/5 p-2 text-slate-200">Draft Pages: {data.draftPages}</p>
            <p className="rounded-lg border border-white/10 bg-white/5 p-2 text-slate-200">Scheduled Pages: {data.scheduledPages}</p>
          </div>
        </article>

        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-4">
          <p className="text-sm font-semibold text-white">Quick Access</p>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            <Link href="/admin/content/pages/create" className="rounded-lg border border-cyan-500/40 px-3 py-2 text-sm text-cyan-200 hover:bg-cyan-500/15">Create New Page</Link>
            <Link href="/admin/content/faqs/create" className="rounded-lg border border-cyan-500/40 px-3 py-2 text-sm text-cyan-200 hover:bg-cyan-500/15">Create New FAQ</Link>
            <Link href="/admin/content/announcements/create" className="rounded-lg border border-cyan-500/40 px-3 py-2 text-sm text-cyan-200 hover:bg-cyan-500/15">Create Announcement</Link>
            <Link href="/admin/content/banners/create" className="rounded-lg border border-cyan-500/40 px-3 py-2 text-sm text-cyan-200 hover:bg-cyan-500/15">Create Banner</Link>
          </div>
        </article>
      </section>

      <section className="mb-5 rounded-xl border border-white/10 bg-[#0f1729] p-4">
        <p className="mb-3 text-sm font-semibold text-white">Recent Content Activity</p>
        <div className="overflow-x-auto rounded-xl border border-white/10">
          <table className="min-w-full text-sm">
            <thead className="bg-white/10 text-xs uppercase text-slate-300"><tr><th className="px-3 py-2 text-left">Type</th><th className="px-3 py-2 text-left">Title</th><th className="px-3 py-2 text-left">Author</th><th className="px-3 py-2 text-left">Last Modified</th><th className="px-3 py-2 text-left">Status</th></tr></thead>
            <tbody>
              {data.recentActivity.slice(0, 15).map((row, index) => (
                <tr key={row.id} className={index % 2 ? "bg-white/5" : ""}><td className="px-3 py-2 text-slate-300">{row.contentType}</td><td className="px-3 py-2 text-slate-200">{row.title}</td><td className="px-3 py-2 text-slate-300">{row.author}</td><td className="px-3 py-2 text-slate-300">{formatDateTime(row.lastModified)}</td><td className="px-3 py-2"><ContentStatusBadge status={row.status} /></td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="grid gap-2 rounded-xl border border-white/10 bg-[#0f1729] p-4 sm:grid-cols-2 lg:grid-cols-4">
        <Link href="/admin/content/pages" className="rounded-lg border border-white/10 px-3 py-2 text-sm text-slate-200 hover:bg-white/5">Static Pages</Link>
        <Link href="/admin/content/faqs" className="rounded-lg border border-white/10 px-3 py-2 text-sm text-slate-200 hover:bg-white/5">FAQs</Link>
        <Link href="/admin/content/announcements" className="rounded-lg border border-white/10 px-3 py-2 text-sm text-slate-200 hover:bg-white/5">Announcements</Link>
        <Link href="/admin/content/banners" className="rounded-lg border border-white/10 px-3 py-2 text-sm text-slate-200 hover:bg-white/5">Banners</Link>
        <Link href="/admin/content/blog" className="rounded-lg border border-white/10 px-3 py-2 text-sm text-slate-200 hover:bg-white/5">Blog</Link>
        <Link href="/admin/content/emails" className="rounded-lg border border-white/10 px-3 py-2 text-sm text-slate-200 hover:bg-white/5">Email Templates</Link>
        <Link href="/admin/content/media" className="rounded-lg border border-white/10 px-3 py-2 text-sm text-slate-200 hover:bg-white/5">Media Library</Link>
      </section>
    </div>
  );
}
