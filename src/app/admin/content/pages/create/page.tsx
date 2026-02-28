"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { createPage, fetchPages } from "@/components/admin/content/api";
import { Breadcrumbs } from "@/components/admin/content/Breadcrumbs";
import { ContentPageHeader } from "@/components/admin/content/ContentPageHeader";
import { ContentSubnav } from "@/components/admin/content/ContentSubnav";
import { ContentToast } from "@/components/admin/content/ContentToast";
import { buildDefaultPage } from "@/components/admin/content/defaults";
import { PageEditorForm } from "@/components/admin/content/PageEditorForm";
import { useContentToasts } from "@/components/admin/content/useContentToasts";
import { ensureUniqueSlug } from "@/components/admin/content/utils";
import type { Page } from "@/components/admin/content/types";

export default function CreatePage() {
  const router = useRouter();
  const { toasts, addToast, dismiss } = useContentToasts();
  const [parentOptions, setParentOptions] = useState<Array<{ id: string; title: string }>>([]);

  useEffect(() => {
    fetchPages({}, { page: 1, limit: 100, sortBy: "title", sortDirection: "asc" }).then((data) => setParentOptions(data.rows.map((x) => ({ id: x.id, title: x.title }))));
  }, []);

  return (
    <div>
      <Breadcrumbs items={[{ label: "Content", href: "/admin/content" }, { label: "Pages", href: "/admin/content/pages" }, { label: "Create" }]} />
      <ContentPageHeader title="Create New Page" subtitle="Create and optimize a static page with SEO and publication settings." />
      <ContentSubnav />

      <section className="rounded-xl border border-white/10 bg-[#0f1729] p-4">
        <PageEditorForm
          initial={buildDefaultPage()}
          parentOptions={parentOptions}
          onCancelAction={() => router.push("/admin/content/pages")}
          onSubmitAction={async (value: Page) => {
            const data = await fetchPages({}, { page: 1, limit: 500, sortBy: "title", sortDirection: "asc" });
            const created = await createPage({ ...value, slug: ensureUniqueSlug(value.slug || "page", data.rows) });
            addToast("success", "Page created");
            router.push(`/admin/content/pages/${created.id}`);
          }}
        />
      </section>
      <ContentToast toasts={toasts} onDismiss={dismiss} />
    </div>
  );
}
