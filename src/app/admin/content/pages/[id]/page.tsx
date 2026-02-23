"use client";

import Image from "next/image";
import Link from "next/link";
import { use, useEffect, useState } from "react";
import { deletePage, duplicatePage, fetchPageById, updatePage } from "@/components/admin/content/api";
import { Breadcrumbs } from "@/components/admin/content/Breadcrumbs";
import { ContentPageHeader } from "@/components/admin/content/ContentPageHeader";
import { ContentStatusBadge } from "@/components/admin/content/ContentStatusBadge";
import { ContentSubnav } from "@/components/admin/content/ContentSubnav";
import { ContentToast } from "@/components/admin/content/ContentToast";
import { PreviewPanel } from "@/components/admin/content/PreviewPanel";
import { useContentToasts } from "@/components/admin/content/useContentToasts";
import { formatDateTime } from "@/components/admin/content/utils";
import type { Page } from "@/components/admin/content/types";

type Props = {
  params: Promise<{ [key: string]: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

export default function PageDetail({ params }: Props) {
  const routeParams = use(params);
  const { toasts, addToast, dismiss } = useContentToasts();
  const [page, setPage] = useState<Page | null>(null);

  useEffect(() => {
    fetchPageById(routeParams.id).then(setPage);
  }, [routeParams.id]);

  if (!page) return <div className="rounded-xl border border-white/10 bg-[#0f1729] p-5 text-slate-300">Loading page details...</div>;

  return (
    <div>
      <Breadcrumbs items={[{ label: "Content", href: "/admin/content" }, { label: "Pages", href: "/admin/content/pages" }, { label: page.title }]} />
      <ContentPageHeader
        title={page.title}
        subtitle="Page details, preview, SEO information, publication settings, and activity logs."
        actions={
          <div className="flex flex-wrap gap-2">
            <Link href={`/admin/content/pages/${page.id}/edit`} className="rounded-lg border border-white/15 px-3 py-2 text-sm hover:bg-white/10">Edit</Link>
            <button className="rounded-lg border border-cyan-500/40 px-3 py-2 text-sm text-cyan-200 hover:bg-cyan-500/15" onClick={async () => { const dup = await duplicatePage(page.id); addToast("success", `Duplicated: ${dup.title}`); }}>Duplicate</button>
            <button className="rounded-lg border border-white/15 px-3 py-2 text-sm hover:bg-white/10" onClick={async () => { const updated = await updatePage(page.id, { ...page, status: page.status === "Published" ? "Draft" : "Published" }); setPage(updated); }}> {page.status === "Published" ? "Unpublish" : "Publish"}</button>
            <button className="rounded-lg border border-rose-500/40 px-3 py-2 text-sm text-rose-200 hover:bg-rose-500/15" onClick={async () => { await deletePage(page.id); addToast("success", "Page deleted"); }}>Delete</button>
            <a href={`/${page.slug}`} target="_blank" rel="noreferrer" className="rounded-lg border border-cyan-500/40 px-3 py-2 text-sm text-cyan-200 hover:bg-cyan-500/15">View Live</a>
          </div>
        }
      />
      <ContentSubnav />

      <div className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="space-y-4">
          <section className="rounded-xl border border-white/10 bg-[#0f1729] p-4 text-sm">
            <div className="grid gap-3 md:grid-cols-2">
              <p className="text-slate-300">Slug: <span className="text-white">/{page.slug}</span></p>
              <p><ContentStatusBadge status={page.status} /></p>
              <p className="text-slate-300">Created: <span className="text-white">{formatDateTime(page.createdAt)} by {page.author}</span></p>
              <p className="text-slate-300">Last modified: <span className="text-white">{formatDateTime(page.updatedAt)} by {page.updatedBy}</span></p>
              <p className="text-slate-300">Meta description: <span className="text-white">{page.metadata.metaDescription}</span></p>
            </div>
          </section>

          <section className="rounded-xl border border-white/10 bg-[#0f1729] p-4">
            <p className="mb-2 text-sm font-semibold text-white">Content</p>
            <div className="rounded-lg border border-white/10 bg-white p-3 text-slate-900" dangerouslySetInnerHTML={{ __html: page.content }} />
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {page.images.map((image) => (
                <Image
                  key={image}
                  src={image}
                  alt={page.title}
                  width={480}
                  height={112}
                  className="h-28 w-full rounded-lg object-cover"
                  priority={false}
                  loading="lazy"
                />
              ))}
            </div>
          </section>

          <section className="rounded-xl border border-white/10 bg-[#0f1729] p-4 text-sm">
            <p className="mb-2 text-white">SEO Information</p>
            <p className="text-slate-300">Meta title: <span className="text-white">{page.metadata.metaTitle}</span></p>
            <p className="text-slate-300">Meta description: <span className="text-white">{page.metadata.metaDescription}</span></p>
            <p className="text-slate-300">Meta keywords: <span className="text-white">{page.metadata.metaKeywords.join(", ")}</span></p>
          </section>

          <section className="rounded-xl border border-white/10 bg-[#0f1729] p-4 text-sm">
            <p className="mb-2 text-white">Publication Settings</p>
            <p className="text-slate-300">Scheduled publish: <span className="text-white">{page.scheduledPublishDate ? formatDateTime(page.scheduledPublishDate) : "-"}</span></p>
            <p className="text-slate-300">Scheduled unpublish: <span className="text-white">{page.scheduledUnpublishDate ? formatDateTime(page.scheduledUnpublishDate) : "-"}</span></p>
          </section>

          <section className="rounded-xl border border-white/10 bg-[#0f1729] p-4 text-sm">
            <p className="mb-2 text-white">Activity Log</p>
            <ul className="space-y-2">
              {page.activityLog.map((entry) => <li key={entry.id} className="rounded-lg border border-white/10 bg-white/5 p-2 text-slate-300">{entry.action} by {entry.by} on {formatDateTime(entry.at)}</li>)}
            </ul>
          </section>
        </div>

        <div>
          <PreviewPanel title={page.title} html={page.content} liveHref={`/${page.slug}`} />
        </div>
      </div>

      <ContentToast toasts={toasts} onDismiss={dismiss} />
    </div>
  );
}
