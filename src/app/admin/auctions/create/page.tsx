"use client";

import { useRouter } from "next/navigation";
import { AuctionForm } from "@/components/admin/auctions/AuctionForm";
import { createAuction, getAuctionCategories, getAuctionFormDefaults, getAuctionSellers } from "@/components/admin/auctions/api";
import type { AuctionFormValues } from "@/components/admin/auctions/types";
import { ToastStack } from "@/components/admin/users/Toast";
import { useToasts } from "@/components/admin/users/useToasts";

export default function CreateAuctionPage() {
  const router = useRouter();
  const { toasts, addToast, dismiss } = useToasts();

  async function handleSubmit(values: AuctionFormValues, mode: "save" | "publish" | "draft") {
    try {
      const created = await createAuction(values);
      addToast("success", mode === "publish" ? "Auction created and published" : "Auction created");
      router.push(`/admin/auctions/${created.id}`);
    } catch (err) {
      addToast("error", err instanceof Error ? err.message : "Failed to create auction");
      throw err;
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-4">
      <ToastStack toasts={toasts} onDismissAction={dismiss} />
      <AuctionForm
        title="Create New Auction"
        initialValues={getAuctionFormDefaults()}
        categories={getAuctionCategories()}
        sellers={getAuctionSellers()}
        submitLabel="Create Auction"
        onSubmitAction={handleSubmit}
        onCancelAction={() => router.push("/admin/auctions")}
        onPreviewAction={() => addToast("info", "Fill required fields and create to preview in detail page")}
      />
    </div>
  );
}
