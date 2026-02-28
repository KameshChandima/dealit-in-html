"use client";

import { useRouter } from "next/navigation";
import { use, useEffect, useState } from "react";
import { fetchDiscountById, updateDiscount } from "@/components/admin/settings/api";
import { DiscountEditorForm } from "@/components/admin/settings/DiscountEditorForm";
import { SettingsForm } from "@/components/admin/settings/SettingsForm";
import { SettingsPageHeader } from "@/components/admin/settings/SettingsPageHeader";
import { SettingsSubnav } from "@/components/admin/settings/SettingsSubnav";
import { SettingsToast } from "@/components/admin/settings/SettingsToast";
import { useSettingsToasts } from "@/components/admin/settings/useSettingsToasts";
import type { DiscountCode } from "@/components/admin/settings/types";

type Props = {
  params: Promise<{ [key: string]: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

export default function EditDiscountPage({ params }: Props) {
  const routeParams = use(params);
  const router = useRouter();
  const { toasts, addToast, dismiss } = useSettingsToasts();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [discount, setDiscount] = useState<DiscountCode | null>(null);

  useEffect(() => {
    fetchDiscountById(routeParams.id)
      .then(setDiscount)
      .catch(() => addToast("error", "Failed to load discount"))
      .finally(() => setLoading(false));
  }, [routeParams.id, addToast]);

  if (loading) return <div className="rounded-xl border border-white/10 bg-[#0f1729] p-5 text-slate-300">Loading...</div>;
  if (!discount) return <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-5 text-rose-200">Discount not found.</div>;

  return (
    <div>
      <SettingsPageHeader title={`Edit ${discount.code}`} subtitle="Update discount rules, validity, targeting, and notifications." />
      <SettingsSubnav />
      <SettingsForm title="Discount Form">
        <DiscountEditorForm
          initial={discount}
          submitting={submitting}
          onCancelAction={() => router.push(`/admin/settings/discounts/${discount.id}`)}
          onSubmitAction={async (payload) => {
            setSubmitting(true);
            try {
              const updated = await updateDiscount(discount.id, payload);
              addToast("success", `Updated ${updated.code}`);
              router.push(`/admin/settings/discounts/${discount.id}`);
            } catch (error) {
              addToast("error", error instanceof Error ? error.message : "Failed to update discount");
            } finally {
              setSubmitting(false);
            }
          }}
        />
      </SettingsForm>
      <SettingsToast toasts={toasts} onDismissAction={dismiss} />
    </div>
  );
}
