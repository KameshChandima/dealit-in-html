"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { createDiscount } from "@/components/admin/settings/api";
import { buildDefaultDiscount } from "@/components/admin/settings/defaults";
import { DiscountEditorForm } from "@/components/admin/settings/DiscountEditorForm";
import { SettingsForm } from "@/components/admin/settings/SettingsForm";
import { SettingsPageHeader } from "@/components/admin/settings/SettingsPageHeader";
import { SettingsSubnav } from "@/components/admin/settings/SettingsSubnav";
import { SettingsToast } from "@/components/admin/settings/SettingsToast";
import { useSettingsToasts } from "@/components/admin/settings/useSettingsToasts";

export default function CreateDiscountPage() {
  const router = useRouter();
  const { toasts, addToast, dismiss } = useSettingsToasts();
  const [submitting, setSubmitting] = useState(false);

  return (
    <div>
      <SettingsPageHeader title="Create Discount Code" subtitle="Create a new discount with usage limits, validity, targeting, and conditions." />
      <SettingsSubnav />
      <SettingsForm title="Discount Form">
        <DiscountEditorForm
          initial={buildDefaultDiscount()}
          submitting={submitting}
          onCancelAction={() => router.push("/admin/settings/discounts")}
          onSubmitAction={async (payload) => {
            setSubmitting(true);
            try {
              const created = await createDiscount(payload);
              addToast("success", `Created ${created.code}`);
              router.push(`/admin/settings/discounts/${created.id}`);
            } catch (error) {
              addToast("error", error instanceof Error ? error.message : "Failed to create discount");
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
