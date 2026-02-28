"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { CategoryForm } from "@/components/admin/cim/CategoryForm";
import { DataTableSkeleton } from "@/components/admin/cim/DataTableSkeleton";
import { deleteCategories, fetchCategoryById, getAllCategories, updateCategory } from "@/components/admin/cim/api";
import { categoryToFormValues } from "@/components/admin/cim/utils";
import type { Category, CategoryFormValues } from "@/components/admin/cim/types";
import { EmptyState } from "@/components/admin/users/EmptyState";
import { ToastStack } from "@/components/admin/users/Toast";
import { useToasts } from "@/components/admin/users/useToasts";

export default function EditCategoryPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { toasts, addToast, dismiss } = useToasts();

  const [category, setCategory] = useState<Category | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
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

  async function onSubmit(values: CategoryFormValues, mode: "save" | "publish" | "addMore") {
    if (!category) return;
    try {
      await updateCategory(category.id, values);
      addToast("success", mode === "publish" ? "Category updated and published" : "Category updated");
      router.push(`/admin/categories/${category.id}`);
    } catch (err) {
      addToast("error", err instanceof Error ? err.message : "Failed to update category");
      throw err;
    }
  }

  async function onDelete() {
    if (!category) return;
    await deleteCategories([category.id]);
    addToast("success", "Category deleted");
    router.push("/admin/categories");
  }

  if (loading) return <DataTableSkeleton />;
  if (!category || error) return <EmptyState title="Category not found" description={error ?? "No record"} actionLabel="Back" onAction={() => router.push("/admin/categories")} />;

  return (
    <div className="mx-auto max-w-6xl space-y-4">
      <ToastStack toasts={toasts} onDismissAction={dismiss} />
      <CategoryForm
        title={`Edit Category: ${category.name}`}
        categories={getAllCategories().filter((c) => c.id !== category.id)}
        initialValues={categoryToFormValues(category)}
        submitLabel="Save Changes"
        onSubmitAction={onSubmit}
        onCancelAction={() => router.push(`/admin/categories/${category.id}`)}
        onDeleteAction={onDelete}
        onPreviewAction={() => addToast("info", "Preview available in detail page")}
      />
    </div>
  );
}
