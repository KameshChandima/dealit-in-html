"use client";

import { useRouter } from "next/navigation";
import { ToastStack } from "@/components/admin/users/Toast";
import { UserForm } from "@/components/admin/users/UserForm";
import { useToasts } from "@/components/admin/users/useToasts";
import { createUser } from "@/components/admin/users/api";
import type { UserFormValues } from "@/components/admin/users/types";
import { buildDefaultUserFormValues, generatePassword } from "@/components/admin/users/utils";

export default function NewUserPage() {
  const router = useRouter();
  const { toasts, addToast, dismiss } = useToasts();

  async function handleSubmit(values: UserFormValues) {
    try {
      const created = await createUser(values);
      addToast("success", `User ${created.firstName} created successfully`);
      router.push(`/admin/users/${created.id}`);
    } catch (error) {
      addToast("error", error instanceof Error ? error.message : "Failed to create user");
      throw error;
    }
  }

  async function handleResetPassword() {
    const generated = generatePassword();
    addToast("info", `Generated password preview: ${generated}`);
  }

  return (
    <div className="mx-auto max-w-5xl space-y-4">
      <ToastStack toasts={toasts} onDismissAction={dismiss} />
      <UserForm
        title="Create New User"
        submitLabel="Create User"
        initialValues={buildDefaultUserFormValues()}
        onSubmitAction={handleSubmit}
        onCancelAction={() => router.push("/admin/users")}
        onResetPasswordAction={handleResetPassword}
      />
    </div>
  );
}
