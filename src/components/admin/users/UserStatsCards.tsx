import { Ban, Lock, ShieldCheck, TriangleAlert, UsersRound } from "lucide-react";

type Summary = {
  totalUsers: number;
  activeUsers: number;
  suspendedUsers: number;
  bannedUsers: number;
  lockedUsers: number;
  buyers: number;
  sellers: number;
  bothTypes: number;
};

export function UserStatsCards({ summary }: { summary: Summary }) {
  const cards = [
    {
      title: "Total Users",
      value: summary.totalUsers,
      icon: <UsersRound className="h-4 w-4 text-cyan-300" />,
      tone: "text-cyan-200 border-cyan-500/25 bg-cyan-500/5",
    },
    {
      title: "Active",
      value: summary.activeUsers,
      icon: <ShieldCheck className="h-4 w-4 text-emerald-300" />,
      tone: "text-emerald-200 border-emerald-500/25 bg-emerald-500/5",
    },
    {
      title: "Suspended",
      value: summary.suspendedUsers,
      icon: <TriangleAlert className="h-4 w-4 text-amber-300" />,
      tone: "text-amber-200 border-amber-500/25 bg-amber-500/5",
    },
    {
      title: "Banned",
      value: summary.bannedUsers,
      icon: <Ban className="h-4 w-4 text-rose-300" />,
      tone: "text-rose-200 border-rose-500/25 bg-rose-500/5",
    },
    {
      title: "Locked",
      value: summary.lockedUsers,
      icon: <Lock className="h-4 w-4 text-orange-300" />,
      tone: "text-orange-200 border-orange-500/25 bg-orange-500/5",
    },
  ];

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
      {cards.map((card) => (
        <article key={card.title} className={`rounded-xl border p-4 ${card.tone}`}>
          <div className="mb-1 flex items-center justify-between gap-2 text-xs uppercase tracking-wide text-slate-300">
            <span>{card.title}</span>
            {card.icon}
          </div>
          <p className="text-2xl font-semibold text-white">{card.value.toLocaleString()}</p>
        </article>
      ))}
    </div>
  );
}
