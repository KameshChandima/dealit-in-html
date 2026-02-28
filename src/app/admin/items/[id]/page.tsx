"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, Copy, FolderArchive, Trash2 } from "lucide-react";
import { ActionModal } from "@/components/admin/btx/ActionModal";
import { Timeline } from "@/components/admin/btx/Timeline";
import { DataTableSkeleton } from "@/components/admin/cim/DataTableSkeleton";
import { ConditionBadge, ItemStatusBadge, ItemTypeBadge } from "@/components/admin/cim/StatusBadges";
import { deleteItems, duplicateItem, fetchItemById, getAllItems, setItemStatus } from "@/components/admin/cim/api";
import type { Item } from "@/components/admin/cim/types";
import { formatCurrencyLkr, formatDateTime } from "@/components/admin/cim/utils";
import { EmptyState } from "@/components/admin/users/EmptyState";
import { ToastStack } from "@/components/admin/users/Toast";
import { useToasts } from "@/components/admin/users/useToasts";

type Tab = "overview" | "images" | "specs" | "auction" | "inventory" | "activity";

const tabs: Array<{ id: Tab; label: string }> = [
  { id: "overview", label: "Overview" },
  { id: "images", label: "Images" },
  { id: "specs", label: "Specifications" },
  { id: "auction", label: "Auction Details" },
  { id: "inventory", label: "Inventory" },
  { id: "activity", label: "Activity Log" },
];

export default function ItemDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { toasts, addToast, dismiss } = useToasts();

  const [item, setItem] = useState<Item | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>("overview");
  const [deleteOpen, setDeleteOpen] = useState(false);

  useEffect(() => {
    let active = true;
    fetchItemById(params.id)
      .then((res) => {
        if (!active) return;
        if (!res) {
          setError("Item not found");
          return;
        }
        setItem(res);
      })
      .catch((err: unknown) => active && setError(err instanceof Error ? err.message : "Failed to load item"))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [params.id]);

  const related = useMemo(() => getAllItems().filter((i) => i.categoryId === item?.categoryId && i.id !== item?.id).slice(0, 6), [item?.categoryId, item?.id]);

  async function toggleArchive() {
    if (!item) return;
    const next = item.status === "archived" ? "active" : "archived";
    await setItemStatus([item.id], next);
    const refreshed = await fetchItemById(item.id);
    if (refreshed) setItem(refreshed);
    addToast("success", `Item ${next}`);
  }

  async function removeItem() {
    if (!item) return;
    await deleteItems([item.id]);
    addToast("success", "Item deleted");
    router.push("/admin/items");
  }

  if (loading) return <DataTableSkeleton />;
  if (!item || error) return <EmptyState title="Item not found" description={error ?? "No record found"} actionLabel="Back" onAction={() => router.push("/admin/items")} />;

  return (
    <div className="mx-auto max-w-7xl space-y-5">
      <ToastStack toasts={toasts} onDismissAction={dismiss} />
      <ActionModal open={deleteOpen} title="Delete Item" description="This action cannot be undone." confirmLabel="Delete" onCloseAction={() => setDeleteOpen(false)} onConfirmAction={removeItem} />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href="/admin/items" className="inline-flex items-center gap-2 text-sm text-slate-300 hover:text-white"><ArrowLeft className="h-4 w-4" /> Back to items</Link>
        <div className="flex flex-wrap gap-2">
          <Link href={`/admin/items/${item.id}/edit`} className="rounded-lg border border-white/20 px-3 py-2 text-sm text-slate-200">Edit</Link>
          <button onClick={() => void duplicateItem(item.id).then((dup) => { addToast("success", "Item duplicated"); router.push(`/admin/items/${dup.id}`); })} className="rounded-lg border border-violet-500/30 bg-violet-500/10 px-3 py-2 text-sm text-violet-200"><Copy className="mr-1 inline h-4 w-4" /> Duplicate</button>
          <button onClick={toggleArchive} className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-sm text-amber-200"><FolderArchive className="mr-1 inline h-4 w-4" /> {item.status === "archived" ? "Unarchive" : "Archive"}</button>
          <button onClick={() => setDeleteOpen(true)} className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-sm text-rose-200"><Trash2 className="mr-1 inline h-4 w-4" /> Delete</button>
        </div>
      </div>

      <section className="rounded-2xl border border-white/10 bg-[#0c1426] p-5">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-semibold text-white">{item.title}</h1>
          <ItemStatusBadge status={item.status} />
          <ConditionBadge condition={item.condition} />
          <ItemTypeBadge itemType={item.itemType} />
        </div>
        <p className="mt-1 text-sm text-slate-400">{item.id} • SKU {item.sku || "-"}</p>
      </section>

      <section className="rounded-2xl border border-white/10 bg-[#0c1426] p-4">
        <div className="mb-4 flex flex-wrap gap-2 border-b border-white/10 pb-3">
          {tabs.map((t) => <button key={t.id} onClick={() => setTab(t.id)} className={`rounded px-3 py-1.5 text-sm ${tab === t.id ? "bg-cyan-500/15 text-cyan-100" : "text-slate-300 hover:bg-white/10"}`}>{t.label}</button>)}
        </div>

        {tab === "overview" ? (
          <div className="grid gap-4 lg:grid-cols-2">
            <article className="rounded-lg border border-white/10 p-3 text-sm text-slate-300">
              <Info label="Item ID" value={item.id} />
              <Info label="Category" value={item.categoryName} />
              <Info label="Seller" value={item.sellerName} />
              <Info label="Created" value={formatDateTime(item.createdAt)} />
              <Info label="Updated" value={formatDateTime(item.updatedAt)} />
              <Info label="Tags" value={item.tags.map((t) => t.name).join(", ") || "-"} />
            </article>
            <article className="rounded-lg border border-white/10 p-3 text-sm text-slate-300">
              <Info label="Views" value={String(item.viewsCount)} />
              <Info label="Favorites" value={String(item.favoriteCount)} />
              <Info label="Sold" value={String(item.soldCount)} />
              <Info label="Current bid" value={formatCurrencyLkr(item.currentHighestBid)} />
              <Info label="Reserve" value={item.reservePrice ? formatCurrencyLkr(item.reservePrice) : "-"} />
            </article>
          </div>
        ) : null}

        {tab === "images" ? (
          <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {item.images.map((img) => (
              <Image
                key={img.id}
                src={img.url}
                alt={img.alt || item.title}
                width={360}
                height={144}
                className="h-36 w-full rounded-lg object-cover"
                priority={false}
                loading="lazy"
              />
            ))}
          </div>
        ) : null}

        {tab === "specs" ? (
          <div className="space-y-2 text-sm text-slate-300">
            {item.specifications.map((spec) => <p key={spec.id} className="rounded border border-white/10 bg-white/[0.02] px-3 py-2"><span className="mr-2 text-slate-400">{spec.key}:</span>{spec.value}</p>)}
          </div>
        ) : null}

        {tab === "auction" ? (
          <div className="space-y-2 text-sm text-slate-300">
            <p>Auction: <Link className="text-cyan-200 hover:underline" href={`/admin/auctions/${item.auctionId}`}>{item.auctionTitle}</Link></p>
            <p>Current bid: {formatCurrencyLkr(item.currentHighestBid)}</p>
            <p>Bid count: {item.bidCount}</p>
            <p>Starting price: {formatCurrencyLkr(item.startingPrice)}</p>
          </div>
        ) : null}

        {tab === "inventory" ? (
          <div className="grid gap-3 sm:grid-cols-2 text-sm text-slate-300">
            <Info label="Initial quantity" value={String(item.inventory.initialQuantity)} />
            <Info label="Available" value={String(item.inventory.quantityAvailable)} />
            <Info label="Sold" value={String(item.inventory.quantitySold)} />
            <Info label="Shipping cost" value={item.shippingCost ? formatCurrencyLkr(item.shippingCost) : "-"} />
            <Info label="Free shipping" value={item.freeShipping ? "Yes" : "No"} />
            <Info label="Ships to" value={item.shipsTo.join(", ") || "-"} />
          </div>
        ) : null}

        {tab === "activity" ? <Timeline entries={item.activityLog} formatDateTime={formatDateTime} /> : null}
      </section>

      <section className="rounded-2xl border border-white/10 bg-[#0c1426] p-4">
        <h3 className="text-sm font-semibold text-white">Related Items</h3>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {related.map((r) => <Link key={r.id} href={`/admin/items/${r.id}`} className="rounded border border-white/10 bg-white/[0.02] px-3 py-2 text-sm text-slate-200 hover:bg-white/10">{r.title}</Link>)}
        </div>
      </section>
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return <p className="rounded border border-white/10 bg-white/[0.02] px-3 py-2"><span className="mr-2 text-xs uppercase tracking-wide text-slate-400">{label}:</span>{value}</p>;
}
