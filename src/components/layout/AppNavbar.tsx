

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Bell, Menu, Moon, Search, Sun, X } from "lucide-react";

const nav = [
    { name: "Watches", href: "/watches" },
    { name: "Collections", href: "/collections" },
    { name: "Auctions", href: "/auctions" },
    { name: "About", href: "/about" },
];

function cx(...c: (string | false | null | undefined)[]) {
    return c.filter(Boolean).join(" ");
}

function isActive(pathname: string, href: string) {
    return pathname === href || pathname.startsWith(href + "/");
}

export default function AppNavbar() {
    const pathname = usePathname();
    const [mobileOpen, setMobileOpen] = useState(false);

    // theme toggle
    const [theme, setTheme] = useState<"dark" | "light">("dark");

    useEffect(() => {
        const saved = localStorage.getItem("theme") as "dark" | "light" | null;
        const initial =
            saved ??
            (document.documentElement.classList.contains("dark") ? "dark" : "light");

        setTheme(initial);
        document.documentElement.classList.toggle("dark", initial === "dark");
    }, []);

    const toggleTheme = () => {
        const next = theme === "dark" ? "light" : "dark";
        setTheme(next);
        document.documentElement.classList.toggle("dark", next === "dark");
        localStorage.setItem("theme", next);
    };

    // close drawer on route change
    useEffect(() => setMobileOpen(false), [pathname]);

    return (
        <>
            {/* ===================== NAVBAR ===================== */}
            <header className="sticky top-0 z-50 border-b border-white/10 bg-white/[0.05] backdrop-blur-2xl">
                <div className="flex items-center justify-between px-6 py-5 sm:px-8">
                    {/* Logo */}
                    <Link href="/landing" className="flex items-center gap-3">
                        <div className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-emerald-400 to-cyan-400 text-slate-950 font-black shadow-lg">
                            D
                        </div>
                        <div>
                            <div className="text-sm font-extrabold tracking-wide text-white">
                                DEAL IT
                            </div>
                            <div className="text-xs text-white/60">Premium Auctions</div>
                        </div>
                    </Link>

                    {/* Desktop Nav */}
                    <nav className="hidden items-center gap-10 md:flex">
                        {nav.map((n) => {
                            const active = isActive(pathname, n.href);
                            return (
                                <Link
                                    key={n.name}
                                    href={n.href}
                                    className={cx(
                                        "relative text-sm font-semibold transition",
                                        active ? "text-white" : "text-white/70 hover:text-white"
                                    )}
                                >
                                    {n.name}
                                    {active && (
                                        <span className="absolute -bottom-2 left-0 h-[2px] w-full rounded-full bg-emerald-400" />
                                    )}
                                </Link>
                            );
                        })}
                    </nav>

                    {/* Right actions */}
                    <div className="flex items-center gap-3">
                        {/* Premium search (desktop only) */}
                        <div className="relative hidden md:block">
                            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/50" />
                            <input
                                type="text"
                                placeholder="Search auctions"
                                className="w-56 rounded-2xl border border-white/10 bg-white/5 py-2.5 pl-11 pr-4 text-sm text-white placeholder:text-white/40 outline-none transition focus:border-emerald-400/40 focus:bg-white/10 focus:ring-2 focus:ring-emerald-400/20"
                            />
                        </div>

                        {/* Notifications */}
                        <button
                            aria-label="Notifications"
                            className="relative grid h-11 w-11 place-items-center rounded-2xl border border-white/10 bg-white/5 text-white/80 transition hover:bg-white/10"
                        >
                            <Bell className="h-5 w-5" />
                            {/* subtle dot only */}
                            <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-emerald-400" />
                        </button>

                        {/* Theme toggle (icon only) */}
                        <button
                            onClick={toggleTheme}
                            aria-label="Toggle theme"
                            className="grid h-11 w-11 place-items-center rounded-2xl border border-white/10 bg-white/5 text-white/80 transition hover:bg-white/10"
                        >
                            {theme === "dark" ? (
                                <Sun className="h-5 w-5" />
                            ) : (
                                <Moon className="h-5 w-5" />
                            )}
                        </button>

                        {/* Mobile hamburger */}
                        <button
                            onClick={() => setMobileOpen(true)}
                            className="grid h-11 w-11 place-items-center rounded-2xl border border-white/10 bg-white/5 text-white/80 transition hover:bg-white/10 md:hidden"
                            aria-label="Open menu"
                        >
                            <Menu className="h-5 w-5" />
                        </button>
                    </div>
                </div>
            </header>

            {/* ===================== MOBILE SHEET ===================== */}
            {mobileOpen && (
                <div
                    className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-sm md:hidden"
                    onClick={() => setMobileOpen(false)}
                >
                    <aside
                        className="absolute left-3 top-3 h-[calc(100%-24px)] w-[320px] overflow-hidden rounded-[28px] border border-white/10 bg-[#070A12]/90 shadow-[0_40px_120px_rgba(0,0,0,0.7)]"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* soft glow inside drawer */}
                        <div className="pointer-events-none absolute inset-0">
                            <div className="absolute -left-20 -top-20 h-56 w-56 rounded-full bg-cyan-500/10 blur-3xl" />
                            <div className="absolute -right-20 top-0 h-56 w-56 rounded-full bg-emerald-500/10 blur-3xl" />
                            <div className="absolute inset-0 bg-gradient-to-b from-white/[0.05] to-transparent" />
                        </div>

                        <div className="relative p-5">
                            {/* Header row */}
                            <div className="flex items-center justify-between">
                                <div className="text-base font-bold text-white">Menu</div>
                                <button
                                    onClick={() => setMobileOpen(false)}
                                    className="grid h-10 w-10 place-items-center rounded-2xl border border-white/10 bg-white/5 text-white/80 transition hover:bg-white/10"
                                    aria-label="Close menu"
                                >
                                    <X className="h-5 w-5" />
                                </button>
                            </div>

                            {/* Search (mobile) */}
                            <div className="relative mt-4">
                                <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/45" />
                                <input
                                    placeholder="Search auctions"
                                    className="w-full rounded-2xl border border-white/10 bg-white/5 py-3 pl-11 pr-4 text-sm text-white placeholder:text-white/40 outline-none transition focus:border-emerald-400/40 focus:bg-white/10 focus:ring-2 focus:ring-emerald-400/20"
                                />
                            </div>

                            {/* Nav links */}
                            <nav className="mt-5 space-y-3">
                                {nav.map((n) => {
                                    const active = isActive(pathname, n.href);
                                    return (
                                        <Link
                                            key={n.name}
                                            href={n.href}
                                            className={cx(
                                                "group flex items-center justify-between rounded-2xl border px-4 py-3 text-sm font-semibold transition",
                                                active
                                                    ? "border-emerald-400/25 bg-emerald-400/10 text-white"
                                                    : "border-white/10 bg-white/[0.03] text-white/80 hover:bg-white/5"
                                            )}
                                        >
                                            <span>{n.name}</span>
                                            <span
                                                className={cx(
                                                    "h-2 w-2 rounded-full transition",
                                                    active ? "bg-emerald-400" : "bg-transparent group-hover:bg-white/25"
                                                )}
                                            />
                                        </Link>
                                    );
                                })}
                            </nav>
                        </div>
                    </aside>
                </div>
            )}
        </>
    );
}
