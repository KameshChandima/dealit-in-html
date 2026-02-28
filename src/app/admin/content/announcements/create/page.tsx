"use client";

import { useRouter } from "next/navigation";
import { Breadcrumbs } from "@/components/admin/content/Breadcrumbs";
import { ContentPageHeader } from "@/components/admin/content/ContentPageHeader";
import { ContentSubnav } from "@/components/admin/content/ContentSubnav";
import { ContentToast } from "@/components/admin/content/ContentToast";
import { AnnouncementEditorForm } from "@/components/admin/content/AnnouncementEditorForm";
import { buildDefaultAnnouncement } from "@/components/admin/content/defaults";
import { upsertAnnouncement } from "@/components/admin/content/api";
import { useContentToasts } from "@/components/admin/content/useContentToasts";

export default function CreateAnnouncementPage() {
  const router = useRouter();
  const { toasts, addToast, dismiss } = useContentToasts();

  return (
    <div>
      <Breadcrumbs items={[{ label: "Content", href: "/admin/content" }, { label: "Announcements", href: "/admin/content/announcements" }, { label: "Create" }]} />
      <ContentPageHeader title="Create Announcement" subtitle="Create a targeted announcement with scheduling and styling." />
      <ContentSubnav />
      <section className="rounded-xl border border-white/10 bg-[#0f1729] p-4">
        <AnnouncementEditorForm
          initial={buildDefaultAnnouncement()}
          onCancelAction={() => router.push("/admin/content/announcements")}
          onSubmitAction={async (value) => {
            await upsertAnnouncement(value);
            addToast("success", "Announcement created");
            router.push("/admin/content/announcements");
          }}
        />
      </section>
      <ContentToast toasts={toasts} onDismiss={dismiss} />
    </div>
  );
}
