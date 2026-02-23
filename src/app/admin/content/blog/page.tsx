"use client";

import Link from "next/link";
import { useState } from "react";
import useSWR from "swr";
import { deleteBlog, fetchBlog, upsertBlog } from "@/components/admin/content/api";
import { ContentPageHeader } from "@/components/admin/content/ContentPageHeader";
import { ContentStatusBadge } from "@/components/admin/content/ContentStatusBadge";
import { ContentSubnav } from "@/components/admin/content/ContentSubnav";
import { ContentTable } from "@/components/admin/content/ContentTable";
import { ContentToast } from "@/components/admin/content/ContentToast";
import { useContentToasts } from "@/components/admin/content/useContentToasts";
import { Input, Select } from "@/components/admin/settings/SettingsForm";
import { formatDateTime } from "@/components/admin/content/utils";

export default function BlogManagementPage() {
  const { toasts, dismiss } = useContentToasts();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");

  const { data, isLoading, mutate } = useSWR(["blog", search, status], () =>
    fetchBlog({ search, status }, { page: 1, limit: 50, sortBy: "updatedAt", sortDirection: "desc" }),
  );

  const rows = data?.rows ?? [];

  return (
    <div>
      <ContentPageHeader title="Blog Management" subtitle="Manage blog posts, publishing status, and SEO-friendly article slugs." actions={<Link href="/admin/content/blog/create" className="rounded-lg bg-cyan-400 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-cyan-300">Create Blog Post</Link>} />
      <ContentSubnav />

      <section className="mb-4 grid gap-3 md:grid-cols-2">
        <label className="text-sm text-slate-300">Search by title or slug<Input value={search} onChange={(event) => setSearch(event.target.value)} /></label>
        <label className="text-sm text-slate-300">Status<Select value={status} onChange={(event) => setStatus(event.target.value)}><option>All</option><option>Published</option><option>Draft</option><option>Scheduled</option></Select></label>
      </section>

      {isLoading ? <div className="rounded-xl border border-white/10 bg-[#0f1729] p-4 text-slate-300">Loading blog posts...</div> : (
        <ContentTable
          rows={rows}
          columns={[
            { key: "title", title: "Title", render: (row) => <p className="text-slate-200">{row.title}</p> },
            { key: "slug", title: "Slug", render: (row) => <span className="text-slate-300">/{row.slug}</span> },
            { key: "status", title: "Status", render: (row) => <ContentStatusBadge status={row.status} /> },
            { key: "author", title: "Author", render: (row) => <span className="text-slate-300">{row.author}</span> },
            { key: "date", title: "Last Modified", render: (row) => <span className="text-slate-300">{formatDateTime(row.updatedAt)}</span> },
            { key: "actions", title: "Actions", render: (row) => <div className="flex gap-2"><Link href={`/admin/content/blog/${row.id}/edit`} className="rounded-md border border-white/20 px-2 py-1 text-xs hover:bg-white/10">Edit</Link><button className="rounded-md border border-cyan-500/40 px-2 py-1 text-xs text-cyan-200 hover:bg-cyan-500/15" onClick={async () => { await upsertBlog({ ...row, id: "", title: `${row.title} Copy`, status: "Draft" }); await mutate(); }}>Duplicate</button><button className="rounded-md border border-rose-500/40 px-2 py-1 text-xs text-rose-200 hover:bg-rose-500/15" onClick={async () => { await deleteBlog(row.id); await mutate(); }}>Delete</button></div> },
          ]}
        />
      )}
      <ContentToast toasts={toasts} onDismiss={dismiss} />
    </div>
  );
}
