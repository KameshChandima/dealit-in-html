"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  Ban,
  CheckCircle2,
  Edit,
  KeyRound,
  Mail,
  MessageCircle,
  ShieldAlert,
  Trash2,
} from "lucide-react";
import {
  deleteUser,
  fetchUserById,
  resetUserPassword,
  setUserStatus,
} from "@/components/admin/users/api";
import { ConfirmDialog } from "@/components/admin/users/ConfirmDialog";
import { EmptyState } from "@/components/admin/users/EmptyState";
import { ToastStack } from "@/components/admin/users/Toast";
import { UserTableSkeleton } from "@/components/admin/users/UserTableSkeleton";
import { useToasts } from "@/components/admin/users/useToasts";
import type { User } from "@/components/admin/users/types";
import {
  formatCurrencyLkr,
  formatDate,
  formatDateTime,
  getUserTypeLabel,
  initialsOf,
  statusStyles,
} from "@/components/admin/users/utils";

type Tab = "personal" | "activity" | "auctions" | "bids" | "payments";

type DialogState =
  | { type: "none" }
  | { type: "suspend" }
  | { type: "ban" }
  | { type: "delete" }
  | { type: "reset" };

const tabs: Array<{ id: Tab; label: string }> = [
  { id: "personal", label: "Personal Information" },
  { id: "activity", label: "Activity History" },
  { id: "auctions", label: "Auctions" },
  { id: "bids", label: "Bids" },
  { id: "payments", label: "Payment History" },
];

export default function UserDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { toasts, addToast, dismiss } = useToasts();
  const [tab, setTab] = useState<Tab>("personal");
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [dialog, setDialog] = useState<DialogState>({ type: "none" });
  const [dialogLoading, setDialogLoading] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);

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

  async function onDialogAction() {
    if (!user || dialog.type === "none") return;
    setDialogLoading(true);
    try {
      if (dialog.type === "suspend") {
        const updated = await setUserStatus(user.id, "suspended");
        setUser(updated);
        addToast("success", "User suspended");
      }
      if (dialog.type === "ban") {
        const updated = await setUserStatus(user.id, "banned");
        setUser(updated);
        addToast("success", "User banned");
      }
      if (dialog.type === "reset") {
        const result = await resetUserPassword(user.id);
        addToast("info", `New password: ${result.password}`);
      }
      if (dialog.type === "delete") {
        await deleteUser(user.id);
        addToast("success", "User deleted");
        router.push("/admin/users");
      }
    } catch (err) {
      addToast("error", err instanceof Error ? err.message : "Action failed");
    } finally {
      setDialog({ type: "none" });
      setDialogLoading(false);
    }
  }

  function renderDialog() {
    if (dialog.type === "none" || !user) return null;

    if (dialog.type === "suspend") {
      return (
        <ConfirmDialog
          open
          title="Suspend user"
          description={`Suspend ${user.firstName} ${user.lastName}?`}
          confirmLabel="Suspend"
          confirmClassName="bg-amber-400 hover:bg-amber-300"
          loading={dialogLoading}
          onCloseAction={() => setDialog({ type: "none" })}
          onConfirmAction={onDialogAction}
        />
      );
    }

    if (dialog.type === "ban") {
      return (
        <ConfirmDialog
          open
          title="Ban user"
          description={`Ban ${user.firstName} ${user.lastName}?`}
          confirmLabel="Ban User"
          loading={dialogLoading}
          onCloseAction={() => setDialog({ type: "none" })}
          onConfirmAction={onDialogAction}
        />
      );
    }

    if (dialog.type === "reset") {
      return (
        <ConfirmDialog
          open
          title="Reset password"
          description={`Generate a new password for ${user.firstName} ${user.lastName}?`}
          confirmLabel="Reset Password"
          confirmClassName="bg-cyan-400 hover:bg-cyan-300"
          loading={dialogLoading}
          onCloseAction={() => setDialog({ type: "none" })}
          onConfirmAction={onDialogAction}
        />
      );
    }

    return (
      <ConfirmDialog
        open
        title="Delete user"
        description={`Delete ${user.firstName} ${user.lastName}? This cannot be undone.`}
        confirmLabel="Delete User"
        loading={dialogLoading}
        onCloseAction={() => setDialog({ type: "none" })}
        onConfirmAction={onDialogAction}
      />
    );
  }

  if (loading) {
    return <UserTableSkeleton />;
  }

  if (error || !user) {
    return (
      <EmptyState
        title="User not found"
        description={error ?? "The user may have been deleted."}
        actionLabel="Back to users"
        onAction={() => router.push("/admin/users")}
      />
    );
  }

  const status = statusStyles[user.status];

  return (
    <div className="mx-auto max-w-7xl space-y-5">
      <ToastStack toasts={toasts} onDismissAction={dismiss} />
      {renderDialog()}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href="/admin/users" className="inline-flex items-center gap-2 text-sm text-slate-300 hover:text-white">
          <ArrowLeft className="h-4 w-4" /> Back to users
        </Link>
        <div className="flex flex-wrap gap-2">
          <Link
            href={`/admin/users/${user.id}/edit`}
            className="inline-flex items-center gap-2 rounded-lg border border-white/15 px-3 py-2 text-sm text-slate-100 transition hover:bg-white/10"
          >
            <Edit className="h-4 w-4" /> Edit
          </Link>
          <button
            type="button"
            onClick={() => setDialog({ type: "suspend" })}
            className="inline-flex items-center gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-sm text-amber-200 transition hover:bg-amber-500/20"
          >
            <ShieldAlert className="h-4 w-4" /> Suspend
          </button>
          <button
            type="button"
            onClick={() => setDialog({ type: "ban" })}
            className="inline-flex items-center gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-sm text-rose-200 transition hover:bg-rose-500/20"
          >
            <Ban className="h-4 w-4" /> Ban
          </button>
          <button
            type="button"
            onClick={() => setDialog({ type: "reset" })}
            className="inline-flex items-center gap-2 rounded-lg border border-cyan-500/30 bg-cyan-500/10 px-3 py-2 text-sm text-cyan-200 transition hover:bg-cyan-500/20"
          >
            <KeyRound className="h-4 w-4" /> Reset Password
          </button>
          <button
            type="button"
            onClick={() => setDialog({ type: "delete" })}
            className="inline-flex items-center gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-sm text-rose-200 transition hover:bg-rose-500/20"
          >
            <Trash2 className="h-4 w-4" /> Delete
          </button>
          <button
            type="button"
            onClick={() => addToast("info", `Message panel opening for ${user.firstName}`)}
            className="inline-flex items-center gap-2 rounded-lg border border-white/15 px-3 py-2 text-sm text-slate-100 transition hover:bg-white/10"
          >
            <MessageCircle className="h-4 w-4" /> Message User
          </button>
        </div>
      </div>

      <section className="grid gap-4 lg:grid-cols-[1.2fr,1fr]">
        <article className="rounded-2xl border border-white/10 bg-[#0c1426] p-5">
          <div className="flex items-start gap-3">
            <div className="grid h-14 w-14 place-items-center rounded-full bg-cyan-500/20 text-lg font-semibold text-cyan-200">
              {initialsOf(user)}
            </div>
            <div>
              <h1 className="text-xl font-semibold text-white">{user.firstName} {user.lastName}</h1>
              <p className="mt-1 text-sm text-slate-300">@{user.username}</p>
              <p className="mt-1 inline-flex items-center gap-1 text-sm text-slate-300">
                <Mail className="h-4 w-4" /> {user.email}
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs ${status.badge}`}>
                  {user.status === "active" ? <CheckCircle2 className="h-3 w-3" /> : null}
                  {status.label}
                </span>
                <span className="rounded-full border border-white/15 bg-white/5 px-2 py-0.5 text-xs text-slate-300">
                  {getUserTypeLabel(user.userType)}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
            <p className="text-slate-400">Phone <span className="ml-2 text-slate-100">{user.phone || "-"}</span></p>
            <p className="text-slate-400">Joined <span className="ml-2 text-slate-100">{formatDate(user.joinDate)}</span></p>
            <p className="text-slate-400">Last login <span className="ml-2 text-slate-100">{formatDateTime(user.lastLogin)}</span></p>
            <p className="text-slate-400">
              Verification
              <span className="ml-2 text-slate-100">
                E:{user.verification.emailVerified ? "Yes" : "No"} P:{user.verification.phoneVerified ? "Yes" : "No"} ID:{user.verification.idVerified ? "Yes" : "No"}
              </span>
            </p>
          </div>
        </article>

        <article className="grid gap-3 rounded-2xl border border-white/10 bg-[#0c1426] p-5 sm:grid-cols-2">
          <Stat label="Total Auctions" value={user.stats.totalAuctions.toLocaleString()} />
          <Stat label="Total Bids" value={user.stats.totalBids.toLocaleString()} />
          <Stat label="Items Won" value={user.stats.totalItemsWon.toLocaleString()} />
          <Stat label="Total Spent" value={formatCurrencyLkr(user.stats.totalSpent)} />
          <Stat label="Success Rate" value={`${user.stats.successRate}%`} />
        </article>
      </section>

      <section className="rounded-2xl border border-white/10 bg-[#0c1426] p-4">
        <div className="mb-4 flex flex-wrap gap-2 border-b border-white/10 pb-3">
          {tabs.map((item) => (
            <button
              type="button"
              key={item.id}
              onClick={() => setTab(item.id)}
              className={`rounded-lg px-3 py-1.5 text-sm transition ${
                tab === item.id ? "bg-cyan-500/15 text-cyan-200" : "text-slate-300 hover:bg-white/10"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {tab === "personal" ? (
          <div className="grid gap-3 text-sm sm:grid-cols-2">
            <InfoRow label="Bio" value={user.bio || "-"} />
            <InfoRow label="Address" value={user.address?.line1 || "-"} />
            <InfoRow label="City" value={user.address?.city || "-"} />
            <InfoRow label="State" value={user.address?.state || "-"} />
            <InfoRow label="Postal Code" value={user.address?.postalCode || "-"} />
            <InfoRow label="Country" value={user.address?.country || "-"} />
          </div>
        ) : null}

        {tab === "activity" ? (
          <div className="space-y-3">
            {user.activities.map((activity) => (
              <article key={activity.id} className="rounded-lg border border-white/10 bg-white/[0.02] p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-medium text-white">{activity.action}</p>
                  <p className="text-xs text-slate-400">{formatDateTime(activity.timestamp)}</p>
                </div>
                <p className="mt-1 text-sm text-slate-300">{activity.details}</p>
              </article>
            ))}
          </div>
        ) : null}

        {tab === "auctions" ? (
          <div className="overflow-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-white/10 text-xs uppercase tracking-wide text-slate-400">
                  <th className="py-2">Auction</th>
                  <th className="py-2">Status</th>
                  <th className="py-2">Starting Price</th>
                  <th className="py-2">Current Bid</th>
                  <th className="py-2">Ends</th>
                </tr>
              </thead>
              <tbody>
                {user.auctions.map((auction) => (
                  <tr key={auction.id} className="border-b border-white/5">
                    <td className="py-2 text-white">{auction.title}</td>
                    <td className="py-2 capitalize text-slate-300">{auction.status}</td>
                    <td className="py-2 text-slate-300">{formatCurrencyLkr(auction.startingPrice)}</td>
                    <td className="py-2 text-slate-300">{formatCurrencyLkr(auction.currentBid)}</td>
                    <td className="py-2 text-slate-300">{formatDateTime(auction.endsAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}

        {tab === "bids" ? (
          <div className="overflow-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-white/10 text-xs uppercase tracking-wide text-slate-400">
                  <th className="py-2">Auction</th>
                  <th className="py-2">Amount</th>
                  <th className="py-2">Placed At</th>
                  <th className="py-2">Status</th>
                </tr>
              </thead>
              <tbody>
                {user.bids.map((bid) => (
                  <tr key={bid.id} className="border-b border-white/5">
                    <td className="py-2 text-white">{bid.auctionTitle}</td>
                    <td className="py-2 text-slate-300">{formatCurrencyLkr(bid.amount)}</td>
                    <td className="py-2 text-slate-300">{formatDateTime(bid.placedAt)}</td>
                    <td className="py-2 capitalize text-slate-300">{bid.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}

        {tab === "payments" ? (
          <div className="overflow-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-white/10 text-xs uppercase tracking-wide text-slate-400">
                  <th className="py-2">Type</th>
                  <th className="py-2">Amount</th>
                  <th className="py-2">Method</th>
                  <th className="py-2">Status</th>
                  <th className="py-2">Date</th>
                </tr>
              </thead>
              <tbody>
                {user.payments.map((payment) => (
                  <tr key={payment.id} className="border-b border-white/5">
                    <td className="py-2 capitalize text-white">{payment.type}</td>
                    <td className="py-2 text-slate-300">{formatCurrencyLkr(payment.amount)}</td>
                    <td className="py-2 text-slate-300">{payment.method}</td>
                    <td className="py-2 capitalize text-slate-300">{payment.status}</td>
                    <td className="py-2 text-slate-300">{formatDateTime(payment.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
      </section>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-white/10 bg-white/[0.03] p-3">
      <p className="text-xs uppercase tracking-wide text-slate-400">{label}</p>
      <p className="mt-1 text-lg font-semibold text-white">{value}</p>
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <p className="rounded-lg border border-white/10 bg-white/[0.02] p-3 text-sm text-slate-300">
      <span className="mr-2 text-xs uppercase tracking-wide text-slate-400">{label}:</span>
      {value}
    </p>
  );
}
