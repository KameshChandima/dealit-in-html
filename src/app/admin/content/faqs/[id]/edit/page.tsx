"use client";

import { useRouter } from "next/navigation";
import { use, useEffect, useState } from "react";
import { deleteFaq, fetchFaqById, fetchFaqs, upsertFaq } from "@/components/admin/content/api";
import { Breadcrumbs } from "@/components/admin/content/Breadcrumbs";
import { ContentPageHeader } from "@/components/admin/content/ContentPageHeader";
import { ContentSubnav } from "@/components/admin/content/ContentSubnav";
import { ContentToast } from "@/components/admin/content/ContentToast";
import { FaqEditorForm } from "@/components/admin/content/FaqEditorForm";
import { useContentToasts } from "@/components/admin/content/useContentToasts";
import type { FAQ } from "@/components/admin/content/types";

type Props = {
  params: Promise<{ [key: string]: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

export default function EditFaqPage({ params }: Props) {
  const routeParams = use(params);
  const router = useRouter();
  const { toasts, addToast, dismiss } = useContentToasts();
  const [faq, setFaq] = useState<FAQ | null>(null);
  const [categories, setCategories] = useState<string[]>([]);

  useEffect(() => {
    fetchFaqById(routeParams.id).then(setFaq);
    fetchFaqs({}, { page: 1, limit: 100, sortBy: "order", sortDirection: "asc" }).then((data) => setCategories(Array.from(new Set(data.rows.map((x) => x.category)))));
  }, [routeParams.id]);

  if (!faq) return <div className="rounded-xl border border-white/10 bg-[#0f1729] p-5 text-slate-300">Loading FAQ...</div>;

  return (
    <div>
      <Breadcrumbs items={[{ label: "Content", href: "/admin/content" }, { label: "FAQs", href: "/admin/content/faqs" }, { label: "Edit" }]} />
      <ContentPageHeader title="Edit FAQ" subtitle="Update FAQ content and settings." />
      <ContentSubnav />
      <section className="rounded-xl border border-white/10 bg-[#0f1729] p-4">
        <FaqEditorForm
          initial={faq}
          categories={categories.length ? categories : ["General"]}
          onCancelAction={() => router.push("/admin/content/faqs")}
          onDeleteAction={async () => {
            await deleteFaq(faq.id);
            addToast("success", "FAQ deleted");
            router.push("/admin/content/faqs");
          }}
          onSubmitAction={async (value) => {
            await upsertFaq(value);
            addToast("success", "FAQ updated");
            router.push("/admin/content/faqs");
          }}
        />
      </section>
      <ContentToast toasts={toasts} onDismiss={dismiss} />
    </div>
  );
}
