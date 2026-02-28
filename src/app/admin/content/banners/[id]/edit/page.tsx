"use client";

import { useRouter } from "next/navigation";
import { use, useEffect, useState } from "react";
import { deleteBanner, fetchBannerById, upsertBanner } from "@/components/admin/content/api";
import { BannerEditorForm } from "@/components/admin/content/BannerEditorForm";
import { Breadcrumbs } from "@/components/admin/content/Breadcrumbs";
import { ContentPageHeader } from "@/components/admin/content/ContentPageHeader";
import { ContentSubnav } from "@/components/admin/content/ContentSubnav";
import { ContentToast } from "@/components/admin/content/ContentToast";
import { useContentToasts } from "@/components/admin/content/useContentToasts";
import type { Banner } from "@/components/admin/content/types";

type Props = {
  params: Promise<{ [key: string]: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

export default function EditBannerPage({ params }: Props) {
  const routeParams = use(params);
  const router = useRouter();
  const { toasts, addToast, dismiss } = useContentToasts();
  const [banner, setBanner] = useState<Banner | null>(null);

  useEffect(() => {
    fetchBannerById(routeParams.id).then(setBanner);
  }, [routeParams.id]);

  if (!banner) return <div className="rounded-xl border border-white/10 bg-[#0f1729] p-5 text-slate-300">Loading banner...</div>;

  return (
    <div>
      <Breadcrumbs items={[{ label: "Content", href: "/admin/content" }, { label: "Banners", href: "/admin/content/banners" }, { label: "Edit" }]} />
      <ContentPageHeader title="Edit Banner" subtitle="Update banner details, schedule, and targeting." />
      <ContentSubnav />
      <section className="rounded-xl border border-white/10 bg-[#0f1729] p-4">
        <BannerEditorForm
          initial={banner}
          onCancelAction={() => router.push("/admin/content/banners")}
          onDeleteAction={async () => {
            await deleteBanner(banner.id);
            addToast("success", "Banner deleted");
            router.push("/admin/content/banners");
          }}
          onSubmitAction={async (value) => {
            await upsertBanner(value);
            addToast("success", "Banner updated");
            router.push("/admin/content/banners");
          }}
        />
      </section>
      <ContentToast toasts={toasts} onDismiss={dismiss} />
    </div>
  );
}
