"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import useSWR from "swr";
import { bulkSetBannerStatus, deleteBanner, fetchBanners, upsertBanner } from "@/components/admin/content/api";
import { ContentPageHeader } from "@/components/admin/content/ContentPageHeader";
import { ContentStatusBadge } from "@/components/admin/content/ContentStatusBadge";
import { ContentSubnav } from "@/components/admin/content/ContentSubnav";
import { ContentTable } from "@/components/admin/content/ContentTable";
import { ContentToast } from "@/components/admin/content/ContentToast";
import { useContentToasts } from "@/components/admin/content/useContentToasts";
import { Input, Select } from "@/components/admin/settings/SettingsForm";
import { calculateCtr, formatDateTime } from "@/components/admin/content/utils";

export default function BannersPage() {
  const { toasts, dismiss } = useContentToasts();
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");
  const [location, setLocation] = useState("All");

  const { data, isLoading, mutate } = useSWR(["banners", page, search, status, location], () =>
    fetchBanners({ search, status, location }, { page, limit: 10, sortBy: "startDate", sortDirection: "desc" }),
  );

  const rows = useMemo(() => data?.rows ?? [], [data?.rows]);
  const totalPages = data?.totalPages ?? 1;

  const stats = useMemo(() => ({
    active: rows.filter((x) => x.status === "Active").length,
    clicks: rows.reduce((sum, x) => sum + x.clicks, 0),
    ctr: calculateCtr(rows.reduce((sum, x) => sum + x.clicks, 0), rows.reduce((sum, x) => sum + x.views, 0)),
  }), [rows]);

  return (
    <div>
      <ContentPageHeader title="Promotional Banners" subtitle="Manage banner assets, scheduling, targeting, and click performance." actions={<Link href="/admin/content/banners/create" className="rounded-lg bg-cyan-400 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-cyan-300">Add New Banner</Link>} />
      <ContentSubnav />

      <section className="mb-4 grid gap-3 md:grid-cols-3">
        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-3"><p className="text-xs text-slate-400">Active Banners</p><p className="text-white">{stats.active}</p></article>
        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-3"><p className="text-xs text-slate-400">Total Clicks</p><p className="text-white">{stats.clicks}</p></article>
        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-3"><p className="text-xs text-slate-400">CTR</p><p className="text-white">{stats.ctr.toFixed(2)}%</p></article>
      </section>

      <section className="mb-4 grid gap-3 md:grid-cols-3">
        <label className="text-sm text-slate-300">Search by title<Input value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} /></label>
        <label className="text-sm text-slate-300">Status<Select value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }}><option>All</option><option>Active</option><option>Inactive</option><option>Scheduled</option><option>Draft</option></Select></label>
        <label className="text-sm text-slate-300">Display location<Select value={location} onChange={(event) => { setLocation(event.target.value); setPage(1); }}><option>All</option><option>Homepage Hero</option><option>Homepage Sidebar</option><option>Category Pages</option><option>Search Results</option><option>Auction Detail Page</option><option>Custom Page</option></Select></label>
      </section>

      <section className="mb-3 flex gap-2">
        <button className="rounded-md border border-white/15 px-3 py-2 text-xs hover:bg-white/10" onClick={async () => { await bulkSetBannerStatus(selectedIds, "Active"); await mutate(); }}>Bulk activate</button>
        <button className="rounded-md border border-white/15 px-3 py-2 text-xs hover:bg-white/10" onClick={async () => { await bulkSetBannerStatus(selectedIds, "Inactive"); await mutate(); }}>Bulk deactivate</button>
        <button className="rounded-md border border-rose-500/40 px-3 py-2 text-xs text-rose-200 hover:bg-rose-500/15" onClick={async () => { await Promise.all(selectedIds.map((id) => deleteBanner(id))); await mutate(); }}>Bulk delete</button>
      </section>

      {isLoading ? <div className="rounded-xl border border-white/10 bg-[#0f1729] p-4 text-slate-300">Loading banners...</div> : (
        <ContentTable
          rows={rows}
          selectable
          selectedIds={selectedIds}
          onToggleSelect={(id) => setSelectedIds((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id])}
          onToggleAll={(checked) => setSelectedIds(checked ? rows.map((x) => x.id) : [])}
          columns={[
            { key: "title", title: "Banner Title", render: (row) => <p className="text-slate-200">{row.title}</p> },
            {
              key: "image",
              title: "Image",
              render: (row) => (
                <Image
                  src={row.imageUrl}
                  alt={row.altText}
                  width={80}
                  height={48}
                  className="h-12 w-20 rounded object-cover"
                  priority={false}
                  loading="lazy"
                />
              ),
            },
            { key: "location", title: "Display Location", render: (row) => <span className="text-slate-300">{row.displayLocation}</span> },
            { key: "status", title: "Status", render: (row) => <ContentStatusBadge status={row.status} /> },
            { key: "start", title: "Start Date", render: (row) => <span className="text-slate-300">{formatDateTime(row.startDate)}</span> },
            { key: "end", title: "End Date", render: (row) => <span className="text-slate-300">{row.endDate ? formatDateTime(row.endDate) : "-"}</span> },
            { key: "actions", title: "Actions", render: (row) => <div className="flex flex-wrap gap-2"><button className="rounded-md border border-white/20 px-2 py-1 text-xs hover:bg-white/10">Preview</button><Link href={`/admin/content/banners/${row.id}/edit`} className="rounded-md border border-white/20 px-2 py-1 text-xs hover:bg-white/10">Edit</Link><button className="rounded-md border border-cyan-500/40 px-2 py-1 text-xs text-cyan-200 hover:bg-cyan-500/15" onClick={async () => { await upsertBanner({ ...row, id: "", title: `${row.title} Copy`, status: "Draft" }); await mutate(); }}>Duplicate</button><button className="rounded-md border border-white/20 px-2 py-1 text-xs hover:bg-white/10" onClick={async () => { await bulkSetBannerStatus([row.id], row.status === "Active" ? "Inactive" : "Active"); await mutate(); }}>{row.status === "Active" ? "Deactivate" : "Activate"}</button><button className="rounded-md border border-rose-500/40 px-2 py-1 text-xs text-rose-200 hover:bg-rose-500/15" onClick={async () => { await deleteBanner(row.id); await mutate(); }}>Delete</button></div> },
          ]}
        />
      )}

      <div className="mt-3 flex justify-end gap-2"><button className="rounded-md border border-white/15 px-3 py-1 hover:bg-white/10 disabled:opacity-40" disabled={page <= 1} onClick={() => setPage((x) => x - 1)}>Previous</button><span className="text-sm text-slate-300">Page {page}/{totalPages}</span><button className="rounded-md border border-white/15 px-3 py-1 hover:bg-white/10 disabled:opacity-40" disabled={page >= totalPages} onClick={() => setPage((x) => x + 1)}>Next</button></div>

      <ContentToast toasts={toasts} onDismiss={dismiss} />
    </div>
  );
}
