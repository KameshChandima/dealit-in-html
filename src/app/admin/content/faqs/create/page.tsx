"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { fetchFaqs, upsertFaq } from "@/components/admin/content/api";
import { Breadcrumbs } from "@/components/admin/content/Breadcrumbs";
import { ContentPageHeader } from "@/components/admin/content/ContentPageHeader";
import { ContentSubnav } from "@/components/admin/content/ContentSubnav";
import { ContentToast } from "@/components/admin/content/ContentToast";
import { buildDefaultFaq } from "@/components/admin/content/defaults";
import { FaqEditorForm } from "@/components/admin/content/FaqEditorForm";
import { useContentToasts } from "@/components/admin/content/useContentToasts";

export default function CreateFaqPage() {
  const router = useRouter();
  const { toasts, addToast, dismiss } = useContentToasts();
  const [categories, setCategories] = useState<string[]>(["General"]);

  useEffect(() => {
    fetchFaqs({}, { page: 1, limit: 100, sortBy: "order", sortDirection: "asc" }).then((data) => {
      setCategories(Array.from(new Set(data.rows.map((x) => x.category))));
    });
  }, []);

  return (
    <div>
      <Breadcrumbs items={[{ label: "Content", href: "/admin/content" }, { label: "FAQs", href: "/admin/content/faqs" }, { label: "Create" }]} />
      <ContentPageHeader title="Create FAQ" subtitle="Create a new FAQ with category, order, and publication settings." />
      <ContentSubnav />
      <section className="rounded-xl border border-white/10 bg-[#0f1729] p-4">
        <FaqEditorForm
          initial={buildDefaultFaq()}
          categories={categories.length ? categories : ["General"]}
          onCancelAction={() => router.push("/admin/content/faqs")}
          onSubmitAction={async (value) => {
            await upsertFaq(value);
            addToast("success", "FAQ created");
            router.push("/admin/content/faqs");
          }}
        />
      </section>
      <ContentToast toasts={toasts} onDismiss={dismiss} />
    </div>
  );
}
