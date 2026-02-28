"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AuctionForm } from "@/components/admin/auctions/AuctionForm";
import { AuctionTableSkeleton } from "@/components/admin/auctions/AuctionTableSkeleton";
import { AuctionActionDialog } from "@/components/admin/auctions/AuctionActionDialog";
import { deleteAuction, fetchAuctionById, getAuctionCategories, getAuctionSellers, updateAuction } from "@/components/admin/auctions/api";
import type { Auction, AuctionFormValues } from "@/components/admin/auctions/types";
import { auctionToFormValues } from "@/components/admin/auctions/utils";
import { EmptyState } from "@/components/admin/users/EmptyState";
import { ToastStack } from "@/components/admin/users/Toast";
import { useToasts } from "@/components/admin/users/useToasts";

export default function EditAuctionPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { toasts, addToast, dismiss } = useToasts();

  const [auction, setAuction] = useState<Auction | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);

    fetchAuctionById(params.id)
      .then((res) => {
        if (!active) return;
        if (!res) {
          setError("Auction not found");
          return;
        }
        setAuction(res);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Failed to load auction");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [params.id]);

  async function handleSubmit(values: AuctionFormValues, mode: "save" | "publish" | "draft") {
    if (!auction) return;
    try {
      const next = await updateAuction(auction.id, values);
      setAuction(next);
      addToast("success", mode === "publish" ? "Auction saved and published" : "Auction updated");
      router.push(`/admin/auctions/${auction.id}`);
    } catch (err) {
      addToast("error", err instanceof Error ? err.message : "Failed to update auction");
      throw err;
    }
  }

  async function handleDelete() {
    if (!auction) return;
    setDeleteOpen(true);
  }

  async function confirmDelete() {
    if (!auction) return;
    setDeleteLoading(true);
    try {
      await deleteAuction(auction.id);
      addToast("success", "Auction deleted");
      router.push("/admin/auctions");
    } catch (err) {
      addToast("error", err instanceof Error ? err.message : "Delete failed");
    } finally {
      setDeleteLoading(false);
      setDeleteOpen(false);
    }
  }

  if (loading) return <AuctionTableSkeleton />;

  if (!auction || error) {
    return (
      <EmptyState
        title="Auction not found"
        description={error ?? "This auction does not exist."}
        actionLabel="Back to auctions"
        onAction={() => router.push("/admin/auctions")}
      />
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-4">
      <ToastStack toasts={toasts} onDismissAction={dismiss} />
      <AuctionActionDialog
        open={deleteOpen}
        title="Delete Auction"
        description="This action cannot be undone."
        confirmLabel="Delete"
        loading={deleteLoading}
        onCloseAction={() => setDeleteOpen(false)}
        onConfirmAction={confirmDelete}
      />
      <AuctionForm
        title={`Edit Auction: ${auction.title}`}
        initialValues={auctionToFormValues(auction)}
        categories={getAuctionCategories()}
        sellers={getAuctionSellers()}
        sellerLocked
        submitLabel="Save Changes"
        onSubmitAction={handleSubmit}
        onCancelAction={() => router.push(`/admin/auctions/${auction.id}`)}
        onPreviewAction={() => addToast("info", "Preview is available in the detail page after save")}
        onDeleteAction={handleDelete}
      />
    </div>
  );
}
