"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { FormEvent, ReactNode, useEffect, useMemo, useState } from "react";
import {
  BarChart3,
  ChevronLeft,
  ChevronRight,
  Gavel,
  HandCoins,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  Shield,
  ShieldCheck,
  SquareUserRound,
  UserCog,
  WalletCards,
  FileText,
  FolderCog,
  LifeBuoy,
} from "lucide-react";
import {
  ADMIN_EMAIL,
  ADMIN_PASSWORD,
  isAdminLoggedIn,
  loginAdmin,
  logoutAdmin,
  subscribeAdminAuth,
} from "@/components/admin/auth";

type NavItem = {
  title: string;
  href?: string;
  icon: ReactNode;
};

const navItems: NavItem[] = [
  { title: "Dashboard & Analytics", href: "/admin", icon: <LayoutDashboard className="h-4 w-4" /> },
  { title: "User Management", href: "/admin/users", icon: <UserCog className="h-4 w-4" /> },
  { title: "Auction Management", href: "/admin/auctions", icon: <Gavel className="h-4 w-4" /> },
  { title: "Bidding & Transactions", href: "/admin/bids", icon: <HandCoins className="h-4 w-4" /> },
  { title: "Support Issues", href: "/admin/support-issues", icon: <LifeBuoy className="h-4 w-4" /> },
  { title: "Categories", href: "/admin/categories", icon: <FolderCog className="h-4 w-4" /> },
  { title: "Items", href: "/admin/items", icon: <FolderCog className="h-4 w-4" /> },
  { title: "Featured Items", href: "/admin/featured-items", icon: <FolderCog className="h-4 w-4" /> },
  { title: "Commission & Pricing", href: "/admin/settings/commission", icon: <WalletCards className="h-4 w-4" /> },
  { title: "Content Management", href: "/admin/content", icon: <FileText className="h-4 w-4" /> },
  { title: "Reports & Monitoring", href: "/admin/reports", icon: <BarChart3 className="h-4 w-4" /> },
  { title: "Settings & Config", href: "/admin/settings/pricing", icon: <Settings className="h-4 w-4" /> },
  { title: "Moderation & Compliance", href: "/admin/moderation", icon: <Shield className="h-4 w-4" /> },
];

export default function AdminPanelLayout({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [loggedIn, setLoggedIn] = useState(isAdminLoggedIn());
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    setLoggedIn(isAdminLoggedIn());
    const unsubscribe = subscribeAdminAuth(() => setLoggedIn(isAdminLoggedIn()));
    return unsubscribe;
  }, []);

  const activeSection = useMemo(() => {
    if (pathname.startsWith("/admin/users")) return "User Management";
    if (pathname.startsWith("/admin/auctions")) return "Auction Management";
    if (pathname.startsWith("/admin/bids") || pathname.startsWith("/admin/transactions") || pathname.startsWith("/admin/disputes")) return "Bidding & Transactions";
    if (pathname.startsWith("/admin/support-issues")) return "Support Issues";
    if (pathname.startsWith("/admin/categories")) return "Categories";
    if (pathname.startsWith("/admin/items")) return "Items";
    if (pathname.startsWith("/admin/featured-items")) return "Featured Items";
    if (pathname.startsWith("/admin/settings/commission")) return "Commission & Pricing";
    if (pathname.startsWith("/admin/settings")) return "Settings & Config";
    if (pathname.startsWith("/admin/content")) return "Content Management";
    if (pathname.startsWith("/admin/reports") || pathname.startsWith("/admin/monitoring")) return "Reports & Monitoring";
    if (pathname.startsWith("/admin/moderation") || pathname.startsWith("/admin/compliance")) return "Moderation & Compliance";
    if (pathname === "/admin") return "Dashboard & Analytics";
    return "Admin Panel";
  }, [pathname]);

  function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const ok = loginAdmin(email, password);
    if (!ok) {
      setError("Invalid admin credentials");
      return;
    }
    setError("");
    router.push("/admin");
  }

  if (!loggedIn) {
    return (
      <div className="grid min-h-screen place-items-center bg-[#060b16] p-6 text-slate-100">
        <form
          onSubmit={handleLogin}
          className="w-full max-w-md rounded-2xl border border-cyan-500/25 bg-[#0d1425] p-6 shadow-[0_20px_80px_rgba(0,0,0,0.45)]"
        >
          <div className="mb-5 flex items-center gap-3">
            <div className="rounded-lg bg-cyan-400/20 p-2 text-cyan-300">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-semibold text-white">Admin Panel Login</h1>
              <p className="text-xs text-slate-400">Authorized administrators only</p>
            </div>
          </div>

          <label className="mb-3 block text-sm text-slate-300">
            Email
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder={ADMIN_EMAIL}
              className="mt-1 w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white outline-none ring-cyan-400/40 transition focus:ring"
              required
            />
          </label>
          <label className="mb-2 block text-sm text-slate-300">
            Password
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder={ADMIN_PASSWORD}
              className="mt-1 w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white outline-none ring-cyan-400/40 transition focus:ring"
              required
            />
          </label>

          {error && <p className="mt-2 text-sm text-rose-300">{error}</p>}

          <button
            type="submit"
            className="mt-5 w-full rounded-lg bg-cyan-400 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300"
          >
            Login as Admin
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#060b16] text-slate-100">
      <div className="flex min-h-screen">
        <aside
          className={`fixed inset-y-0 left-0 z-40 border-r border-white/10 bg-[#0b1220] transition-all duration-300 md:static ${
            collapsed ? "md:w-20" : "md:w-72"
          } ${mobileOpen ? "w-72 translate-x-0" : "w-72 -translate-x-full md:translate-x-0"}`}
        >
          <div className="flex h-16 items-center justify-between border-b border-white/10 px-4">
            <div className={`flex items-center gap-2 ${collapsed ? "md:justify-center" : ""}`}>
              <div className="rounded-lg bg-cyan-500/20 p-2 text-cyan-300">
                <SquareUserRound className="h-5 w-5" />
              </div>
              {!collapsed && <span className="text-sm font-semibold">Dealit Admin</span>}
            </div>
            <button
              type="button"
              onClick={() => setCollapsed((value) => !value)}
              className="hidden rounded-md p-1 text-slate-300 transition hover:bg-white/10 md:block"
            >
              {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
            </button>
          </div>

          <nav className="h-[calc(100%-4rem)] overflow-y-auto px-3 py-4">
            <ul className="space-y-1">
              {navItems.map((item) => {
                const active = item.href ? pathname === item.href || pathname.startsWith(`${item.href}/`) : false;
                if (!item.href) {
                  return (
                    <li key={item.title}>
                      <span
                        className={`flex items-center gap-3 rounded-lg border border-transparent px-3 py-2 text-sm text-slate-400 ${
                          collapsed ? "md:justify-center" : ""
                        }`}
                        title={item.title}
                      >
                        {item.icon}
                        {!collapsed && <span className="truncate">{item.title}</span>}
                      </span>
                    </li>
                  );
                }
                return (
                  <li key={item.title}>
                    <Link
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className={`flex items-center gap-3 rounded-lg border px-3 py-2 text-sm transition ${
                        active
                          ? "border-cyan-500/40 bg-cyan-500/10 text-cyan-200"
                          : "border-transparent text-slate-300 hover:border-white/10 hover:bg-white/5"
                      } ${collapsed ? "md:justify-center" : ""}`}
                      title={item.title}
                    >
                      {item.icon}
                      {!collapsed && <span className="truncate">{item.title}</span>}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        </aside>

        <div className="flex min-h-screen min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-white/10 bg-[#0d1629]/95 px-4 backdrop-blur md:px-6">
            <div className="flex items-center gap-3">
              <button
                type="button"
                className="rounded-md p-1 text-slate-300 transition hover:bg-white/10 md:hidden"
                onClick={() => setMobileOpen((value) => !value)}
              >
                <Menu className="h-5 w-5" />
              </button>
              <div>
                <p className="text-sm font-semibold text-white">{activeSection}</p>
                <p className="text-xs text-slate-400">Manage and monitor platform operations</p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                logoutAdmin();
                router.push("/admin");
              }}
              className="inline-flex items-center gap-2 rounded-lg border border-white/15 px-3 py-1.5 text-xs text-slate-100 transition hover:bg-white/10"
            >
              <LogOut className="h-3.5 w-3.5" /> Logout
            </button>
          </header>

          <main className="flex-1 p-4 md:p-6">{children}</main>
        </div>
      </div>

      {mobileOpen && (
        <button
          type="button"
          aria-label="Close sidebar"
          className="fixed inset-0 z-30 bg-black/50 md:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <div className="pointer-events-none fixed bottom-0 left-0 right-0 h-48 bg-[radial-gradient(circle_at_bottom,rgba(6,182,212,0.16),transparent_55%)]" />
      <div className="pointer-events-none fixed inset-0 bg-[linear-gradient(rgba(148,163,184,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(148,163,184,0.04)_1px,transparent_1px)] bg-[size:36px_36px]" />
    </div>
  );
}
