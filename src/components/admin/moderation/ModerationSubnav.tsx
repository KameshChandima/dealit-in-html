"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/admin/moderation", label: "Dashboard" },
  { href: "/admin/moderation/reported-content", label: "Reported Content" },
  { href: "/admin/moderation/flags", label: "Flags" },
  { href: "/admin/moderation/user-violations", label: "User Violations" },
  { href: "/admin/moderation/appeals", label: "Appeals" },
  { href: "/admin/moderation/banned-users", label: "Banned Users" },
  { href: "/admin/moderation/banned-items", label: "Banned Items" },
  { href: "/admin/moderation/content-filter", label: "Content Filter" },
  { href: "/admin/moderation/policies", label: "Policies" },
];

export function ModerationSubnav() {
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
