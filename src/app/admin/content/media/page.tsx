"use client";

import Image from "next/image";
import { useState } from "react";
import useSWR from "swr";
import { bulkDeleteMedia, deleteMedia, fetchMedia, mediaStats, updateMedia, uploadMedia } from "@/components/admin/content/api";
import { ContentPageHeader } from "@/components/admin/content/ContentPageHeader";
import { ContentSubnav } from "@/components/admin/content/ContentSubnav";
import { ContentToast } from "@/components/admin/content/ContentToast";
import { FileUpload } from "@/components/admin/content/FileUpload";
import { MediaLibrary } from "@/components/admin/content/MediaLibrary";
import { useContentToasts } from "@/components/admin/content/useContentToasts";
import { formatFileSize } from "@/components/admin/content/utils";
import { Modal } from "@/components/admin/settings/Modal";
import { Input, Select, TextArea } from "@/components/admin/settings/SettingsForm";
import type { MediaFile } from "@/components/admin/content/types";

const BLUR_DATA_URL =
  "data:image/gif;base64,R0lGODlhAQABAAAAACwAAAAAAQABAAA=";

export default function MediaLibraryPage() {
  const { toasts, addToast, dismiss } = useContentToasts();
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [search, setSearch] = useState("");
  const [type, setType] = useState("All");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [editModal, setEditModal] = useState<MediaFile | null>(null);

  const { data: listData, isLoading, mutate } = useSWR(["media", search, type, dateFrom, dateTo], () =>
    fetchMedia({ search, category: type, dateFrom: dateFrom || undefined, dateTo: dateTo || undefined }, { page: 1, limit: 200, sortBy: "uploadDate", sortDirection: "desc" }),
  );
  const { data: stats } = useSWR("media-stats", mediaStats);

  const rows = listData?.rows ?? [];
  const mediaStatsData = stats ?? { total: 0, storageUsed: 0, storageLimit: 1 };

  return (
    <div>
      <ContentPageHeader title="Media Library" subtitle="Upload, organize, preview, and bulk-manage all content assets." />
      <ContentSubnav />

      <section className="mb-4 grid gap-3 md:grid-cols-3">
        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-3"><p className="text-xs text-slate-400">Total files</p><p className="text-white">{mediaStatsData.total}</p></article>
        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-3"><p className="text-xs text-slate-400">Total storage used</p><p className="text-white">{formatFileSize(mediaStatsData.storageUsed)}</p></article>
        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-3"><p className="text-xs text-slate-400">Storage limit</p><p className="text-white">{formatFileSize(mediaStatsData.storageLimit)}</p></article>
      </section>

      <section className="mb-4 grid gap-3 md:grid-cols-4">
        <label className="text-sm text-slate-300">Search by file name<Input value={search} onChange={(event) => setSearch(event.target.value)} /></label>
        <label className="text-sm text-slate-300">File type<Select value={type} onChange={(event) => setType(event.target.value)}><option>All</option><option>Image</option><option>Video</option><option>Document</option></Select></label>
        <label className="text-sm text-slate-300">Date from<Input type="date" value={dateFrom} onChange={(event) => setDateFrom(event.target.value)} /></label>
        <label className="text-sm text-slate-300">Date to<Input type="date" value={dateTo} onChange={(event) => setDateTo(event.target.value)} /></label>
      </section>

      <section className="mb-4">
        <FileUpload
          label="Upload Media"
          onUploadedAction={async (files) => {
            await uploadMedia(files.map((file) => ({ name: file.name, type: file.type, size: file.size, url: URL.createObjectURL(file) })));
            addToast("success", `${files.length} file(s) uploaded`);
            await mutate();
          }}
        />
      </section>

      <section className="mb-3 flex gap-2">
        <button className="rounded-md border border-rose-500/40 px-3 py-2 text-xs text-rose-200 hover:bg-rose-500/15" onClick={async () => { await bulkDeleteMedia(selectedIds); addToast("success", "Selected files deleted"); setSelectedIds([]); await mutate(); }}>Bulk Delete</button>
        <button className="rounded-md border border-cyan-500/40 px-3 py-2 text-xs text-cyan-200 hover:bg-cyan-500/15" onClick={() => addToast("info", "Download selected (zip) is mocked in this demo")}>Download Selected (zip)</button>
      </section>

      {isLoading ? <div className="rounded-xl border border-white/10 bg-[#0f1729] p-4 text-slate-300">Loading media...</div> : (
        <MediaLibrary
          files={rows}
          selectedIds={selectedIds}
          onToggleSelectAction={(id) => setSelectedIds((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id])}
          onDeleteAction={async (id) => { await deleteMedia(id); addToast("success", "Media deleted"); await mutate(); }}
          onEditAction={(file) => setEditModal(file)}
        />
      )}

      <Modal open={Boolean(editModal)} title="Media Details" onCloseAction={() => setEditModal(null)}>
        {editModal && (
          <div className="space-y-3">
            {editModal.type === "Image" ? (
              <Image
                src={editModal.url}
                alt={editModal.name}
                width={960}
                height={320}
                className="h-40 w-full rounded-lg object-cover"
                priority={false}
                loading="lazy"
                placeholder="blur"
                blurDataURL={BLUR_DATA_URL}
              />
            ) : <div className="rounded-lg border border-white/10 bg-white/5 p-3 text-sm text-slate-300">{editModal.type} preview</div>}
            <Input value={editModal.name} onChange={(event) => setEditModal((prev) => prev ? { ...prev, name: event.target.value } : prev)} />
            <TextArea rows={3} value={editModal.description ?? ""} onChange={(event) => setEditModal((prev) => prev ? { ...prev, description: event.target.value } : prev)} />
            <div className="rounded-lg border border-white/10 bg-white/5 p-3 text-xs text-slate-300">
              <p>Size: {formatFileSize(editModal.size)}</p>
              <p>Dimensions: {editModal.dimensions ?? "-"}</p>
              <p>Upload Date: {new Date(editModal.uploadDate).toLocaleString()}</p>
              <p>URL: {editModal.url}</p>
            </div>
            <div className="flex gap-2">
              <button className="rounded-lg bg-cyan-400 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-cyan-300" onClick={async () => { await updateMedia(editModal.id, { name: editModal.name, description: editModal.description }); addToast("success", "Media updated"); setEditModal(null); await mutate(); }}>Save</button>
              <button className="rounded-lg border border-white/15 px-4 py-2 text-sm hover:bg-white/10" onClick={() => navigator.clipboard.writeText(editModal.url)}>Copy URL</button>
              <a href={editModal.url} download={editModal.name} className="rounded-lg border border-white/15 px-4 py-2 text-sm hover:bg-white/10">Download</a>
              <button className="rounded-lg border border-rose-500/40 px-4 py-2 text-sm text-rose-200 hover:bg-rose-500/15" onClick={async () => { await deleteMedia(editModal.id); addToast("success", "Media deleted"); setEditModal(null); await mutate(); }}>Delete</button>
            </div>
          </div>
        )}
      </Modal>

      <ContentToast toasts={toasts} onDismiss={dismiss} />
    </div>
  );
}
