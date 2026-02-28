"use client";

import { useRouter } from "next/navigation";
import { use, useEffect, useState } from "react";
import { deletePage, fetchPageById, fetchPages, updatePage } from "@/components/admin/content/api";
import { Breadcrumbs } from "@/components/admin/content/Breadcrumbs";
import { ContentPageHeader } from "@/components/admin/content/ContentPageHeader";
import { ContentSubnav } from "@/components/admin/content/ContentSubnav";
import { ContentToast } from "@/components/admin/content/ContentToast";
import { PageEditorForm } from "@/components/admin/content/PageEditorForm";
import { useContentToasts } from "@/components/admin/content/useContentToasts";
import { ensureUniqueSlug } from "@/components/admin/content/utils";
import type { Page } from "@/components/admin/content/types";

type Props = {
  params: Promise<{ [key: string]: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

export default function EditPage({ params }: Props) {
  const routeParams = use(params);
  const router = useRouter();
  const { toasts, addToast, dismiss } = useContentToasts();
  const [page, setPage] = useState<Page | null>(null);
  const [parents, setParents] = useState<Array<{ id: string; title: string }>>([]);

  useEffect(() => {
    fetchPageById(routeParams.id).then(setPage);
    fetchPages({}, { page: 1, limit: 100, sortBy: "title", sortDirection: "asc" }).then((data) => setParents(data.rows.filter((x) => x.id !== routeParams.id).map((x) => ({ id: x.id, title: x.title }))));
  }, [routeParams.id]);

  if (!page) return <div className="rounded-xl border border-white/10 bg-[#0f1729] p-5 text-slate-300">Loading page...</div>;

  return (
    <div>
      <Breadcrumbs items={[{ label: "Content", href: "/admin/content" }, { label: "Pages", href: "/admin/content/pages" }, { label: page.title, href: `/admin/content/pages/${page.id}` }, { label: "Edit" }]} />
      <ContentPageHeader title={`Edit ${page.title}`} subtitle="Update page content, metadata, and scheduling." />
      <ContentSubnav />

      <section className="rounded-xl border border-white/10 bg-[#0f1729] p-4">
        <PageEditorForm
          initial={page}
          parentOptions={parents}
          onCancelAction={() => router.push(`/admin/content/pages/${page.id}`)}
          onDeleteAction={async () => {
            await deletePage(page.id);
            addToast("success", "Page deleted");
            router.push("/admin/content/pages");
          }}
          onSubmitAction={async (value: Page) => {
            const all = await fetchPages({}, { page: 1, limit: 500, sortBy: "title", sortDirection: "asc" });
            const updated = await updatePage(page.id, { ...value, slug: ensureUniqueSlug(value.slug || "page", all.rows, page.id) });
            addToast("success", "Page updated");
            router.push(`/admin/content/pages/${updated.id}`);
          }}
        />
      </section>
      <ContentToast toasts={toasts} onDismiss={dismiss} />
    </div>
  );
}
