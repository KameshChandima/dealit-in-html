"use client";

import { useRouter } from "next/navigation";
import { use, useEffect, useState } from "react";
import { deleteBlog, fetchBlogById, upsertBlog } from "@/components/admin/content/api";
import { BlogEditorForm } from "@/components/admin/content/BlogEditorForm";
import { Breadcrumbs } from "@/components/admin/content/Breadcrumbs";
import { ContentPageHeader } from "@/components/admin/content/ContentPageHeader";
import { ContentSubnav } from "@/components/admin/content/ContentSubnav";
import { ContentToast } from "@/components/admin/content/ContentToast";
import { useContentToasts } from "@/components/admin/content/useContentToasts";
import type { BlogPost } from "@/components/admin/content/types";

type Props = {
  params: Promise<{ [key: string]: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

export default function EditBlogPage({ params }: Props) {
  const routeParams = use(params);
  const router = useRouter();
  const { toasts, addToast, dismiss } = useContentToasts();
  const [blog, setBlog] = useState<BlogPost | null>(null);

  useEffect(() => {
    fetchBlogById(routeParams.id).then(setBlog);
  }, [routeParams.id]);

  if (!blog) return <div className="rounded-xl border border-white/10 bg-[#0f1729] p-5 text-slate-300">Loading blog post...</div>;

  return (
    <div>
      <Breadcrumbs items={[{ label: "Content", href: "/admin/content" }, { label: "Blog", href: "/admin/content/blog" }, { label: "Edit" }]} />
      <ContentPageHeader title="Edit Blog Post" subtitle="Update blog content and publication status." />
      <ContentSubnav />
      <section className="rounded-xl border border-white/10 bg-[#0f1729] p-4">
        <BlogEditorForm
          initial={blog}
          onCancelAction={() => router.push("/admin/content/blog")}
          onDeleteAction={async () => { await deleteBlog(blog.id); addToast("success", "Blog post deleted"); router.push("/admin/content/blog"); }}
          onSubmitAction={async (value) => { await upsertBlog(value); addToast("success", "Blog post updated"); router.push("/admin/content/blog"); }}
        />
      </section>
      <ContentToast toasts={toasts} onDismiss={dismiss} />
    </div>
  );
}
