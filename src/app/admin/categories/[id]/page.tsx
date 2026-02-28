"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, Copy, Eye, ToggleLeft, ToggleRight, Trash2 } from "lucide-react";
import { ActionModal } from "@/components/admin/btx/ActionModal";
import { CategoryStatusBadge } from "@/components/admin/cim/StatusBadges";
import { DataTableSkeleton } from "@/components/admin/cim/DataTableSkeleton";
import { deleteCategories, duplicateCategory, fetchCategoryById, getAllCategories, getAllItems, setCategoryStatus } from "@/components/admin/cim/api";
import type { Category } from "@/components/admin/cim/types";
import { formatDateTime } from "@/components/admin/cim/utils";
import { Timeline } from "@/components/admin/btx/Timeline";
import { EmptyState } from "@/components/admin/users/EmptyState";
import { ToastStack } from "@/components/admin/users/Toast";
import { useToasts } from "@/components/admin/users/useToasts";

type Tab = "overview" | "items" | "subcategories" | "featured" | "settings";

const tabs: Array<{ id: Tab; label: string }> = [
  { id: "overview", label: "Overview" },
  { id: "items", label: "Items" },
  { id: "subcategories", label: "Subcategories" },
  { id: "featured", label: "Featured Items" },
  { id: "settings", label: "Settings" },
];

export default function CategoryDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { toasts, addToast, dismiss } = useToasts();

  const [category, setCategory] = useState<Category | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>("overview");
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    fetchCategoryById(params.id)
      .then((res) => {
        if (!active) return;
        if (!res) {
          setError("Category not found");
          return;
        }
        setCategory(res);
      })
      .catch((err: unknown) => active && setError(err instanceof Error ? err.message : "Failed to load category"))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [params.id]);

  const allCategories = getAllCategories();
  const allItems = getAllItems();

  const children = useMemo(() => allCategories.filter((c) => c.parentId === category?.id), [allCategories, category?.id]);
  const categoryItems = useMemo(() => allItems.filter((i) => i.categoryId === category?.id), [allItems, category?.id]);
  const featuredItems = useMemo(() => categoryItems.filter((i) => i.isFeatured), [categoryItems]);
  const parent = category ? allCategories.find((c) => c.id === category.parentId) : undefined;

  async function toggleStatus() {
    if (!category) return;
    const next = category.status === "active" ? "inactive" : "active";
    await setCategoryStatus([category.id], next);
    const refreshed = await fetchCategoryById(category.id);
    if (refreshed) setCategory(refreshed);
    addToast("success", `Category ${next}`);
  }

  async function onDuplicate() {
    if (!category) return;
    const duplicated = await duplicateCategory(category.id);
    addToast("success", "Category duplicated");
    router.push(`/admin/categories/${duplicated.id}`);
  }

  async function onDelete() {
    if (!category) return;
    setDeleteLoading(true);
    try {
      await deleteCategories([category.id]);
      addToast("success", "Category deleted");
      router.push("/admin/categories");
    } finally {
      setDeleteLoading(false);
      setDeleteOpen(false);
    }
  }

  if (loading) return <DataTableSkeleton />;
  if (!category || error) return <EmptyState title="Category not found" description={error ?? "No record found"} actionLabel="Back" onAction={() => router.push("/admin/categories")} />;

  return (
    <div className="mx-auto max-w-7xl space-y-5">
      <ToastStack toasts={toasts} onDismissAction={dismiss} />
      <ActionModal open={deleteOpen} title="Delete Category" description="This action cannot be undone." confirmLabel="Delete" loading={deleteLoading} onCloseAction={() => setDeleteOpen(false)} onConfirmAction={onDelete} />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href="/admin/categories" className="inline-flex items-center gap-2 text-sm text-slate-300 hover:text-white"><ArrowLeft className="h-4 w-4" /> Back to categories</Link>
        <div className="flex flex-wrap gap-2">
          <Link href={`/admin/categories/${category.id}/edit`} className="rounded-lg border border-white/20 px-3 py-2 text-sm text-slate-200">Edit</Link>
          <button onClick={onDuplicate} className="rounded-lg border border-violet-500/30 bg-violet-500/10 px-3 py-2 text-sm text-violet-200"><Copy className="mr-1 inline h-4 w-4" /> Duplicate</button>
          <button onClick={toggleStatus} className="rounded-lg border border-cyan-500/30 bg-cyan-500/10 px-3 py-2 text-sm text-cyan-200">{category.status === "active" ? <ToggleRight className="mr-1 inline h-4 w-4" /> : <ToggleLeft className="mr-1 inline h-4 w-4" />} Toggle</button>
          <button onClick={() => setDeleteOpen(true)} className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-sm text-rose-200"><Trash2 className="mr-1 inline h-4 w-4" /> Delete</button>
          <Link href={`/admin/items?categoryId=${category.id}`} className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-200"><Eye className="mr-1 inline h-4 w-4" /> View Items</Link>
        </div>
      </div>

      <section className="rounded-2xl border border-white/10 bg-[#0c1426] p-5">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-semibold text-white">{category.name}</h1>
          <CategoryStatusBadge status={category.status} />
        </div>
        <p className="mt-1 text-sm text-slate-400">{category.slug}</p>
        <p className="mt-2 text-sm text-slate-300">{category.description || "No description"}</p>
      </section>

      <section className="rounded-2xl border border-white/10 bg-[#0c1426] p-4">
        <div className="mb-4 flex flex-wrap gap-2 border-b border-white/10 pb-3">
          {tabs.map((t) => <button key={t.id} onClick={() => setTab(t.id)} className={`rounded px-3 py-1.5 text-sm ${tab === t.id ? "bg-cyan-500/15 text-cyan-100" : "text-slate-300 hover:bg-white/10"}`}>{t.label}</button>)}
        </div>

        {tab === "overview" ? (
          <div className="grid gap-4 lg:grid-cols-2">
            <article className="rounded-lg border border-white/10 p-3 text-sm text-slate-300">
              <Info label="Slug" value={category.slug} />
              <Info label="Parent" value={parent?.name || "-"} />
              <Info label="Created" value={formatDateTime(category.createdAt)} />
              <Info label="Last modified" value={formatDateTime(category.updatedAt)} />
              <Info label="Total items" value={String(category.totalItems)} />
              <Info label="Active auctions" value={String(category.totalActiveAuctions)} />
              <Info label="Completed auctions" value={String(category.totalCompletedAuctions)} />
            </article>
            <article className="rounded-lg border border-white/10 p-3 text-sm text-slate-300">
              <p className="font-semibold text-white">Category Media</p>
              <div className="mt-2 flex gap-3">
                {category.image ? (
                  <Image
                    src={category.image.url}
                    alt={category.name}
                    width={96}
                    height={96}
                    className="h-24 w-24 rounded object-cover"
                    priority={false}
                    loading="lazy"
                  />
                ) : <div className="grid h-24 w-24 place-items-center rounded bg-white/5 text-xs text-slate-500">No image</div>}
                {category.icon ? (
                  <Image
                    src={category.icon.url}
                    alt={`${category.name} icon`}
                    width={96}
                    height={96}
                    className="h-24 w-24 rounded object-cover"
                    priority={false}
                    loading="lazy"
                  />
                ) : <div className="grid h-24 w-24 place-items-center rounded bg-white/5 text-xs text-slate-500">No icon</div>}
              </div>
              <p className="mt-3 font-semibold text-white">Most Popular Items</p>
              <ul className="mt-1 list-disc pl-5 text-slate-300">{category.mostPopularItems.map((item) => <li key={item}>{item}</li>)}</ul>
            </article>
          </div>
        ) : null}

        {tab === "items" ? <div className="space-y-2">{categoryItems.map((item) => <Link key={item.id} href={`/admin/items/${item.id}`} className="block rounded border border-white/10 bg-white/[0.02] px-3 py-2 text-sm text-slate-200 hover:bg-white/10">{item.title}</Link>)}</div> : null}

        {tab === "subcategories" ? <div className="space-y-2">{children.length ? children.map((child) => <Link key={child.id} href={`/admin/categories/${child.id}`} className="block rounded border border-white/10 bg-white/[0.02] px-3 py-2 text-sm text-slate-200 hover:bg-white/10">{child.name}</Link>) : <p className="text-sm text-slate-400">No subcategories</p>}</div> : null}

        {tab === "featured" ? <div className="space-y-2">{featuredItems.length ? featuredItems.map((item) => <Link key={item.id} href={`/admin/items/${item.id}`} className="block rounded border border-white/10 bg-white/[0.02] px-3 py-2 text-sm text-slate-200 hover:bg-white/10">{item.title}</Link>) : <p className="text-sm text-slate-400">No featured items</p>}</div> : null}

        {tab === "settings" ? (
          <div className="grid gap-3 sm:grid-cols-2">
            <Info label="Display order" value={String(category.displayOrder)} />
            <Info label="Commission rate" value={category.commissionRate ? `${category.commissionRate}%` : "-"} />
            <Info label="Allow Buy It Now" value={category.allowBuyItNow ? "Yes" : "No"} />
            <Info label="Min duration" value={`${category.minDurationDays} days`} />
            <Info label="Max duration" value={`${category.maxDurationDays} days`} />
            <Info label="Allowed conditions" value={category.allowedConditions.join(", ")} />
            <div className="sm:col-span-2 rounded-lg border border-white/10 p-3 text-sm text-slate-300"><p className="text-xs uppercase text-slate-400">Rules</p><p className="mt-1">{category.rules || "-"}</p></div>
            <div className="sm:col-span-2 rounded-lg border border-white/10 p-3 text-sm text-slate-300"><p className="text-xs uppercase text-slate-400">Prohibited items</p><p className="mt-1">{category.prohibitedItems || "-"}</p></div>
            <div className="sm:col-span-2"><Timeline entries={category.activityLog} formatDateTime={formatDateTime} /></div>
          </div>
        ) : null}
      </section>
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return <p className="rounded border border-white/10 bg-white/[0.02] px-3 py-2 text-sm text-slate-300"><span className="mr-2 text-xs uppercase tracking-wide text-slate-400">{label}:</span>{value}</p>;
}
