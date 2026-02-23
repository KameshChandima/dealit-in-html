"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  bulkDeletePages,
  bulkUpdatePageStatus,
  deletePage,
  duplicatePage,
  fetchPages,
  updatePage,
} from "@/components/admin/content/api";
import { ContentPageHeader } from "@/components/admin/content/ContentPageHeader";
import { ContentStatusBadge } from "@/components/admin/content/ContentStatusBadge";
import { ContentSubnav } from "@/components/admin/content/ContentSubnav";
import { ContentTable } from "@/components/admin/content/ContentTable";
import { ContentToast } from "@/components/admin/content/ContentToast";
import { useContentToasts } from "@/components/admin/content/useContentToasts";
import { Input, Select } from "@/components/admin/settings/SettingsForm";
import type { Page } from "@/components/admin/content/types";
import { formatDateTime } from "@/components/admin/content/utils";

export default function ContentPagesManagementPage() {
  const { toasts, addToast, dismiss } = useContentToasts();
  const [rows, setRows] = useState<Page[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");
  const [author, setAuthor] = useState("All");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [sortBy, setSortBy] = useState("updatedAt");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("desc");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchPages(
        { search, status, author, dateFrom: dateFrom || undefined, dateTo: dateTo || undefined },
        { page, limit, sortBy, sortDirection },
      );
      setRows(data.rows);
      setTotalPages(data.totalPages);
      setTotal(data.total);
      setSelectedIds((prev) => prev.filter((id) => data.rows.some((row) => row.id === id)));
    } finally {
      setLoading(false);
    }
  }, [search, status, author, dateFrom, dateTo, page, limit, sortBy, sortDirection]);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <div>
      <ContentPageHeader
        title="Static Pages"
        subtitle="Manage static pages with search, filters, bulk actions, and publishing controls."
        actions={<Link href="/admin/content/pages/create" className="rounded-lg bg-cyan-400 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-cyan-300">Add New Page</Link>}
      />
      <ContentSubnav />

      <section className="mb-4 grid gap-3 md:grid-cols-4">
        <label className="text-sm text-slate-300">Search
          <Input value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} placeholder="Search title or slug" />
        </label>
        <label className="text-sm text-slate-300">Status
          <Select value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }}><option>All</option><option>Published</option><option>Draft</option><option>Scheduled</option></Select>
        </label>
        <label className="text-sm text-slate-300">Author
          <Select value={author} onChange={(event) => { setAuthor(event.target.value); setPage(1); }}><option>All</option><option>Content Admin</option><option>Marketing Ops</option><option>Legal Team</option></Select>
        </label>
        <label className="text-sm text-slate-300">Page Size
          <Select value={String(limit)} onChange={(event) => setLimit(Number(event.target.value))}><option value="10">10</option><option value="20">20</option><option value="50">50</option></Select>
        </label>
        <label className="text-sm text-slate-300">Date From
          <Input type="date" value={dateFrom} onChange={(event) => setDateFrom(event.target.value)} />
        </label>
        <label className="text-sm text-slate-300">Date To
          <Input type="date" value={dateTo} onChange={(event) => setDateTo(event.target.value)} />
        </label>
        <label className="text-sm text-slate-300">Sort By
          <Select value={sortBy} onChange={(event) => setSortBy(event.target.value)}><option value="title">Title</option><option value="updatedAt">Date</option><option value="status">Status</option></Select>
        </label>
        <label className="text-sm text-slate-300">Direction
          <Select value={sortDirection} onChange={(event) => setSortDirection(event.target.value as "asc" | "desc")}><option value="asc">Ascending</option><option value="desc">Descending</option></Select>
        </label>
      </section>

      <section className="mb-3 flex flex-wrap gap-2">
        <button className="rounded-md border border-white/15 px-3 py-2 text-xs hover:bg-white/10" onClick={async () => { await bulkUpdatePageStatus(selectedIds, "Published"); addToast("success", "Bulk published selected pages"); await load(); }}>Bulk Publish</button>
        <button className="rounded-md border border-white/15 px-3 py-2 text-xs hover:bg-white/10" onClick={async () => { await bulkUpdatePageStatus(selectedIds, "Draft"); addToast("success", "Bulk unpublished selected pages"); await load(); }}>Bulk Unpublish</button>
        <button className="rounded-md border border-white/15 px-3 py-2 text-xs hover:bg-white/10" onClick={async () => { await bulkUpdatePageStatus(selectedIds, "Scheduled"); addToast("success", "Bulk changed to scheduled"); await load(); }}>Bulk Change Status</button>
        <button className="rounded-md border border-rose-500/40 px-3 py-2 text-xs text-rose-200 hover:bg-rose-500/15" onClick={async () => { await bulkDeletePages(selectedIds); addToast("success", "Bulk delete completed"); await load(); }}>Bulk Delete</button>
      </section>

      {loading ? (
        <div className="rounded-xl border border-white/10 bg-[#0f1729] p-5 text-slate-300">Loading pages...</div>
      ) : (
        <ContentTable
          rows={rows}
          selectable
          selectedIds={selectedIds}
          onToggleSelect={(id) => setSelectedIds((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id])}
          onToggleAll={(checked) => setSelectedIds(checked ? rows.map((row) => row.id) : [])}
          columns={[
            { key: "title", title: "Page Title", render: (row) => <div><p className="font-medium text-white">{row.title}</p>{row.specialPage && <span className="rounded-full border border-cyan-500/40 px-2 py-0.5 text-[10px] text-cyan-200">Special</span>}</div> },
            { key: "slug", title: "URL Slug", render: (row) => <span className="text-slate-300">/{row.slug}</span> },
            { key: "status", title: "Status", render: (row) => <ContentStatusBadge status={row.status} /> },
            { key: "updatedAt", title: "Last Modified", render: (row) => <span className="text-slate-300">{formatDateTime(row.updatedAt)}</span> },
            { key: "author", title: "Author", render: (row) => <span className="text-slate-300">{row.author}</span> },
            {
              key: "actions",
              title: "Actions",
              render: (row) => (
                <div className="flex flex-wrap gap-2">
                  <a href={`/${row.slug}`} target="_blank" rel="noreferrer" className="rounded-md border border-white/20 px-2 py-1 text-xs hover:bg-white/10">View</a>
                  <Link href={`/admin/content/pages/${row.id}`} className="rounded-md border border-white/20 px-2 py-1 text-xs hover:bg-white/10">Detail</Link>
                  <Link href={`/admin/content/pages/${row.id}/edit`} className="rounded-md border border-white/20 px-2 py-1 text-xs hover:bg-white/10">Edit</Link>
                  <button className="rounded-md border border-cyan-500/40 px-2 py-1 text-xs text-cyan-200 hover:bg-cyan-500/15" onClick={async () => { await duplicatePage(row.id); addToast("success", "Page duplicated"); await load(); }}>Duplicate</button>
                  {row.status === "Draft" && <button className="rounded-md border border-amber-500/40 px-2 py-1 text-xs text-amber-200 hover:bg-amber-500/15" onClick={async () => { await updatePage(row.id, { ...row, status: "Scheduled" }); addToast("success", "Page scheduled"); await load(); }}>Schedule</button>}
                  <button className="rounded-md border border-white/20 px-2 py-1 text-xs hover:bg-white/10" onClick={async () => { await updatePage(row.id, { ...row, status: row.status === "Published" ? "Draft" : "Published" }); addToast("success", row.status === "Published" ? "Unpublished" : "Published"); await load(); }}>{row.status === "Published" ? "Unpublish" : "Publish"}</button>
                  <button className="rounded-md border border-rose-500/40 px-2 py-1 text-xs text-rose-200 hover:bg-rose-500/15" onClick={async () => { await deletePage(row.id); addToast("success", "Page deleted"); await load(); }}>Delete</button>
                </div>
              ),
            },
          ]}
        />
      )}

      <div className="mt-3 flex items-center justify-between text-sm text-slate-300">
        <p>{total} total pages</p>
        <div className="flex gap-2">
          <button className="rounded-md border border-white/15 px-3 py-1 hover:bg-white/10 disabled:opacity-40" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Previous</button>
          <span>Page {page} / {totalPages}</span>
          <button className="rounded-md border border-white/15 px-3 py-1 hover:bg-white/10 disabled:opacity-40" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>Next</button>
        </div>
      </div>

      <ContentToast toasts={toasts} onDismiss={dismiss} />
    </div>
  );
}
