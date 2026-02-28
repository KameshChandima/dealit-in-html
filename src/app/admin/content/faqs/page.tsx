"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import useSWR from "swr";
import { bulkUpdateFaqStatus, deleteFaq, fetchFaqs, reorderFaqs } from "@/components/admin/content/api";
import { ContentPageHeader } from "@/components/admin/content/ContentPageHeader";
import { ContentStatusBadge } from "@/components/admin/content/ContentStatusBadge";
import { ContentSubnav } from "@/components/admin/content/ContentSubnav";
import { ContentTable } from "@/components/admin/content/ContentTable";
import { ContentToast } from "@/components/admin/content/ContentToast";
import { FaqReorderList } from "@/components/admin/content/FaqReorderList";
import { useContentToasts } from "@/components/admin/content/useContentToasts";
import { Modal } from "@/components/admin/settings/Modal";
import { Input, Select } from "@/components/admin/settings/SettingsForm";
import { formatDateTime } from "@/components/admin/content/utils";

export default function FaqsPage() {
  const { toasts, addToast, dismiss } = useContentToasts();
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");
  const [category, setCategory] = useState("All");
  const [page, setPage] = useState(1);
  const [categoryModal, setCategoryModal] = useState(false);
  const [newCategory, setNewCategory] = useState("");
  const [customCategories, setCustomCategories] = useState<string[]>([]);

  const { data, isLoading, mutate } = useSWR(["faqs", search, status, category, page], () =>
    fetchFaqs({ search, status, category }, { page, limit: 10, sortBy: "order", sortDirection: "asc" }),
  );

  const rows = useMemo(() => data?.rows ?? [], [data?.rows]);
  const total = data?.total ?? 0;
  const totalPages = data?.totalPages ?? 1;

  const categories = useMemo(() => Array.from(new Set([...customCategories, ...rows.map((x) => x.category)])), [customCategories, rows]);
  const mostViewed = useMemo(() => [...rows].sort((a, b) => b.viewCount - a.viewCount)[0], [rows]);

  return (
    <div>
      <ContentPageHeader title="FAQs Management" subtitle="Search, filter, reorder, and bulk manage FAQs by categories." actions={<Link href="/admin/content/faqs/create" className="rounded-lg bg-cyan-400 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-cyan-300">Add New FAQ</Link>} />
      <ContentSubnav />

      <section className="mb-4 grid gap-3 md:grid-cols-4">
        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-3"><p className="text-xs text-slate-400">Total FAQs</p><p className="text-white">{total}</p></article>
        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-3"><p className="text-xs text-slate-400">Published / Draft</p><p className="text-white">{rows.filter((x) => x.status === "Published").length} / {rows.filter((x) => x.status === "Draft").length}</p></article>
        <article className="rounded-xl border border-white/10 bg-[#0f1729] p-3"><p className="text-xs text-slate-400">Most Viewed FAQ</p><p className="text-white text-sm">{mostViewed?.question ?? "-"}</p></article>
      </section>

      <section className="mb-4 grid gap-3 md:grid-cols-4">
        <label className="text-sm text-slate-300">Search question<Input value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} /></label>
        <label className="text-sm text-slate-300">Category<Select value={category} onChange={(event) => { setCategory(event.target.value); setPage(1); }}><option>All</option>{categories.map((item) => <option key={item}>{item}</option>)}</Select></label>
        <label className="text-sm text-slate-300">Status<Select value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }}><option>All</option><option>Published</option><option>Draft</option></Select></label>
        <div className="flex items-end"><button className="rounded-lg border border-cyan-500/40 px-3 py-2 text-sm text-cyan-200 hover:bg-cyan-500/15" onClick={() => setCategoryModal(true)}>Add New Category</button></div>
      </section>

      <section className="mb-3 flex flex-wrap gap-2">
        <button className="rounded-md border border-white/15 px-3 py-2 text-xs hover:bg-white/10" onClick={async () => { await bulkUpdateFaqStatus(selectedIds, "Published"); addToast("success", "Bulk publish done"); await mutate(); }}>Bulk Publish</button>
        <button className="rounded-md border border-white/15 px-3 py-2 text-xs hover:bg-white/10" onClick={async () => { await bulkUpdateFaqStatus(selectedIds, "Draft"); addToast("success", "Bulk unpublish done"); await mutate(); }}>Bulk Unpublish</button>
        <button className="rounded-md border border-rose-500/40 px-3 py-2 text-xs text-rose-200 hover:bg-rose-500/15" onClick={async () => { await Promise.all(selectedIds.map((id) => deleteFaq(id))); addToast("success", "Bulk delete done"); await mutate(); }}>Bulk Delete</button>
      </section>

      {isLoading ? <div className="rounded-xl border border-white/10 bg-[#0f1729] p-4 text-slate-300">Loading FAQs...</div> : (
        <ContentTable
          rows={rows}
          selectable
          selectedIds={selectedIds}
          onToggleSelect={(id) => setSelectedIds((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id])}
          onToggleAll={(checked) => setSelectedIds(checked ? rows.map((row) => row.id) : [])}
          columns={[
            { key: "question", title: "Question", render: (row) => <p className="text-slate-200">{row.question}</p> },
            { key: "category", title: "Category", render: (row) => <span className="text-slate-300">{row.category}</span> },
            { key: "views", title: "Views", render: (row) => <span className="text-slate-300">{row.viewCount}</span> },
            { key: "status", title: "Status", render: (row) => <ContentStatusBadge status={row.status} /> },
            { key: "order", title: "Order", render: (row) => <span className="text-slate-300">{row.order}</span> },
            { key: "updatedAt", title: "Last Modified", render: (row) => <span className="text-slate-300">{formatDateTime(row.updatedAt)}</span> },
            { key: "actions", title: "Actions", render: (row) => <div className="flex flex-wrap gap-2"><button className="rounded-md border border-white/20 px-2 py-1 text-xs hover:bg-white/10">View</button><Link href={`/admin/content/faqs/${row.id}/edit`} className="rounded-md border border-white/20 px-2 py-1 text-xs hover:bg-white/10">Edit</Link><button className="rounded-md border border-cyan-500/40 px-2 py-1 text-xs text-cyan-200 hover:bg-cyan-500/15" onClick={async () => { await bulkUpdateFaqStatus([row.id], row.status === "Published" ? "Draft" : "Published"); await mutate(); }}>{row.status === "Published" ? "Unpublish" : "Publish"}</button><button className="rounded-md border border-rose-500/40 px-2 py-1 text-xs text-rose-200 hover:bg-rose-500/15" onClick={async () => { await deleteFaq(row.id); await mutate(); }}>Delete</button></div> },
          ]}
        />
      )}

      <div className="mt-3 flex items-center justify-between text-sm text-slate-300">
        <p>{total} total FAQs</p>
        <div className="flex gap-2"><button className="rounded-md border border-white/15 px-3 py-1 hover:bg-white/10 disabled:opacity-40" disabled={page <= 1} onClick={() => setPage((x) => x - 1)}>Previous</button><span>Page {page}/{totalPages}</span><button className="rounded-md border border-white/15 px-3 py-1 hover:bg-white/10 disabled:opacity-40" disabled={page >= totalPages} onClick={() => setPage((x) => x + 1)}>Next</button></div>
      </div>

      <section className="mt-5">
        <FaqReorderList rows={rows} onSaveAction={async (ids) => { await reorderFaqs(ids); addToast("success", "FAQ order saved"); await mutate(); }} />
      </section>

      <Modal open={categoryModal} title="Add FAQ Category" onCloseAction={() => setCategoryModal(false)}>
        <div className="space-y-3">
          <Input value={newCategory} onChange={(event) => setNewCategory(event.target.value)} placeholder="Category name" />
          <button className="rounded-lg bg-cyan-400 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-cyan-300" onClick={() => { if (!newCategory.trim()) return; setCustomCategories((prev) => Array.from(new Set([...prev, newCategory.trim()]))); setNewCategory(""); setCategoryModal(false); addToast("success", "Category added"); }}>Save Category</button>
        </div>
      </Modal>

      <ContentToast toasts={toasts} onDismiss={dismiss} />
    </div>
  );
}
