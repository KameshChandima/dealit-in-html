"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import useSWR from "swr";
import {
  deleteEmailTemplate,
  duplicateEmailTemplate,
  fetchEmailTemplates,
  updateEmailTemplate,
} from "@/components/admin/content/api";
import { ContentPageHeader } from "@/components/admin/content/ContentPageHeader";
import { ContentStatusBadge } from "@/components/admin/content/ContentStatusBadge";
import { ContentSubnav } from "@/components/admin/content/ContentSubnav";
import { ContentTable } from "@/components/admin/content/ContentTable";
import { ContentToast } from "@/components/admin/content/ContentToast";
import { useContentToasts } from "@/components/admin/content/useContentToasts";
import { Input, Select } from "@/components/admin/settings/SettingsForm";
import { formatDateTime } from "@/components/admin/content/utils";

export default function EmailTemplatesPage() {
  const { toasts, addToast, dismiss } = useContentToasts();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [status, setStatus] = useState("All");

  const { data, isLoading, mutate } = useSWR(["emails", search, category, status], () =>
    fetchEmailTemplates({ search, category, status }, { page: 1, limit: 50, sortBy: "updatedAt", sortDirection: "desc" }),
  );

  const rows = useMemo(() => data?.rows ?? [], [data?.rows]);
  const categories = useMemo(() => Array.from(new Set(rows.map((x) => x.category))), [rows]);

  return (
    <div>
      <ContentPageHeader title="Email Templates" subtitle="Manage transactional and notification email templates with variable support." />
      <ContentSubnav />

      <section className="mb-4 grid gap-3 md:grid-cols-3">
        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-3"><p className="text-xs text-slate-400">Total templates</p><p className="text-white">{rows.length}</p></article>
        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-3"><p className="text-xs text-slate-400">Active templates</p><p className="text-white">{rows.filter((x) => x.status === "Active").length}</p></article>
      </section>

      <section className="mb-4 grid gap-3 md:grid-cols-3">
        <label className="text-sm text-slate-300">Search by name or subject<Input value={search} onChange={(event) => setSearch(event.target.value)} /></label>
        <label className="text-sm text-slate-300">Category<Select value={category} onChange={(event) => setCategory(event.target.value)}><option>All</option>{categories.map((x) => <option key={x}>{x}</option>)}</Select></label>
        <label className="text-sm text-slate-300">Status<Select value={status} onChange={(event) => setStatus(event.target.value)}><option>All</option><option>Active</option><option>Inactive</option></Select></label>
      </section>

      {isLoading ? <div className="rounded-xl border border-white/10 bg-[#0f1729] p-4 text-slate-300">Loading templates...</div> : (
        <ContentTable
          rows={rows}
          columns={[
            { key: "name", title: "Template Name", render: (row) => <p className="text-slate-200">{row.name}</p> },
            { key: "subject", title: "Subject", render: (row) => <span className="text-slate-300">{row.subject}</span> },
            { key: "category", title: "Category", render: (row) => <span className="text-slate-300">{row.category}</span> },
            { key: "status", title: "Status", render: (row) => <ContentStatusBadge status={row.status} /> },
            { key: "date", title: "Last Modified", render: (row) => <span className="text-slate-300">{formatDateTime(row.updatedAt)}</span> },
            { key: "actions", title: "Actions", render: (row) => <div className="flex flex-wrap gap-2"><Link href={`/admin/content/emails/${row.id}/edit`} className="rounded-md border border-white/20 px-2 py-1 text-xs hover:bg-white/10">Edit</Link><button className="rounded-md border border-cyan-500/40 px-2 py-1 text-xs text-cyan-200 hover:bg-cyan-500/15" onClick={async () => { await duplicateEmailTemplate(row.id); addToast("success", "Template duplicated"); await mutate(); }}>Duplicate</button><button className="rounded-md border border-white/20 px-2 py-1 text-xs hover:bg-white/10" onClick={async () => { await updateEmailTemplate(row.id, { ...row, status: row.status === "Active" ? "Inactive" : "Active" }); await mutate(); }}>{row.status === "Active" ? "Disable" : "Enable"}</button><button className="rounded-md border border-cyan-500/40 px-2 py-1 text-xs text-cyan-200 hover:bg-cyan-500/15">Send Test</button><button className="rounded-md border border-rose-500/40 px-2 py-1 text-xs text-rose-200 hover:bg-rose-500/15" onClick={async () => { await deleteEmailTemplate(row.id); await mutate(); }}>Delete</button></div> },
          ]}
        />
      )}

      <ContentToast toasts={toasts} onDismiss={dismiss} />
    </div>
  );
}
