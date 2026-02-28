"use client";

import { useRouter } from "next/navigation";
import { upsertBanner } from "@/components/admin/content/api";
import { BannerEditorForm } from "@/components/admin/content/BannerEditorForm";
import { Breadcrumbs } from "@/components/admin/content/Breadcrumbs";
import { ContentPageHeader } from "@/components/admin/content/ContentPageHeader";
import { ContentSubnav } from "@/components/admin/content/ContentSubnav";
import { ContentToast } from "@/components/admin/content/ContentToast";
import { buildDefaultBanner } from "@/components/admin/content/defaults";
import { useContentToasts } from "@/components/admin/content/useContentToasts";

export default function CreateBannerPage() {
  const router = useRouter();
  const { toasts, addToast, dismiss } = useContentToasts();

  return (
    <div>
      <Breadcrumbs items={[{ label: "Content", href: "/admin/content" }, { label: "Banners", href: "/admin/content/banners" }, { label: "Create" }]} />
      <ContentPageHeader title="Create Banner" subtitle="Upload banner creative, configure targeting, and schedule publication." />
      <ContentSubnav />
      <section className="rounded-xl border border-white/10 bg-[#0f1729] p-4">
        <BannerEditorForm
          initial={buildDefaultBanner()}
          onCancelAction={() => router.push("/admin/content/banners")}
          onSubmitAction={async (value) => {
            await upsertBanner(value);
            addToast("success", "Banner created");
            router.push("/admin/content/banners");
          }}
        />
      </section>
      <ContentToast toasts={toasts} onDismiss={dismiss} />
    </div>
  );
}
