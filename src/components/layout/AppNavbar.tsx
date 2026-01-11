"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, useRef } from "react";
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
    User,
    Wallet,
    Heart,
    Clock,
    TrendingUp,
    LogOut,
    HelpCircle,
    Shield,
    CreditCard,
    Package,
    CheckCircle2,
    AlertCircle,
    Info,
    Trophy,
    Eye,
    ChevronDown,
    ExternalLink,
    Trash2,
    BellOff,
} from "lucide-react";

// ============================================================
// Navigation Items
// ============================================================
const nav = [
    { name: "Watches", href: "/watches", icon: Clock },
    { name: "Collections", href: "/collections", icon: Crown },
    { name: "Auctions", href: "/auctions", icon: Gavel },
    { name: "About", href: "/about", icon: Sparkles },
];

const quickLinks = [
    { name: "My Bids", href: "/bids", icon: TrendingUp },
    { name: "Watchlist", href: "/watchlist", icon: Heart },
    { name: "Wallet", href: "/wallet", icon: Wallet },
    { name: "Settings", href: "/settings", icon: Settings },
];

// ============================================================
// Mock Data
// ============================================================
const initialNotifications = [
    {
        id: "1",
        type: "bid" as const,
        title: "You've been outbid!",
        message: "Someone placed a higher bid on Rolex Submariner",
        time: "2 min ago",
        read: false,
        link: "/auctions/lot-001",
        icon: AlertCircle,
        color: "rose" as const,
    },
    {
        id: "2",
        type: "win" as const,
        title: "Congratulations! 🎉",
        message: "You won the auction for Omega Speedmaster",
        time: "1 hour ago",
        read: false,
        link: "/auctions/lot-002",
        icon: Trophy,
        color: "emerald" as const,
    },
    {
        id: "3",
        type: "reminder" as const,
        title: "Auction ending soon",
        message: "Patek Philippe auction ends in 30 minutes",
        time: "30 min ago",
        read: false,
        link: "/auctions/lot-003",
        icon: Clock,
        color: "amber" as const,
    },
    {
        id: "4",
        type: "system" as const,
        title: "Payment confirmed",
        message: "Your payment of LKR 2,850,000 was successful",
        time: "2 hours ago",
        read: true,
        link: "/wallet",
        icon: CheckCircle2,
        color: "cyan" as const,
    },
    {
        id: "5",
        type: "info" as const,
        title: "New collection available",
        message: "Vintage Rolex collection is now live",
        time: "5 hours ago",
        read: true,
        link: "/collections/vintage-rolex",
        icon: Info,
        color: "violet" as const,
    },
];

const mockUser = {
    name: "John Doe",
    email: "john.doe@example.com",
    avatar: null,
    initials: "JD",
    verified: true,
    memberSince: "2024",
    stats: {
        bidsWon: 12,
        activeBids: 5,
        watchlist: 23,
    },
};

type NotificationType = typeof initialNotifications[number];
type ColorType = "rose" | "emerald" | "amber" | "cyan" | "violet";

// ============================================================
// Utility Functions
// ============================================================
function cx(...c: (string | false | null | undefined)[]) {
    return c.filter(Boolean).join(" ");
}

function isActive(pathname: string, href: string) {
    return pathname === href || pathname.startsWith(href + "/");
}

const colorMap: Record<ColorType, string> = {
    rose: "bg-rose-500/20 text-rose-400 border-rose-500/30",
    emerald: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
    amber: "bg-amber-500/20 text-amber-400 border-amber-500/30",
    cyan: "bg-cyan-500/20 text-cyan-400 border-cyan-500/30",
    violet: "bg-violet-500/20 text-violet-400 border-violet-500/30",
};

// ============================================================
// Notification Panel Component
// ============================================================
function NotificationPanel({
    isOpen,
    onClose,
    notifications,
    onMarkAsRead,
    onMarkAllAsRead,
    onDelete,
}: {
    isOpen: boolean;
    onClose: () => void;
    notifications: NotificationType[];
    onMarkAsRead: (id: string) => void;
    onMarkAllAsRead: () => void;
    onDelete: (id: string) => void;
}) {
    const panelRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!isOpen) return;
        const handleClickOutside = (e: MouseEvent) => {
            if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
                onClose();
            }
        };
        const handleEscape = (e: KeyboardEvent) => {
            if (e.key === "Escape") onClose();
        };
        document.addEventListener("mousedown", handleClickOutside);
        document.addEventListener("keydown", handleEscape);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
            document.removeEventListener("keydown", handleEscape);
        };
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    const unreadCount = notifications.filter((n) => !n.read).length;

    return (
        <div
            ref={panelRef}
            className="absolute right-0 top-full mt-2 w-[380px] overflow-hidden rounded-2xl border border-white/10 bg-[#0c1220] shadow-[0_20px_70px_rgba(0,0,0,0.6)] animate-[dropdownIn_200ms_ease-out]"
        >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
                <div className="flex items-center gap-2">
                    <Bell className="h-5 w-5 text-emerald-400" />
                    <span className="font-bold text-white">Notifications</span>
                    {unreadCount > 0 && (
                        <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-xs font-bold text-emerald-400">
                            {unreadCount} new
                        </span>
                    )}
                </div>
                <div className="flex items-center gap-1">
                    {unreadCount > 0 && (
                        <button
                            onClick={onMarkAllAsRead}
                            className="rounded-lg px-2 py-1 text-xs font-medium text-white/50 transition hover:bg-white/10 hover:text-white"
                        >
                            Mark all read
                        </button>
                    )}
                    <button
                        onClick={onClose}
                        className="grid h-8 w-8 place-items-center rounded-lg text-white/50 transition hover:bg-white/10 hover:text-white"
                    >
                        <X className="h-4 w-4" />
                    </button>
                </div>
            </div>

            {/* Notifications List */}
            <div className="max-h-[400px] overflow-y-auto">
                {notifications.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-12 text-center">
                        <div className="grid h-16 w-16 place-items-center rounded-2xl bg-white/5">
                            <BellOff className="h-8 w-8 text-white/30" />
                        </div>
                        <p className="mt-4 text-sm font-medium text-white/50">No notifications</p>
                        <p className="mt-1 text-xs text-white/30">You&apos;re all caught up!</p>
                    </div>
                ) : (
                    <div className="divide-y divide-white/5">
                        {notifications.map((notification) => {
                            const IconComponent = notification.icon;
                            return (
                                <div
                                    key={notification.id}
                                    className={cx(
                                        "group relative flex gap-3 p-4 transition hover:bg-white/5",
                                        !notification.read && "bg-white/[0.02]"
                                    )}
                                >
                                    {!notification.read && (
                                        <div className="absolute left-1.5 top-1/2 h-2 w-2 -translate-y-1/2 rounded-full bg-emerald-400" />
                                    )}

                                    <div className={cx(
                                        "grid h-10 w-10 shrink-0 place-items-center rounded-xl border",
                                        colorMap[notification.color]
                                    )}>
                                        <IconComponent className="h-5 w-5" />
                                    </div>

                                    <div className="min-w-0 flex-1">
                                        <Link href={notification.link} onClick={onClose} className="block">
                                            <p className={cx(
                                                "text-sm font-semibold",
                                                notification.read ? "text-white/70" : "text-white"
                                            )}>
                                                {notification.title}
                                            </p>
                                            <p className="mt-0.5 text-xs text-white/50 line-clamp-2">{notification.message}</p>
                                            <p className="mt-1 text-[10px] text-white/30">{notification.time}</p>
                                        </Link>
                                    </div>

                                    <div className="flex shrink-0 flex-col gap-1 opacity-0 transition group-hover:opacity-100">
                                        {!notification.read && (
                                            <button
                                                onClick={() => onMarkAsRead(notification.id)}
                                                className="grid h-7 w-7 place-items-center rounded-lg text-white/40 transition hover:bg-white/10 hover:text-emerald-400"
                                                title="Mark as read"
                                            >
                                                <Eye className="h-3.5 w-3.5" />
                                            </button>
                                        )}
                                        <button
                                            onClick={() => onDelete(notification.id)}
                                            className="grid h-7 w-7 place-items-center rounded-lg text-white/40 transition hover:bg-white/10 hover:text-rose-400"
                                            title="Delete"
                                        >
                                            <Trash2 className="h-3.5 w-3.5" />
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Footer */}
            <div className="border-t border-white/10 p-3">
                <Link
                    href="/notifications"
                    onClick={onClose}
                    className="flex items-center justify-center gap-2 rounded-xl bg-white/5 py-2.5 text-sm font-medium text-white/70 transition hover:bg-white/10 hover:text-white"
                >
                    View all notifications
                    <ExternalLink className="h-4 w-4" />
                </Link>
            </div>
        </div>
    );
}

// ============================================================
// Profile Dropdown Component
// ============================================================
function ProfileDropdown({
    isOpen,
    onClose,
    user,
    onLogout,
}: {
    isOpen: boolean;
    onClose: () => void;
    user: typeof mockUser;
    onLogout: () => void;
}) {
    const dropdownRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!isOpen) return;
        const handleClickOutside = (e: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
                onClose();
            }
        };
        const handleEscape = (e: KeyboardEvent) => {
            if (e.key === "Escape") onClose();
        };
        document.addEventListener("mousedown", handleClickOutside);
        document.addEventListener("keydown", handleEscape);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
            document.removeEventListener("keydown", handleEscape);
        };
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    const menuItems = [
        { label: "My Profile", href: "/profile", icon: User },
        { label: "My Bids", href: "/bids", icon: Gavel, badge: user.stats.activeBids },
        { label: "Watchlist", href: "/watchlist", icon: Heart, badge: user.stats.watchlist },
        { label: "Wallet", href: "/wallet", icon: Wallet },
        { label: "Orders", href: "/orders", icon: Package },
        { label: "Payment Methods", href: "/payments", icon: CreditCard },
        { divider: true },
        { label: "Settings", href: "/settings", icon: Settings },
        { label: "Help & Support", href: "/help", icon: HelpCircle },
        { label: "Privacy & Security", href: "/privacy", icon: Shield },
    ];

    return (
        <div
            ref={dropdownRef}
            className="absolute right-0 top-full mt-2 w-[300px] overflow-hidden rounded-2xl border border-white/10 bg-[#0c1220] shadow-[0_20px_70px_rgba(0,0,0,0.6)] animate-[dropdownIn_200ms_ease-out]"
        >
            {/* User Info */}
            <div className="border-b border-white/10 p-4">
                <div className="flex items-center gap-3">
                    <div className="relative">
                        <div className="grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-emerald-500 to-cyan-500 text-lg font-bold text-white">
                            {user.initials}
                        </div>
                        {user.verified && (
                            <div className="absolute -bottom-1 -right-1 grid h-6 w-6 place-items-center rounded-full bg-[#0c1220] ring-2 ring-[#0c1220]">
                                <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                            </div>
                        )}
                    </div>
                    <div className="min-w-0 flex-1">
                        <p className="truncate font-bold text-white">{user.name}</p>
                        <p className="truncate text-sm text-white/50">{user.email}</p>
                        <p className="text-xs text-white/30">Member since {user.memberSince}</p>
                    </div>
                </div>

                {/* Stats */}
                <div className="mt-4 grid grid-cols-3 gap-2">
                    <div className="rounded-xl bg-white/5 p-2 text-center">
                        <p className="text-lg font-bold text-emerald-400">{user.stats.bidsWon}</p>
                        <p className="text-[10px] text-white/40">Won</p>
                    </div>
                    <div className="rounded-xl bg-white/5 p-2 text-center">
                        <p className="text-lg font-bold text-cyan-400">{user.stats.activeBids}</p>
                        <p className="text-[10px] text-white/40">Active</p>
                    </div>
                    <div className="rounded-xl bg-white/5 p-2 text-center">
                        <p className="text-lg font-bold text-violet-400">{user.stats.watchlist}</p>
                        <p className="text-[10px] text-white/40">Watching</p>
                    </div>
                </div>
            </div>

            {/* Menu Items */}
            <div className="max-h-[280px] overflow-y-auto p-2">
                {menuItems.map((item, index) => {
                    if ('divider' in item && item.divider) {
                        return <div key={index} className="my-2 border-t border-white/10" />;
                    }

                    const IconComponent = item.icon!;

                    return (
                        <Link
                            key={item.href}
                            href={item.href!}
                            onClick={onClose}
                            className="group flex items-center justify-between rounded-xl px-3 py-2.5 transition hover:bg-white/5"
                        >
                            <div className="flex items-center gap-3">
                                <div className="grid h-8 w-8 place-items-center rounded-lg bg-white/5 text-white/50 transition group-hover:bg-white/10 group-hover:text-white">
                                    <IconComponent className="h-4 w-4" />
                                </div>
                                <span className="text-sm font-medium text-white/70 transition group-hover:text-white">
                                    {item.label}
                                </span>
                            </div>
                            {item.badge !== undefined && (
                                <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-xs font-bold text-emerald-400">
                                    {item.badge}
                                </span>
                            )}
                        </Link>
                    );
                })}
            </div>

            {/* Logout */}
            <div className="border-t border-white/10 p-2">
                <button
                    onClick={() => { onLogout(); onClose(); }}
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-rose-400 transition hover:bg-rose-500/10"
                >
                    <div className="grid h-8 w-8 place-items-center rounded-lg bg-rose-500/10">
                        <LogOut className="h-4 w-4" />
                    </div>
                    <span className="text-sm font-medium">Sign Out</span>
                </button>
            </div>
        </div>
    );
}

// ============================================================
// Main Navbar Component
// ============================================================
export default function AppNavbar() {
    const pathname = usePathname();
    const [mobileOpen, setMobileOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const [searchFocused, setSearchFocused] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [theme, setTheme] = useState<"dark" | "light">("dark");
    const [notificationsOpen, setNotificationsOpen] = useState(false);
    const [profileOpen, setProfileOpen] = useState(false);
    const [notifications, setNotifications] = useState(initialNotifications);

    const unreadCount = notifications.filter((n) => !n.read).length;

    useEffect(() => {
        const saved = localStorage.getItem("theme") as "dark" | "light" | null;
        const initial = saved ?? (document.documentElement.classList.contains("dark") ? "dark" : "light");
        setTheme(initial);
        document.documentElement.classList.toggle("dark", initial === "dark");
    }, []);

    const toggleTheme = () => {
        const next = theme === "dark" ? "light" : "dark";
        setTheme(next);
        document.documentElement.classList.toggle("dark", next === "dark");
        localStorage.setItem("theme", next);
    };

    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 20);
        window.addEventListener("scroll", handleScroll);
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    useEffect(() => setMobileOpen(false), [pathname]);

    useEffect(() => {
        document.body.style.overflow = mobileOpen ? "hidden" : "";
        return () => { document.body.style.overflow = ""; };
    }, [mobileOpen]);

    const handleMarkAsRead = (id: string) => {
        setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
    };

    const handleMarkAllAsRead = () => {
        setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    };

    const handleDeleteNotification = (id: string) => {
        setNotifications((prev) => prev.filter((n) => n.id !== id));
    };

    const handleLogout = () => {
        console.log("Logging out...");
        // Add your logout logic here
    };

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        if (searchQuery.trim()) {
            window.location.href = `/search?q=${encodeURIComponent(searchQuery)}`;
        }
    };

    return (
        <>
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
                                <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-emerald-400 to-cyan-500 opacity-0 blur-xl transition-opacity duration-300 group-hover:opacity-50" />
                            </div>
                            <div className="hidden sm:block">
                                <div className="text-base font-black tracking-wide text-white">DEAL IT</div>
                                <div className="text-[10px] font-medium uppercase tracking-wider text-white/50">Premium Auctions</div>
                            </div>
                        </Link>

                        {/* Desktop Nav */}
                        <nav className="hidden items-center gap-1 md:flex">
                            {nav.map((n) => {
                                const active = isActive(pathname, n.href);
                                const IconComponent = n.icon;
                                return (
                                    <Link
                                        key={n.name}
                                        href={n.href}
                                        className={cx(
                                            "group relative flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all duration-200",
                                            active ? "bg-white/10 text-white" : "text-white/60 hover:bg-white/5 hover:text-white"
                                        )}
                                    >
                                        <span className={cx("transition-colors", active ? "text-emerald-400" : "text-white/40 group-hover:text-emerald-400")}>
                                            <IconComponent className="h-4 w-4" />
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
                            <form onSubmit={handleSearch} className="relative hidden md:block">
                                <div className={cx(
                                    "absolute inset-0 rounded-xl bg-gradient-to-r from-emerald-500/20 to-cyan-500/20 opacity-0 blur-lg transition-opacity duration-300",
                                    searchFocused && "opacity-100"
                                )} />
                                <div className="relative">
                                    <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
                                    <input
                                        type="text"
                                        placeholder="Search auctions..."
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        onFocus={() => { setSearchFocused(true); setNotificationsOpen(false); setProfileOpen(false); }}
                                        onBlur={() => setSearchFocused(false)}
                                        className={cx(
                                            "w-48 rounded-xl border-2 bg-white/5 py-2.5 pl-11 pr-4 text-sm text-white placeholder:text-white/30 outline-none transition-all duration-300",
                                            searchFocused ? "w-64 border-emerald-500/50 bg-white/10" : "border-white/10 hover:border-white/20"
                                        )}
                                    />
                                </div>
                            </form>

                            {/* Notifications */}
                            <div className="relative">
                                <button
                                    onClick={() => { setNotificationsOpen(!notificationsOpen); setProfileOpen(false); }}
                                    aria-label="Notifications"
                                    className={cx(
                                        "group relative grid h-11 w-11 place-items-center rounded-xl border-2 transition-all",
                                        notificationsOpen
                                            ? "border-emerald-500/50 bg-emerald-500/10 text-emerald-400"
                                            : "border-white/10 bg-white/5 text-white/70 hover:border-white/20 hover:bg-white/10 hover:text-white"
                                    )}
                                >
                                    <Bell className="h-5 w-5 transition-transform group-hover:scale-110" />
                                    {unreadCount > 0 && (
                                        <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-gradient-to-r from-rose-500 to-orange-500 text-[10px] font-bold text-white shadow-lg shadow-rose-500/30">
                                            {unreadCount}
                                        </span>
                                    )}
                                </button>

                                <NotificationPanel
                                    isOpen={notificationsOpen}
                                    onClose={() => setNotificationsOpen(false)}
                                    notifications={notifications}
                                    onMarkAsRead={handleMarkAsRead}
                                    onMarkAllAsRead={handleMarkAllAsRead}
                                    onDelete={handleDeleteNotification}
                                />
                            </div>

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

                            {/* User Profile */}
                            <div className="relative hidden sm:block">
                                <button
                                    onClick={() => { setProfileOpen(!profileOpen); setNotificationsOpen(false); }}
                                    className={cx(
                                        "group flex items-center gap-2 rounded-xl border-2 px-3 py-2 transition-all",
                                        profileOpen
                                            ? "border-emerald-500/50 bg-emerald-500/10"
                                            : "border-white/10 bg-white/5 hover:border-white/20 hover:bg-white/10"
                                    )}
                                >
                                    <div className="grid h-7 w-7 place-items-center rounded-lg bg-gradient-to-br from-emerald-500 to-cyan-500 text-xs font-bold text-white">
                                        {mockUser.initials}
                                    </div>
                                    <ChevronDown className={cx("h-4 w-4 text-white/50 transition-transform", profileOpen && "rotate-180")} />
                                </button>

                                <ProfileDropdown
                                    isOpen={profileOpen}
                                    onClose={() => setProfileOpen(false)}
                                    user={mockUser}
                                    onLogout={handleLogout}
                                />
                            </div>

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

            {/* Mobile Drawer */}
            {mobileOpen && (
                <div className="fixed inset-0 z-[100] md:hidden" onClick={() => setMobileOpen(false)}>
                    <div className="absolute inset-0 bg-black/70 backdrop-blur-sm animate-[fadeIn_200ms_ease-out]" />

                    <aside
                        className="absolute left-3 top-3 bottom-3 w-[calc(100%-24px)] max-w-[340px] overflow-hidden rounded-3xl border border-white/10 bg-[#080c14] shadow-[0_40px_150px_rgba(0,0,0,0.8)] animate-[slideIn_300ms_ease-out]"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="pointer-events-none absolute inset-0 overflow-hidden">
                            <div className="absolute -left-20 -top-20 h-64 w-64 rounded-full bg-emerald-500/10 blur-[100px]" />
                            <div className="absolute -right-20 top-1/3 h-64 w-64 rounded-full bg-cyan-500/10 blur-[100px]" />
                            <div className="absolute -bottom-20 left-1/3 h-64 w-64 rounded-full bg-violet-500/8 blur-[100px]" />
                        </div>

                        <div className="relative flex h-full flex-col">
                            {/* Header */}
                            <div className="flex items-center justify-between border-b border-white/10 p-4">
                                <div className="flex items-center gap-3">
                                    <div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-emerald-400 to-cyan-500 font-bold text-white">D</div>
                                    <div>
                                        <div className="text-sm font-bold text-white">DEAL IT</div>
                                        <div className="text-[10px] text-white/50">Menu</div>
                                    </div>
                                </div>
                                <button onClick={() => setMobileOpen(false)} className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-white/5 text-white/70 transition hover:bg-white/10" aria-label="Close menu">
                                    <X className="h-5 w-5" />
                                </button>
                            </div>

                            {/* User Profile (Mobile) */}
                            <div className="border-b border-white/10 p-4">
                                <div className="flex items-center gap-3">
                                    <div className="relative">
                                        <div className="grid h-12 w-12 place-items-center rounded-xl bg-gradient-to-br from-emerald-500 to-cyan-500 font-bold text-white">{mockUser.initials}</div>
                                        {mockUser.verified && (
                                            <div className="absolute -bottom-1 -right-1 grid h-5 w-5 place-items-center rounded-full bg-[#080c14]">
                                                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                                            </div>
                                        )}
                                    </div>
                                    <div>
                                        <p className="font-semibold text-white">{mockUser.name}</p>
                                        <p className="text-xs text-white/50">{mockUser.email}</p>
                                    </div>
                                </div>
                            </div>

                            {/* Search */}
                            <div className="p-4">
                                <form onSubmit={handleSearch}>
                                    <div className="relative">
                                        <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
                                        <input
                                            placeholder="Search auctions..."
                                            value={searchQuery}
                                            onChange={(e) => setSearchQuery(e.target.value)}
                                            className="w-full rounded-xl border-2 border-white/10 bg-white/5 py-3 pl-11 pr-4 text-sm text-white placeholder:text-white/40 outline-none transition focus:border-emerald-500/50 focus:bg-white/10"
                                        />
                                    </div>
                                </form>
                            </div>

                            {/* Scrollable content */}
                            <div className="flex-1 overflow-y-auto px-4 pb-4">
                                {/* Main Nav */}
                                <div className="mb-4">
                                    <div className="mb-2 text-[10px] font-bold uppercase tracking-wider text-white/40">Navigation</div>
                                    <nav className="space-y-1">
                                        {nav.map((n) => {
                                            const active = isActive(pathname, n.href);
                                            const IconComponent = n.icon;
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
                                                            active ? "bg-emerald-500/20 text-emerald-400" : "bg-white/10 text-white/50 group-hover:text-white/70"
                                                        )}>
                                                            <IconComponent className="h-4 w-4" />
                                                        </span>
                                                        <span className={cx("text-sm font-semibold transition-colors", active ? "text-white" : "text-white/70")}>{n.name}</span>
                                                    </div>
                                                    <ChevronRight className={cx("h-4 w-4 transition-all", active ? "text-emerald-400" : "text-white/30 group-hover:translate-x-1 group-hover:text-white/50")} />
                                                </Link>
                                            );
                                        })}
                                    </nav>
                                </div>

                                {/* Quick Links */}
                                <div className="mb-4">
                                    <div className="mb-2 text-[10px] font-bold uppercase tracking-wider text-white/40">Quick Access</div>
                                    <nav className="grid grid-cols-2 gap-2">
                                        {quickLinks.map((link) => {
                                            const IconComponent = link.icon;
                                            return (
                                                <Link
                                                    key={link.name}
                                                    href={link.href}
                                                    className="group flex flex-col items-center gap-2 rounded-xl border border-white/10 bg-white/[0.02] p-4 transition hover:bg-white/5"
                                                >
                                                    <span className="grid h-10 w-10 place-items-center rounded-xl bg-white/10 text-white/50 transition group-hover:bg-white/15 group-hover:text-white/70">
                                                        <IconComponent className="h-4 w-4" />
                                                    </span>
                                                    <span className="text-xs font-medium text-white/60 group-hover:text-white/80">{link.name}</span>
                                                </Link>
                                            );
                                        })}
                                    </nav>
                                </div>

                                {/* Notifications (Mobile) */}
                                <div className="mb-4">
                                    <Link href="/notifications" className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.02] p-4 transition hover:bg-white/5">
                                        <div className="flex items-center gap-3">
                                            <div className="relative grid h-10 w-10 place-items-center rounded-xl bg-white/10">
                                                <Bell className="h-5 w-5 text-white/50" />
                                                {unreadCount > 0 && (
                                                    <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-rose-500 text-[10px] font-bold text-white">{unreadCount}</span>
                                                )}
                                            </div>
                                            <div>
                                                <p className="text-sm font-medium text-white/70">Notifications</p>
                                                <p className="text-xs text-white/40">{unreadCount} unread</p>
                                            </div>
                                        </div>
                                        <ChevronRight className="h-4 w-4 text-white/30" />
                                    </Link>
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
                            <div className="border-t border-white/10 p-4 space-y-2">
                                <Link href="/settings" className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 py-3 font-medium text-white/70 transition hover:bg-white/10">
                                    <Settings className="h-4 w-4" />
                                    Settings
                                </Link>
                                <button onClick={handleLogout} className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-rose-500/20 to-rose-500/10 py-3 font-medium text-rose-400 transition hover:from-rose-500/30 hover:to-rose-500/20">
                                    <LogOut className="h-4 w-4" />
                                    Sign Out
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
                    from { opacity: 0; transform: translateX(-20px); }
                    to { opacity: 1; transform: translateX(0); }
                }
                @keyframes dropdownIn {
                    from { opacity: 0; transform: translateY(-10px); }
                    to { opacity: 1; transform: translateY(0); }
                }
            `}</style>
        </>
    );
}
