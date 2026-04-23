"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Plus, RefreshCw, UserPlus } from "lucide-react";
import {
  bulkDeleteUsers,
  bulkSetUserStatus,
  deleteUser,
  fetchUsers,
  resetUserPassword,
  setUserStatus,
  unlockUser,
} from "@/components/admin/users/api";
import { ConfirmDialog } from "@/components/admin/users/ConfirmDialog";
import { EmptyState } from "@/components/admin/users/EmptyState";
import { ToastStack } from "@/components/admin/users/Toast";
import { UserStatsCards } from "@/components/admin/users/UserStatsCards";
import { UserTable } from "@/components/admin/users/UserTable";
import { UserTableSkeleton } from "@/components/admin/users/UserTableSkeleton";
import { useDebouncedValue } from "@/components/admin/users/useDebouncedValue";
import { useToasts } from "@/components/admin/users/useToasts";
import type { PaginationParams, User, UserFilters, UsersListResponse } from "@/components/admin/users/types";

const defaultSummary = {
  totalUsers: 0,
  activeUsers: 0,
  suspendedUsers: 0,
  bannedUsers: 0,
  lockedUsers: 0,
  buyers: 0,
  sellers: 0,
  bothTypes: 0,
};

type DialogState =
  | { type: "none" }
  | { type: "suspend"; user: User }
  | { type: "ban"; user: User }
  | { type: "delete"; user: User }
  | { type: "reset"; user: User }
  | { type: "bulkSuspend" }
  | { type: "bulkBan" }
  | { type: "bulkDelete" };

function parseIntSafe(value: string | null, fallback: number) {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

export default function AdminUsersPage() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { toasts, addToast, dismiss } = useToasts();

  const [usersResponse, setUsersResponse] = useState<UsersListResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [queryError, setQueryError] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [dialog, setDialog] = useState<DialogState>({ type: "none" });
  const [dialogLoading, setDialogLoading] = useState(false);
  const [bulkAction, setBulkAction] = useState<"none" | "suspend" | "ban" | "delete">("none");

  const page = parseIntSafe(searchParams.get("page"), 1);
  const limitRaw = parseIntSafe(searchParams.get("limit"), 10);
  const limit = [10, 20, 50].includes(limitRaw) ? limitRaw : 10;
  const sortBy = (searchParams.get("sortBy") ?? "joinDate") as PaginationParams["sortBy"];
  const sortDirection = (searchParams.get("sortDirection") ?? "desc") as PaginationParams["sortDirection"];

  const [search, setSearch] = useState(searchParams.get("search") ?? "");
  const [status, setStatus] = useState<UserFilters["status"]>((searchParams.get("status") as UserFilters["status"]) ?? "all");
  const [userType, setUserType] = useState<UserFilters["userType"]>((searchParams.get("userType") as UserFilters["userType"]) ?? "all");
  const debouncedSearch = useDebouncedValue(search, 350);

  const query = useMemo(
    () => ({
      page,
      limit,
      sortBy,
      sortDirection,
      search: debouncedSearch,
      status,
      userType,
    }),
    [page, limit, sortBy, sortDirection, debouncedSearch, status, userType],
  );

  const updateParams = useCallback(
    (next: Partial<Record<string, string | number>>) => {
      const params = new URLSearchParams(searchParams.toString());

      Object.entries(next).forEach(([key, value]) => {
        if (value === "" || value === "all" || value === undefined || value === null) {
          params.delete(key);
          return;
        }
        params.set(key, String(value));
      });
      const nextQuery = params.toString();
      const currentQuery = searchParams.toString();
      if (nextQuery === currentQuery) return;
      router.replace(nextQuery ? `${pathname}?${nextQuery}` : pathname);
    },
    [pathname, router, searchParams],
  );

  useEffect(() => {
    updateParams({ search: debouncedSearch, status, userType, page: 1 });
  }, [debouncedSearch, status, userType, updateParams]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setQueryError(null);

    fetchUsers(query)
      .then((response) => {
        if (!active) return;
        setUsersResponse(response);
        setSelectedIds((prev) => prev.filter((id) => response.users.some((user) => user.id === id)));
      })
      .catch((error: unknown) => {
        if (!active) return;
        setQueryError(error instanceof Error ? error.message : "Failed to load users");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [query]);

  function toggleSelect(id: string) {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((entry) => entry !== id) : [...prev, id]));
  }

  function toggleSelectAll(checked: boolean) {
    if (!usersResponse) return;
    setSelectedIds(checked ? usersResponse.users.map((user) => user.id) : []);
  }

  function sortByColumn(column: PaginationParams["sortBy"]) {
    const nextDirection = sortBy === column && sortDirection === "asc" ? "desc" : "asc";
    updateParams({ sortBy: column, sortDirection: nextDirection });
  }

  async function refreshUsers() {
    setLoading(true);
    try {
      const response = await fetchUsers(query);
      setUsersResponse(response);
    } finally {
      setLoading(false);
    }
  }

  async function runDialogAction() {
    if (dialog.type === "none") return;
    setDialogLoading(true);

    try {
      if (dialog.type === "suspend") {
        await setUserStatus(dialog.user.id, "suspended");
        addToast("success", `${dialog.user.firstName} suspended successfully`);
      }
      if (dialog.type === "ban") {
        await setUserStatus(dialog.user.id, "banned");
        addToast("success", `${dialog.user.firstName} banned successfully`);
      }
      if (dialog.type === "delete") {
        await deleteUser(dialog.user.id);
        addToast("success", `${dialog.user.firstName} deleted successfully`);
      }
      if (dialog.type === "reset") {
        const result = await resetUserPassword(dialog.user.id);
        addToast("info", `Password reset for ${dialog.user.firstName}: ${result.password}`);
      }
      if (dialog.type === "bulkSuspend") {
        await bulkSetUserStatus(selectedIds, "locked");
        addToast("success", `${selectedIds.length} users marked as locked`);
        setSelectedIds([]);
      }
      if (dialog.type === "bulkBan") {
        await bulkSetUserStatus(selectedIds, "banned");
        addToast("success", `${selectedIds.length} users banned`);
        setSelectedIds([]);
      }
      if (dialog.type === "bulkDelete") {
        await bulkDeleteUsers(selectedIds);
        addToast("success", `${selectedIds.length} users deleted`);
        setSelectedIds([]);
      }

      setDialog({ type: "none" });
      await refreshUsers();
    } catch (error) {
      addToast("error", error instanceof Error ? error.message : "Action failed");
    } finally {
      setDialogLoading(false);
    }
  }

  function renderDialog() {
    if (dialog.type === "none") return null;

    if (dialog.type === "suspend") {
      return (
        <ConfirmDialog
          open
          title="Suspend user"
          description={`Suspend ${dialog.user.firstName} ${dialog.user.lastName}? They will lose access until reactivated.`}
          confirmLabel="Suspend"
          confirmClassName="bg-amber-400 hover:bg-amber-300"
          loading={dialogLoading}
          onCloseAction={() => setDialog({ type: "none" })}
          onConfirmAction={runDialogAction}
        />
      );
    }
    if (dialog.type === "ban") {
      return (
        <ConfirmDialog
          open
          title="Ban user"
          description={`Ban ${dialog.user.firstName} ${dialog.user.lastName}? This blocks all participation.`}
          confirmLabel="Ban User"
          confirmClassName="bg-rose-500 hover:bg-rose-400"
          loading={dialogLoading}
          onCloseAction={() => setDialog({ type: "none" })}
          onConfirmAction={runDialogAction}
        />
      );
    }
    if (dialog.type === "delete") {
      return (
        <ConfirmDialog
          open
          title="Delete user"
          description={`Delete ${dialog.user.firstName} ${dialog.user.lastName}? This cannot be undone.`}
          confirmLabel="Delete User"
          confirmClassName="bg-rose-500 hover:bg-rose-400"
          loading={dialogLoading}
          onCloseAction={() => setDialog({ type: "none" })}
          onConfirmAction={runDialogAction}
        />
      );
    }
    if (dialog.type === "reset") {
      return (
        <ConfirmDialog
          open
          title="Reset password"
          description={`Generate a new auto password for ${dialog.user.firstName} ${dialog.user.lastName}?`}
          confirmLabel="Reset Password"
          confirmClassName="bg-cyan-400 hover:bg-cyan-300"
          loading={dialogLoading}
          onCloseAction={() => setDialog({ type: "none" })}
          onConfirmAction={runDialogAction}
        />
      );
    }

    if (dialog.type === "bulkSuspend") {
      return (
        <ConfirmDialog
          open
          title="Suspend selected users"
          description={`Suspend ${selectedIds.length} selected users?`}
          confirmLabel="Suspend Selected"
          confirmClassName="bg-amber-400 hover:bg-amber-300"
          loading={dialogLoading}
          onCloseAction={() => setDialog({ type: "none" })}
          onConfirmAction={runDialogAction}
        />
      );
    }
    if (dialog.type === "bulkBan") {
      return (
        <ConfirmDialog
          open
          title="Ban selected users"
          description={`Ban ${selectedIds.length} selected users?`}
          confirmLabel="Ban Selected"
          loading={dialogLoading}
          onCloseAction={() => setDialog({ type: "none" })}
          onConfirmAction={runDialogAction}
        />
      );
    }

    return (
      <ConfirmDialog
        open
        title="Delete selected users"
        description={`Delete ${selectedIds.length} selected users? This cannot be undone.`}
        confirmLabel="Delete Selected"
        loading={dialogLoading}
        onCloseAction={() => setDialog({ type: "none" })}
        onConfirmAction={runDialogAction}
      />
    );
  }

  const users = usersResponse?.users ?? [];
  const empty = !loading && !queryError && users.length === 0;

  return (
    <div className="mx-auto max-w-[1400px] space-y-5">
      <ToastStack toasts={toasts} onDismissAction={dismiss} />
      {renderDialog()}

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-white">User Management</h1>
          <p className="mt-1 text-sm text-slate-400">Search, filter, audit, and control user access for the auction platform.</p>
        </div>
        <Link
          href="/admin/users/new"
          className="inline-flex items-center gap-2 rounded-lg bg-cyan-400 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300"
        >
          <Plus className="h-4 w-4" /> Add New User
        </Link>
      </div>

      <UserStatsCards summary={usersResponse?.summary ?? defaultSummary} />

      <section className="rounded-2xl border border-white/10 bg-[#0c1426] p-4">
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
          <label className="xl:col-span-2">
            <span className="mb-1 block text-xs uppercase tracking-wide text-slate-400">Search</span>
            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search name, email, username"
              className="w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white outline-none ring-cyan-400/40 transition focus:ring"
            />
          </label>

          <label>
            <span className="mb-1 block text-xs uppercase tracking-wide text-slate-400">Status</span>
            <select
              value={status}
              onChange={(event) => setStatus(event.target.value as UserFilters["status"])}
              className="w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white outline-none"
            >
              <option className="bg-[#0c1426]" value="all">All</option>
              <option className="bg-[#0c1426]" value="active">Active</option>
              <option className="bg-[#0c1426]" value="suspended">Suspended</option>
              <option className="bg-[#0c1426]" value="banned">Banned</option>
              <option className="bg-[#0c1426]" value="locked">Locked</option>
            </select>
          </label>

          <label>
            <span className="mb-1 block text-xs uppercase tracking-wide text-slate-400">User Type</span>
            <select
              value={userType}
              onChange={(event) => setUserType(event.target.value as UserFilters["userType"])}
              className="w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white outline-none"
            >
              <option className="bg-[#0c1426]" value="all">All</option>
              <option className="bg-[#0c1426]" value="buyer">Buyer</option>
              <option className="bg-[#0c1426]" value="seller">Seller</option>
              <option className="bg-[#0c1426]" value="both">Both</option>
            </select>
          </label>

          <div>
            <span className="mb-1 block text-xs uppercase tracking-wide text-slate-400">Per Page</span>
            <select
              value={String(limit)}
              onChange={(event) => updateParams({ limit: event.target.value, page: 1 })}
              className="w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white outline-none"
            >
              <option className="bg-[#0c1426]" value="10">10</option>
              <option className="bg-[#0c1426]" value="20">20</option>
              <option className="bg-[#0c1426]" value="50">50</option>
            </select>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3">
          <p className="text-sm text-slate-400">
            Showing <span className="text-white">{users.length}</span> of <span className="text-white">{usersResponse?.total ?? 0}</span> users
          </p>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={bulkAction}
              onChange={(event) => setBulkAction(event.target.value as typeof bulkAction)}
              className="rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs text-white outline-none"
            >
              <option className="bg-[#0c1426]" value="none">Bulk actions</option>
              <option className="bg-[#0c1426]" value="suspend">Suspend selected</option>
              <option className="bg-[#0c1426]" value="ban">Ban selected</option>
              <option className="bg-[#0c1426]" value="delete">Delete selected</option>
            </select>

            <button
              type="button"
              disabled={!selectedIds.length || bulkAction === "none"}
              onClick={() => {
                if (bulkAction === "suspend") setDialog({ type: "bulkSuspend" });
                if (bulkAction === "ban") setDialog({ type: "bulkBan" });
                if (bulkAction === "delete") setDialog({ type: "bulkDelete" });
              }}
              className="rounded-lg border border-white/15 px-3 py-1.5 text-xs text-slate-200 transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Apply
            </button>

            <button
              type="button"
              onClick={refreshUsers}
              className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-3 py-1.5 text-xs text-slate-200 transition hover:bg-white/10"
            >
              <RefreshCw className="h-3.5 w-3.5" /> Refresh
            </button>
          </div>
        </div>
      </section>

      {loading ? <UserTableSkeleton /> : null}

      {!loading && queryError ? (
        <EmptyState
          title="Could not load users"
          description={queryError}
          actionLabel="Retry"
          onAction={refreshUsers}
        />
      ) : null}

      {empty ? (
        <EmptyState
          title="No users found"
          description="Try clearing filters or changing your search query."
          actionLabel="Clear filters"
          onAction={() => {
            setSearch("");
            setStatus("all");
            setUserType("all");
            updateParams({ search: "", status: "all", userType: "all", page: 1 });
          }}
        />
      ) : null}

      {!loading && !queryError && !empty ? (
        <>
          <UserTable
            users={users}
            selectedIds={selectedIds}
            onToggleSelectAction={toggleSelect}
            onToggleSelectAllAction={toggleSelectAll}
            sortBy={sortBy}
            sortDirection={sortDirection}
            onSortAction={sortByColumn}
            onSuspendAction={(user) => setDialog({ type: "suspend", user })}
            onBanAction={(user) => setDialog({ type: "ban", user })}
            onResetPasswordAction={(user) => setDialog({ type: "reset", user })}
            onUnlockAction={async (user) => {
              try {
                await unlockUser(user.id);
                addToast("success", `${user.firstName} unlocked successfully`);
                await refreshUsers();
              } catch (error) {
                addToast("error", error instanceof Error ? error.message : "Unlock failed");
              }
            }}
            onDeleteAction={(user) => setDialog({ type: "delete", user })}
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-slate-400">
              Page <span className="text-white">{usersResponse?.page ?? 1}</span> of <span className="text-white">{usersResponse?.totalPages ?? 1}</span>
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={(usersResponse?.page ?? 1) <= 1}
                onClick={() => updateParams({ page: (usersResponse?.page ?? 1) - 1 })}
                className="rounded-lg border border-white/15 px-3 py-1.5 text-sm text-slate-200 transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={(usersResponse?.page ?? 1) >= (usersResponse?.totalPages ?? 1)}
                onClick={() => updateParams({ page: (usersResponse?.page ?? 1) + 1 })}
                className="rounded-lg border border-white/15 px-3 py-1.5 text-sm text-slate-200 transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </div>
        </>
      ) : null}

      <div className="rounded-xl border border-cyan-500/20 bg-cyan-500/5 p-4">
        <p className="flex items-center gap-2 text-sm text-cyan-100">
          <UserPlus className="h-4 w-4" /> API mode: live admin endpoints with Bearer auth.
        </p>
      </div>
    </div>
  );
}
