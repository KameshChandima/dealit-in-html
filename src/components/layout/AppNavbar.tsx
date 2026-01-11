"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
    Bell,
    Menu,
    Moon,
    Search,
    Sun,
    X,
    ChevronRight,
    Sparkles,
    Gavel,
    Crown,
    Settings,
    LogOut,
    User,
    Wallet,
    Heart,
    Clock,
    TrendingUp,
} from "lucide-react";

const nav = [
    { name: "Watches", href: "/watches", icon: <Clock className="h-4 w-4" /> },
    { name: "Collections", href: "/collections", icon: <Crown className="h-4 w-4" /> },
    { name: "Auctions", href: "/auctions", icon: <Gavel className="h-4 w-4" /> },
    { name: "About", href: "/about", icon: <Sparkles className="h-4 w-4" /> },
];

const quickLinks = [
    { name: "My Bids", href: "/bids", icon: <TrendingUp className="h-4 w-4" /> },
    { name: "Watchlist", href: "/watchlist", icon: <Heart className="h-4 w-4" /> },
    { name: "Wallet", href: "/wallet", icon: <Wallet className="h-4 w-4" /> },
    { name: "Settings", href: "/settings", icon: <Settings className="h-4 w-4" /> },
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
    const [scrolled, setScrolled] = useState(false);
    const [searchFocused, setSearchFocused] = useState(false);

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

    // Scroll effect
    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 20);
        };
        window.addEventListener("scroll", handleScroll);
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    // Close drawer on route change
    useEffect(() => setMobileOpen(false), [pathname]);

    // Prevent body scroll when mobile menu is open
    useEffect(() => {
        if (mobileOpen) {
            document.body.style.overflow = "hidden";
        } else {
            document.body.style.overflow = "";
        }
        return () => {
            document.body.style.overflow = "";
        };
    }, [mobileOpen]);

    return (
        <>
            {/* ===================== NAVBAR ===================== */}
            <header
                className={cx(
                    "sticky top-0 z-50 transition-all duration-300",
                    scrolled
                        ? "border-b border-white/10 bg-[#080c14]/95 backdrop-blur-xl shadow-[0_4px_30px_rgba(0,0,0,0.3)]"
                        : "border-b border-white/5 bg-transparent backdrop-blur-md"
                )}
            >
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="flex h-16 items-center justify-between sm:h-20">
                        {/* Logo */}
                        <Link href="/landing" className="group flex items-center gap-3">
                            <div className="relative">
                                <div className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-emerald-400 via-emerald-500 to-cyan-500 font-black text-white shadow-lg shadow-emerald-500/25 transition-transform duration-300 group-hover:scale-105 group-hover:rotate-3">
                                    D
                                </div>
                                {/* Glow effect */}
                                <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-emerald-400 to-cyan-500 opacity-0 blur-xl transition-opacity duration-300 group-hover:opacity-50" />
                            </div>
                            <div className="hidden sm:block">
                                <div className="text-base font-black tracking-wide text-white">
                                    DEAL IT
                                </div>
                                <div className="text-[10px] font-medium uppercase tracking-wider text-white/50">
                                    Premium Auctions
                                </div>
                            </div>
                        </Link>

                        {/* Desktop Nav */}
                        <nav className="hidden items-center gap-1 md:flex">
                            {nav.map((n) => {
                                const active = isActive(pathname, n.href);
                                return (
                                    <Link
                                        key={n.name}
                                        href={n.href}
                                        className={cx(
                                            "group relative flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all duration-200",
                                            active
                                                ? "bg-white/10 text-white"
                                                : "text-white/60 hover:bg-white/5 hover:text-white"
                                        )}
                                    >
                                        <span className={cx(
                                            "transition-colors",
                                            active ? "text-emerald-400" : "text-white/40 group-hover:text-emerald-400"
                                        )}>
                                            {n.icon}
                                        </span>
                                        {n.name}
                                        {active && (
                                            <span className="absolute bottom-0 left-1/2 h-0.5 w-8 -translate-x-1/2 rounded-full bg-gradient-to-r from-emerald-400 to-cyan-400" />
                                        )}
                                    </Link>
                                );
                            })}
                        </nav>

                        {/* Right actions */}
                        <div className="flex items-center gap-2 sm:gap-3">
                            {/* Search */}
                            <div className="relative hidden md:block">
                                <div className={cx(
                                    "absolute inset-0 rounded-xl bg-gradient-to-r from-emerald-500/20 to-cyan-500/20 opacity-0 blur-lg transition-opacity duration-300",
                                    searchFocused && "opacity-100"
                                )} />
                                <div className="relative">
                                    <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
                                    <input
                                        type="text"
                                        placeholder="Search auctions..."
                                        onFocus={() => setSearchFocused(true)}
                                        onBlur={() => setSearchFocused(false)}
                                        className={cx(
                                            "w-48 rounded-xl border-2 bg-white/5 py-2.5 pl-11 pr-4 text-sm text-white placeholder:text-white/30 outline-none transition-all duration-300",
                                            searchFocused
                                                ? "w-64 border-emerald-500/50 bg-white/10"
                                                : "border-white/10 hover:border-white/20"
                                        )}
                                    />
                                </div>
                            </div>

                            {/* Notifications */}
                            <button
                                aria-label="Notifications"
                                className="group relative grid h-11 w-11 place-items-center rounded-xl border-2 border-white/10 bg-white/5 text-white/70 transition-all hover:border-white/20 hover:bg-white/10 hover:text-white"
                            >
                                <Bell className="h-5 w-5 transition-transform group-hover:scale-110" />
                                {/* Notification badge */}
                                <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-gradient-to-r from-rose-500 to-orange-500 text-[10px] font-bold text-white shadow-lg shadow-rose-500/30">
                                    3
                                </span>
                            </button>

                            {/* Theme toggle */}
                            <button
                                onClick={toggleTheme}
                                aria-label="Toggle theme"
                                className="group grid h-11 w-11 place-items-center rounded-xl border-2 border-white/10 bg-white/5 text-white/70 transition-all hover:border-white/20 hover:bg-white/10 hover:text-white"
                            >
                                {theme === "dark" ? (
                                    <Sun className="h-5 w-5 transition-transform group-hover:rotate-45 group-hover:scale-110" />
                                ) : (
                                    <Moon className="h-5 w-5 transition-transform group-hover:-rotate-12 group-hover:scale-110" />
                                )}
                            </button>

                            {/* User avatar (desktop) */}
                            <button className="hidden h-11 w-11 items-center justify-center rounded-xl border-2 border-emerald-500/30 bg-gradient-to-br from-emerald-500/10 to-cyan-500/10 text-emerald-400 transition-all hover:border-emerald-500/50 hover:shadow-[0_0_20px_rgba(16,185,129,0.2)] sm:grid">
                                <User className="h-5 w-5" />
                            </button>

                            {/* Mobile hamburger */}
                            <button
                                onClick={() => setMobileOpen(true)}
                                className="grid h-11 w-11 place-items-center rounded-xl border-2 border-white/10 bg-white/5 text-white/70 transition-all hover:border-white/20 hover:bg-white/10 hover:text-white md:hidden"
                                aria-label="Open menu"
                            >
                                <Menu className="h-5 w-5" />
                            </button>
                        </div>
                    </div>
                </div>
            </header>

            {/* ===================== MOBILE DRAWER ===================== */}
            {mobileOpen && (
                <div
                    className="fixed inset-0 z-[100] md:hidden"
                    onClick={() => setMobileOpen(false)}
                >
                    {/* Backdrop */}
                    <div className="absolute inset-0 bg-black/70 backdrop-blur-sm animate-[fadeIn_200ms_ease-out]" />

                    {/* Drawer */}
                    <aside
                        className="absolute left-3 top-3 bottom-3 w-[calc(100%-24px)] max-w-[340px] overflow-hidden rounded-3xl border border-white/10 bg-[#080c14] shadow-[0_40px_150px_rgba(0,0,0,0.8)] animate-[slideIn_300ms_ease-out]"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Background effects */}
                        <div className="pointer-events-none absolute inset-0 overflow-hidden">
                            <div className="absolute -left-20 -top-20 h-64 w-64 rounded-full bg-emerald-500/10 blur-[100px]" />
                            <div className="absolute -right-20 top-1/3 h-64 w-64 rounded-full bg-cyan-500/10 blur-[100px]" />
                            <div className="absolute -bottom-20 left-1/3 h-64 w-64 rounded-full bg-violet-500/8 blur-[100px]" />
                        </div>

                        <div className="relative flex h-full flex-col">
                            {/* Header */}
                            <div className="flex items-center justify-between border-b border-white/10 p-4">
                                <div className="flex items-center gap-3">
                                    <div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-emerald-400 to-cyan-500 font-bold text-white">
                                        D
                                    </div>
                                    <div>
                                        <div className="text-sm font-bold text-white">DEAL IT</div>
                                        <div className="text-[10px] text-white/50">Menu</div>
                                    </div>
                                </div>
                                <button
                                    onClick={() => setMobileOpen(false)}
                                    className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-white/5 text-white/70 transition hover:bg-white/10"
                                    aria-label="Close menu"
                                >
                                    <X className="h-5 w-5" />
                                </button>
                            </div>

                            {/* Search */}
                            <div className="p-4">
                                <div className="relative">
                                    <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
                                    <input
                                        placeholder="Search auctions..."
                                        className="w-full rounded-xl border-2 border-white/10 bg-white/5 py-3 pl-11 pr-4 text-sm text-white placeholder:text-white/40 outline-none transition focus:border-emerald-500/50 focus:bg-white/10"
                                    />
                                </div>
                            </div>

                            {/* Scrollable content */}
                            <div className="flex-1 overflow-y-auto px-4 pb-4">
                                {/* Main Nav */}
                                <div className="mb-4">
                                    <div className="mb-2 text-[10px] font-bold uppercase tracking-wider text-white/40">
                                        Navigation
                                    </div>
                                    <nav className="space-y-1">
                                        {nav.map((n) => {
                                            const active = isActive(pathname, n.href);
                                            return (
                                                <Link
                                                    key={n.name}
                                                    href={n.href}
                                                    className={cx(
                                                        "group flex items-center justify-between rounded-xl border-2 px-4 py-3 transition-all duration-200",
                                                        active
                                                            ? "border-emerald-500/40 bg-emerald-500/10 shadow-[0_0_20px_rgba(16,185,129,0.1)]"
                                                            : "border-transparent bg-white/[0.03] hover:bg-white/5"
                                                    )}
                                                >
                                                    <div className="flex items-center gap-3">
                                                        <span className={cx(
                                                            "grid h-8 w-8 place-items-center rounded-lg transition-colors",
                                                            active
                                                                ? "bg-emerald-500/20 text-emerald-400"
                                                                : "bg-white/10 text-white/50 group-hover:text-white/70"
                                                        )}>
                                                            {n.icon}
                                                        </span>
                                                        <span className={cx(
                                                            "text-sm font-semibold transition-colors",
                                                            active ? "text-white" : "text-white/70"
                                                        )}>
                                                            {n.name}
                                                        </span>
                                                    </div>
                                                    <ChevronRight className={cx(
                                                        "h-4 w-4 transition-all",
                                                        active
                                                            ? "text-emerald-400"
                                                            : "text-white/30 group-hover:translate-x-1 group-hover:text-white/50"
                                                    )} />
                                                </Link>
                                            );
                                        })}
                                    </nav>
                                </div>

                                {/* Quick Links */}
                                <div className="mb-4">
                                    <div className="mb-2 text-[10px] font-bold uppercase tracking-wider text-white/40">
                                        Quick Access
                                    </div>
                                    <nav className="grid grid-cols-2 gap-2">
                                        {quickLinks.map((link) => (
                                            <Link
                                                key={link.name}
                                                href={link.href}
                                                className="group flex flex-col items-center gap-2 rounded-xl border border-white/10 bg-white/[0.02] p-4 transition hover:bg-white/5"
                                            >
                                                <span className="grid h-10 w-10 place-items-center rounded-xl bg-white/10 text-white/50 transition group-hover:bg-white/15 group-hover:text-white/70">
                                                    {link.icon}
                                                </span>
                                                <span className="text-xs font-medium text-white/60 group-hover:text-white/80">
                                                    {link.name}
                                                </span>
                                            </Link>
                                        ))}
                                    </nav>
                                </div>

                                {/* Live auction badge */}
                                <div className="rounded-xl border border-emerald-500/30 bg-gradient-to-r from-emerald-500/10 to-cyan-500/10 p-4">
                                    <div className="flex items-center gap-3">
                                        <div className="relative">
                                            <div className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-500/20">
                                                <Gavel className="h-5 w-5 text-emerald-400" />
                                            </div>
                                            <span className="absolute -right-1 -top-1 flex h-3 w-3">
                                                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                                                <span className="relative inline-flex h-3 w-3 rounded-full bg-emerald-400" />
                                            </span>
                                        </div>
                                        <div>
                                            <div className="text-sm font-bold text-white">12 Live Auctions</div>
                                            <div className="text-xs text-white/50">Bid now before they end</div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Footer */}
                            <div className="border-t border-white/10 p-4">
                                <button className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 py-3 font-semibold text-white transition hover:opacity-90 active:scale-[0.98]">
                                    <User className="h-4 w-4" />
                                    Sign In
                                </button>
                            </div>
                        </div>
                    </aside>
                </div>
            )}

            <style jsx global>{`
                @keyframes fadeIn {
                    from { opacity: 0; }
                    to { opacity: 1; }
                }
                @keyframes slideIn {
                    from {
                        opacity: 0;
                        transform: translateX(-20px);
                    }
                    to {
                        opacity: 1;
                        transform: translateX(0);
                    }
                }
            `}</style>
        </>
    );
}
