"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/admin/reports", label: "Overview" },
  { href: "/admin/reports/user-activity", label: "User Activity" },
  { href: "/admin/reports/auction-performance", label: "Auction Performance" },
  { href: "/admin/reports/transaction-reports", label: "Transactions" },
  { href: "/admin/reports/fraud-detection", label: "Fraud Detection" },
  { href: "/admin/reports/custom-reports", label: "Custom Reports" },
  { href: "/admin/reports/scheduled-reports", label: "Scheduled Reports" },
];

export function ReportsSubnav() {
  const pathname = usePathname();

  return (
    <div className="mb-5 overflow-x-auto rounded-xl border border-white/10 bg-[#0f1729] p-2">
      <nav className="flex min-w-max gap-2">
        {links.map((link) => {
          const active = pathname === link.href || pathname.startsWith(`${link.href}/`);
          return (
            <Link key={link.href} href={link.href} className={`rounded-lg px-3 py-1.5 text-sm transition ${active ? "bg-cyan-500/20 text-cyan-100" : "text-slate-300 hover:bg-white/5 hover:text-white"}`}>
              {link.label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
