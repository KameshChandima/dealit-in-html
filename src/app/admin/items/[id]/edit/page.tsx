"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { ItemForm } from "@/components/admin/cim/ItemForm";
import { DataTableSkeleton } from "@/components/admin/cim/DataTableSkeleton";
import { deleteItems, duplicateItem, fetchItemById, getAllCategories, getAllItems, updateItem } from "@/components/admin/cim/api";
import type { Item, ItemFormValues } from "@/components/admin/cim/types";
import { itemToFormValues } from "@/components/admin/cim/utils";
import { EmptyState } from "@/components/admin/users/EmptyState";
import { ToastStack } from "@/components/admin/users/Toast";
import { useToasts } from "@/components/admin/users/useToasts";

export default function EditItemPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { toasts, addToast, dismiss } = useToasts();

  const [item, setItem] = useState<Item | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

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

  const categories = getAllCategories();
  const sellers = useMemo(() => Array.from(new Set(getAllItems().map((i) => i.sellerId))), []);

  async function onSubmit(values: ItemFormValues, mode: "save" | "publish") {
    if (!item) return;
    try {
      const updated = await updateItem(item.id, values);
      setItem(updated);
      addToast("success", mode === "publish" ? "Item saved and published" : "Item updated");
      router.push(`/admin/items/${item.id}`);
    } catch (err) {
      addToast("error", err instanceof Error ? err.message : "Failed to update item");
      throw err;
    }
  }

  async function onDelete() {
    if (!item) return;
    await deleteItems([item.id]);
    addToast("success", "Item deleted");
    router.push("/admin/items");
  }

  async function onDuplicate() {
    if (!item) return;
    const duplicated = await duplicateItem(item.id);
    addToast("success", "Item duplicated");
    router.push(`/admin/items/${duplicated.id}`);
  }

  if (loading) return <DataTableSkeleton />;
  if (!item || error) return <EmptyState title="Item not found" description={error ?? "No item record"} actionLabel="Back" onAction={() => router.push("/admin/items")} />;

  return (
    <div className="mx-auto max-w-6xl space-y-4">
      <ToastStack toasts={toasts} onDismissAction={dismiss} />
      <ItemForm
        title={`Edit Item: ${item.title}`}
        categories={categories}
        sellers={sellers}
        initialValues={itemToFormValues(item)}
        submitLabel="Save Changes"
        onSubmitAction={onSubmit}
        onCancelAction={() => router.push(`/admin/items/${item.id}`)}
        onDeleteAction={onDelete}
        onDuplicateAction={onDuplicate}
        onPreviewAction={() => addToast("info", "Preview in detail page")}
      />
    </div>
  );
}
