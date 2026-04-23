"use client";

import Link from "next/link";
import {
  ArrowDown,
  ArrowUp,
  Ban,
  CheckCircle2,
  Edit,
  Eye,
  KeyRound,
  LockOpen,
  MoreHorizontal,
  Trash2,
  AlertTriangle,
} from "lucide-react";
import type { PaginationParams, User } from "./types";
import { formatDate, getUserTypeLabel, initialsOf, statusStyles } from "./utils";

type UserTableProps = {
  users: User[];
  selectedIds: string[];
  onToggleSelectAction: (id: string) => void;
  onToggleSelectAllAction: (checked: boolean) => void;
  sortBy: PaginationParams["sortBy"];
  sortDirection: PaginationParams["sortDirection"];
  onSortAction: (sortBy: PaginationParams["sortBy"]) => void;
  onSuspendAction: (user: User) => void;
  onBanAction: (user: User) => void;
  onResetPasswordAction: (user: User) => void;
  onUnlockAction: (user: User) => void;
  onDeleteAction: (user: User) => void;
};

function SortButton({
  label,
  id,
  active,
  direction,
  onSort,
}: {
  label: string;
  id: PaginationParams["sortBy"];
  active: boolean;
  direction: PaginationParams["sortDirection"];
  onSort: (sortBy: PaginationParams["sortBy"]) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onSort(id)}
      className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wide text-slate-300 hover:text-white"
    >
      {label}
      {active ? direction === "asc" ? <ArrowUp className="h-3.5 w-3.5" /> : <ArrowDown className="h-3.5 w-3.5" /> : null}
    </button>
  );
}

export function UserTable({
  users,
  selectedIds,
  onToggleSelectAction,
  onToggleSelectAllAction,
  sortBy,
  sortDirection,
  onSortAction,
  onSuspendAction,
  onBanAction,
  onResetPasswordAction,
  onUnlockAction,
  onDeleteAction,
}: UserTableProps) {
  const allSelected = users.length > 0 && users.every((user) => selectedIds.includes(user.id));

  return (
    <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#0c1426]">
      <div className="overflow-x-auto">
        <table className="min-w-[1100px] w-full text-left">
          <thead className="bg-white/[0.02]">
            <tr>
              <th className="px-3 py-3">
                <input
                  type="checkbox"
                  checked={allSelected}
                  onChange={(event) => onToggleSelectAllAction(event.target.checked)}
                  className="h-4 w-4 rounded border-white/20 bg-transparent"
                />
              </th>
              <th className="px-3 py-3 text-xs uppercase tracking-wide text-slate-400">ID</th>
              <th className="px-3 py-3">
                <SortButton label="Name" id="name" active={sortBy === "name"} direction={sortDirection} onSort={onSortAction} />
              </th>
              <th className="px-3 py-3">
                <SortButton label="Email" id="email" active={sortBy === "email"} direction={sortDirection} onSort={onSortAction} />
              </th>
              <th className="px-3 py-3 text-xs uppercase tracking-wide text-slate-400">Phone</th>
              <th className="px-3 py-3">
                <SortButton
                  label="Status"
                  id="status"
                  active={sortBy === "status"}
                  direction={sortDirection}
                  onSort={onSortAction}
                />
              </th>
              <th className="px-3 py-3 text-xs uppercase tracking-wide text-slate-400">User Type</th>
              <th className="px-3 py-3 text-xs uppercase tracking-wide text-slate-400">Auctions</th>
              <th className="px-3 py-3 text-xs uppercase tracking-wide text-slate-400">Bids</th>
              <th className="px-3 py-3">
                <SortButton
                  label="Join Date"
                  id="joinDate"
                  active={sortBy === "joinDate"}
                  direction={sortDirection}
                  onSort={onSortAction}
                />
              </th>
              <th className="px-3 py-3 text-xs uppercase tracking-wide text-slate-400">Actions</th>
            </tr>
          </thead>

          <tbody>
            {users.map((user) => {
              const status = statusStyles[user.status];
              return (
                <tr key={user.id} className="border-t border-white/5 transition hover:bg-white/[0.03]">
                  <td className="px-3 py-3">
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(user.id)}
                      onChange={() => onToggleSelectAction(user.id)}
                      className="h-4 w-4 rounded border-white/20 bg-transparent"
                    />
                  </td>
                  <td className="px-3 py-3 text-xs text-slate-400">{user.id}</td>
                  <td className="px-3 py-3">
                    <div className="flex items-center gap-2">
                      <div className="grid h-9 w-9 place-items-center rounded-full bg-cyan-500/20 text-xs font-semibold text-cyan-200">
                        {initialsOf(user)}
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-white">{user.firstName} {user.lastName}</p>
                        <p className="text-xs text-slate-400">@{user.username}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-3 text-sm text-slate-200">{user.email}</td>
                  <td className="px-3 py-3 text-sm text-slate-300">{user.phone || "-"}</td>
                  <td className="px-3 py-3">
                    <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs ${status.badge}`}>
                      {user.status === "active" && <CheckCircle2 className="h-3 w-3" />}
                      {user.status === "suspended" && <AlertTriangle className="h-3 w-3" />}
                      {user.status === "banned" && <Ban className="h-3 w-3" />}
                      {user.status === "locked" && <LockOpen className="h-3 w-3" />}
                      {status.label}
                    </span>
                  </td>
                  <td className="px-3 py-3 text-sm text-slate-300">{getUserTypeLabel(user.userType)}</td>
                  <td className="px-3 py-3 text-sm text-slate-300">{user.stats.totalAuctions}</td>
                  <td className="px-3 py-3 text-sm text-slate-300">{user.stats.totalBids}</td>
                  <td className="px-3 py-3 text-sm text-slate-300">{formatDate(user.joinDate)}</td>
                  <td className="px-3 py-3">
                    <div className="flex items-center gap-1">
                      <Link
                        href={`/admin/users/${user.id}`}
                        className="rounded-md p-1.5 text-slate-300 transition hover:bg-white/10 hover:text-white"
                        title="View"
                      >
                        <Eye className="h-4 w-4" />
                      </Link>
                      <Link
                        href={`/admin/users/${user.id}/edit`}
                        className="rounded-md p-1.5 text-slate-300 transition hover:bg-white/10 hover:text-white"
                        title="Edit"
                      >
                        <Edit className="h-4 w-4" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => onSuspendAction(user)}
                        className="rounded-md p-1.5 text-amber-300 transition hover:bg-amber-400/10"
                        title="Suspend"
                      >
                        <AlertTriangle className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onBanAction(user)}
                        className="rounded-md p-1.5 text-rose-300 transition hover:bg-rose-400/10"
                        title="Ban"
                      >
                        <Ban className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onResetPasswordAction(user)}
                        className="rounded-md p-1.5 text-cyan-300 transition hover:bg-cyan-400/10"
                        title="Reset password"
                      >
                        <KeyRound className="h-4 w-4" />
                      </button>
                      {user.status === "locked" && (
                        <button
                          type="button"
                          onClick={() => onUnlockAction(user)}
                          className="rounded-md p-1.5 text-emerald-300 transition hover:bg-emerald-400/10"
                          title="Unlock account"
                        >
                          <LockOpen className="h-4 w-4" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onDeleteAction(user)}
                        className="rounded-md p-1.5 text-rose-300 transition hover:bg-rose-400/10"
                        title="Delete"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                      <span className="rounded-md p-1.5 text-slate-500">
                        <MoreHorizontal className="h-4 w-4" />
                      </span>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
