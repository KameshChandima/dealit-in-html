"use client";

import { useRouter } from "next/navigation";
import { upsertBlog } from "@/components/admin/content/api";
import { BlogEditorForm } from "@/components/admin/content/BlogEditorForm";
import { Breadcrumbs } from "@/components/admin/content/Breadcrumbs";
import { ContentPageHeader } from "@/components/admin/content/ContentPageHeader";
import { ContentSubnav } from "@/components/admin/content/ContentSubnav";
import { ContentToast } from "@/components/admin/content/ContentToast";
import { buildDefaultBlog } from "@/components/admin/content/defaults";
import { useContentToasts } from "@/components/admin/content/useContentToasts";

export default function CreateBlogPage() {
  const router = useRouter();
  const { toasts, addToast, dismiss } = useContentToasts();

  return (
    <div>
      <Breadcrumbs items={[{ label: "Content", href: "/admin/content" }, { label: "Blog", href: "/admin/content/blog" }, { label: "Create" }]} />
      <ContentPageHeader title="Create Blog Post" subtitle="Write and publish a new blog post for the platform." />
      <ContentSubnav />
      <section className="rounded-xl border border-white/10 bg-[#0f1729] p-4">
        <BlogEditorForm
          initial={buildDefaultBlog()}
          onCancelAction={() => router.push("/admin/content/blog")}
          onSubmitAction={async (value) => { await upsertBlog(value); addToast("success", "Blog post created"); router.push("/admin/content/blog"); }}
        />
      </section>
      <ContentToast toasts={toasts} onDismiss={dismiss} />
    </div>
  );
}
