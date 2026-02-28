"use client";

import { useRouter } from "next/navigation";
import { CategoryForm } from "@/components/admin/cim/CategoryForm";
import { createCategory, getAllCategories, getCategoryFormDefaults } from "@/components/admin/cim/api";
import type { CategoryFormValues } from "@/components/admin/cim/types";
import { ToastStack } from "@/components/admin/users/Toast";
import { useToasts } from "@/components/admin/users/useToasts";

export default function CreateCategoryPage() {
  const router = useRouter();
  const { toasts, addToast, dismiss } = useToasts();

  async function onSubmit(values: CategoryFormValues, mode: "save" | "publish" | "addMore") {
    try {
      const created = await createCategory(values);
      addToast("success", mode === "publish" ? "Category created and published" : "Category created");
      if (mode === "addMore") {
        router.refresh();
        return;
      }
      router.push(`/admin/categories/${created.id}`);
    } catch (err) {
      addToast("error", err instanceof Error ? err.message : "Failed to create category");
      throw err;
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-4">
      <ToastStack toasts={toasts} onDismissAction={dismiss} />
      <CategoryForm
        title="Create New Category"
        categories={getAllCategories()}
        initialValues={getCategoryFormDefaults()}
        submitLabel="Create"
        onSubmitAction={onSubmit}
        onCancelAction={() => router.push("/admin/categories")}
        onPreviewAction={() => addToast("info", "Fill form to preview")}
      />
    </div>
  );
}
