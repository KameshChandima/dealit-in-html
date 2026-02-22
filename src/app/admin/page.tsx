import Link from "next/link";
import { ArrowRight, ShieldCheck, Users, Gavel, WalletCards } from "lucide-react";
import { mockUsers } from "@/components/admin/users/mockData";

export default function AdminHomePage() {
  const totalUsers = mockUsers.length;
  const activeUsers = mockUsers.filter((user) => user.status === "active").length;
  const totalBids = mockUsers.reduce((sum, user) => sum + user.stats.totalBids, 0);
  const totalAuctions = mockUsers.reduce((sum, user) => sum + user.stats.totalAuctions, 0);

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <section className="rounded-2xl border border-cyan-500/25 bg-[#0d172b] p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-xs font-semibold text-cyan-200">
              <ShieldCheck className="h-3.5 w-3.5" /> Admin Control Center
            </p>
            <h1 className="mt-3 text-2xl font-semibold text-white">Auction Platform Administration</h1>
            <p className="mt-2 max-w-2xl text-sm text-slate-300">
              Start with User Management. Remaining modules are listed in the sidebar and can be enabled one by one.
            </p>
          </div>
          <Link
            href="/admin/users"
            className="inline-flex items-center gap-2 rounded-lg bg-cyan-400 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300"
          >
            Open User Management
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <article className="rounded-xl border border-white/10 bg-[#0c1426] p-4">
          <p className="text-xs uppercase tracking-wide text-slate-400">Total Users</p>
          <p className="mt-2 flex items-center gap-2 text-2xl font-semibold text-white">
            <Users className="h-5 w-5 text-cyan-300" /> {totalUsers.toLocaleString()}
          </p>
        </article>
        <article className="rounded-xl border border-white/10 bg-[#0c1426] p-4">
          <p className="text-xs uppercase tracking-wide text-slate-400">Active Users</p>
          <p className="mt-2 text-2xl font-semibold text-emerald-300">{activeUsers.toLocaleString()}</p>
        </article>
        <article className="rounded-xl border border-white/10 bg-[#0c1426] p-4">
          <p className="text-xs uppercase tracking-wide text-slate-400">Total Auctions</p>
          <p className="mt-2 flex items-center gap-2 text-2xl font-semibold text-white">
            <Gavel className="h-5 w-5 text-fuchsia-300" /> {totalAuctions.toLocaleString()}
          </p>
        </article>
        <article className="rounded-xl border border-white/10 bg-[#0c1426] p-4">
          <p className="text-xs uppercase tracking-wide text-slate-400">Total Bids</p>
          <p className="mt-2 flex items-center gap-2 text-2xl font-semibold text-white">
            <WalletCards className="h-5 w-5 text-amber-300" /> {totalBids.toLocaleString()}
          </p>
        </article>
      </section>
    </div>
  );
}
