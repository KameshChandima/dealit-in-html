"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/admin/settings/commission", label: "Commission" },
  { href: "/admin/settings/pricing", label: "Pricing" },
  { href: "/admin/settings/fees", label: "Fees" },
  { href: "/admin/settings/payment-methods", label: "Payment Methods" },
  { href: "/admin/settings/discounts", label: "Discounts" },
  { href: "/admin/settings/promotions", label: "Promotions" },
  { href: "/admin/settings/refund-policy", label: "Refund Policy" },
];

export function SettingsSubnav() {
  const pathname = usePathname();

  return (
    <div className="mb-5 overflow-x-auto rounded-xl border border-white/10 bg-[#0f1729] p-2">
      <nav className="flex min-w-max gap-2">
        {links.map((link) => {
          const active = pathname === link.href || pathname.startsWith(`${link.href}/`);
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`rounded-lg px-3 py-1.5 text-sm transition ${
                active
                  ? "bg-cyan-500/20 text-cyan-100"
                  : "text-slate-300 hover:bg-white/5 hover:text-white"
              }`}
            >
              {link.label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
