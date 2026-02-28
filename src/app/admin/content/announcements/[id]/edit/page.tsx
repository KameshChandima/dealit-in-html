"use client";

import { useRouter } from "next/navigation";
import { use, useEffect, useState } from "react";
import { deleteAnnouncement, fetchAnnouncementById, upsertAnnouncement } from "@/components/admin/content/api";
import { AnnouncementEditorForm } from "@/components/admin/content/AnnouncementEditorForm";
import { Breadcrumbs } from "@/components/admin/content/Breadcrumbs";
import { ContentPageHeader } from "@/components/admin/content/ContentPageHeader";
import { ContentSubnav } from "@/components/admin/content/ContentSubnav";
import { ContentToast } from "@/components/admin/content/ContentToast";
import { useContentToasts } from "@/components/admin/content/useContentToasts";
import type { Announcement } from "@/components/admin/content/types";

type Props = {
  params: Promise<{ [key: string]: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

export default function EditAnnouncementPage({ params }: Props) {
  const routeParams = use(params);
  const router = useRouter();
  const { toasts, addToast, dismiss } = useContentToasts();
  const [announcement, setAnnouncement] = useState<Announcement | null>(null);

  useEffect(() => {
    fetchAnnouncementById(routeParams.id).then(setAnnouncement);
  }, [routeParams.id]);

  if (!announcement) return <div className="rounded-xl border border-white/10 bg-[#0f1729] p-5 text-slate-300">Loading announcement...</div>;

  return (
    <div>
      <Breadcrumbs items={[{ label: "Content", href: "/admin/content" }, { label: "Announcements", href: "/admin/content/announcements" }, { label: "Edit" }]} />
      <ContentPageHeader title="Edit Announcement" subtitle="Update announcement targeting, scheduling, and style settings." />
      <ContentSubnav />
      <section className="rounded-xl border border-white/10 bg-[#0f1729] p-4">
        <AnnouncementEditorForm
          initial={announcement}
          onCancelAction={() => router.push("/admin/content/announcements")}
          onDeleteAction={async () => {
            await deleteAnnouncement(announcement.id);
            addToast("success", "Announcement deleted");
            router.push("/admin/content/announcements");
          }}
          onSubmitAction={async (value) => {
            await upsertAnnouncement(value);
            addToast("success", "Announcement updated");
            router.push("/admin/content/announcements");
          }}
        />
      </section>
      <ContentToast toasts={toasts} onDismiss={dismiss} />
    </div>
  );
}
