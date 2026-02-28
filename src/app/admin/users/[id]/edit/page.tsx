"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { EmptyState } from "@/components/admin/users/EmptyState";
import { ToastStack } from "@/components/admin/users/Toast";
import { UserForm } from "@/components/admin/users/UserForm";
import { UserTableSkeleton } from "@/components/admin/users/UserTableSkeleton";
import { useToasts } from "@/components/admin/users/useToasts";
import { fetchUserById, resetUserPassword, updateUser } from "@/components/admin/users/api";
import type { User, UserFormValues } from "@/components/admin/users/types";
import { userToFormValues } from "@/components/admin/users/utils";

export default function EditUserPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { toasts, addToast, dismiss } = useToasts();
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    fetchUserById(params.id)
      .then((response) => {
        if (!active) return;
        if (!response) {
          setError("User not found");
          return;
        }
        setUser(response);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Failed to load user");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [params.id]);

  async function handleSubmit(values: UserFormValues) {
    if (!user) return;
    try {
      const updated = await updateUser(user.id, values);
      setUser(updated);
      addToast("success", "User updated successfully");
      router.push(`/admin/users/${user.id}`);
    } catch (err) {
      addToast("error", err instanceof Error ? err.message : "Failed to update user");
      throw err;
    }
  }

  async function handleResetPassword() {
    if (!user) return;
    try {
      const result = await resetUserPassword(user.id);
      addToast("info", `Password reset complete: ${result.password}`);
    } catch (err) {
      addToast("error", err instanceof Error ? err.message : "Password reset failed");
      throw err;
    }
  }

  if (loading) return <UserTableSkeleton />;

  if (!user || error) {
    return (
      <EmptyState
        title="User not found"
        description={error ?? "This user does not exist."}
        actionLabel="Back to users"
        onAction={() => router.push("/admin/users")}
      />
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-4">
      <ToastStack toasts={toasts} onDismissAction={dismiss} />
      <UserForm
        title={`Edit User: ${user.firstName} ${user.lastName}`}
        submitLabel="Save Changes"
        initialValues={userToFormValues(user)}
        onSubmitAction={handleSubmit}
        onCancelAction={() => router.push(`/admin/users/${user.id}`)}
        onResetPasswordAction={handleResetPassword}
      />
    </div>
  );
}
