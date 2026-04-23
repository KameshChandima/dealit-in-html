"use client";

import dynamic from "next/dynamic";
import {
  clearUserContext,
  completeUserProfile,
  getCurrentUser,
  isLoggedIn,
  updateUserProfile,
} from "@/lib/api";
import {
  Bell,
  Menu,
  Moon,
  Search,
  Sun,
  X,
  ChevronRight,
  Gavel,
  Settings,
  User,
  Wallet,
  Clock,
  LogOut,
  Shield,
  CheckCircle2,
  AlertCircle,
  Info,
  Trophy,
  Eye,
  ChevronDown,
  ExternalLink,
  Trash2,
  BellOff,
  Mail,
  MessageCircle,
  BookOpen,
  MessageSquare,
  Ticket,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  useEffect,
  useState,
  useRef,
  useId,
  type Dispatch,
  type SetStateAction,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";

const SearchModal = dynamic(() => import("./SearchModal"), {
  ssr: false,
  loading: () => null,
});

const WalletCouponPanel = dynamic(() => import("./WalletCouponPanel"), {
  ssr: false,
  loading: () => (
    <div className="h-[520px] w-full animate-pulse rounded-2xl border border-white/10 bg-white/5" />
  ),
});

type NavItem = {
  name: string;
  href: string;
  icon: typeof Gavel;
  opensGallery?: boolean;
  opensContact?: boolean;
  isPrimary?: boolean;
  scrollToId?: string;
};

type NotificationType = {
  id: string;
  type: "bid" | "win" | "reminder" | "system" | "info";
  title: string;
  message: string;
  time: string;
  read: boolean;
  link: string;
  icon: typeof Bell;
  color: "rose" | "emerald" | "amber" | "cyan" | "violet";
};

type UserProfile = {
  name: string;
  email: string;
  mobile: string;
  avatar: string | null;
  initials: string;
  verified: boolean;
  memberSince: string;
  credits: number;
  stats: {
    bidsWon: number;
    activeBids: number;
    watchlist: number;
  };
};

// ============================================================
// Navigation Items
// ============================================================
const authedNav: NavItem[] = [];

const guestNav: NavItem[] = [];

// ============================================================
// Mock Data
// ============================================================
const initialNotifications: NotificationType[] = [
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

const initialGuestNotifications: NotificationType[] = [
  {
    id: "g1",
    type: "system" as const,
    title: "Welcome to Deal It",
    message: "Explore live auctions and learn how bidding works.",
    time: "Just now",
    read: false,
    link: "/landing",
    icon: Info,
    color: "cyan" as const,
  },
  {
    id: "g2",
    type: "info" as const,
    title: "Live auctions are open",
    message: "Join the action and place your first bid today.",
    time: "10 min ago",
    read: false,
    link: "/auctions",
    icon: Gavel,
    color: "emerald" as const,
  },
  {
    id: "g3",
    type: "system" as const,
    title: "Platform update",
    message: "New categories and improved bidding flow are live.",
    time: "2 hours ago",
    read: true,
    link: "/about",
    icon: Shield,
    color: "violet" as const,
  },
];

const mockUser = {
  name: "John Doe",
  email: "",
  mobile: "",
  avatar: null,
  initials: "JD",
  verified: true,
  memberSince: "2024",
  credits: 128,
  stats: {
    bidsWon: 12,
    activeBids: 5,
    watchlist: 23,
  },
};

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

function getInitials(name: string) {
  const trimmed = name.trim();
  if (!trimmed) return "DU";
  return trimmed
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

function trapTabKey(e: KeyboardEvent, container: HTMLElement | null) {
  if (e.key !== "Tab" || !container) return;
  const focusables = Array.from(
    container.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])',
    ),
  ).filter((el) => !el.hasAttribute("disabled") && el.tabIndex !== -1);

  if (focusables.length === 0) {
    e.preventDefault();
    container.focus();
    return;
  }

  const first = focusables[0];
  const last = focusables[focusables.length - 1];
  const active = document.activeElement as HTMLElement | null;

  if (e.shiftKey) {
    if (!active || active === first || !container.contains(active)) {
      e.preventDefault();
      last.focus();
    }
  } else {
    if (active === last) {
      e.preventDefault();
      first.focus();
    }
  }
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
  onOpenAll,
  onOpenNotification,
  notifications,
  onMarkAsRead,
  onMarkAllAsRead,
  onDelete,
  triggerRef,
}: {
  isOpen: boolean;
  onClose: () => void;
  onOpenAll: () => void;
  onOpenNotification: (notification: NotificationType) => void;
  notifications: NotificationType[];
  onMarkAsRead: (id: string) => void;
  onMarkAllAsRead: () => void;
  onDelete: (id: string) => void;
  triggerRef: React.RefObject<HTMLElement | null>;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  const titleId = useId();

  useEffect(() => {
    if (!isOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (panelRef.current?.contains(target)) return;
      if (triggerRef.current?.contains(target)) return;
      if (panelRef.current) {
        onClose();
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose?.();
    };
    const handleTab = (e: KeyboardEvent) => {
      trapTabKey(e, panelRef.current);
    };
    const prevFocus = document.activeElement as HTMLElement | null;
    panelRef.current?.focus();
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    document.addEventListener("keydown", handleTab);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
      document.removeEventListener("keydown", handleTab);
      prevFocus?.focus();
    };
  }, [isOpen, onClose, triggerRef]);

  if (!isOpen) return null;

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <>
      <button
        type="button"
        aria-hidden="true"
        tabIndex={-1}
        onClick={onClose}
        className="fixed inset-x-0 bottom-0 top-16 z-[55] bg-black/25 backdrop-blur-sm md:hidden"
      />
      <div
        ref={panelRef}
        className="fixed left-1/2 top-[76px] z-[60] w-[calc(100vw-2rem)] max-w-[320px] -translate-x-1/2 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-[0_20px_70px_rgba(0,0,0,0.15)] dark:border-white/10 dark:bg-[#0c1220] dark:shadow-[0_20px_70px_rgba(0,0,0,0.6)] animate-[dropdownIn_200ms_ease-out] md:absolute md:left-auto md:right-0 md:top-full md:mt-2 md:w-[340px] md:max-w-none md:translate-x-0"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        id="notifications-panel"
      >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-gray-200 dark:border-white/10 px-4 py-3">
        <div className="flex items-center gap-2">
          <Bell className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
          <span
            id={titleId}
            className="font-bold text-gray-900 dark:text-white"
          >
            Notifications
          </span>
          {unreadCount > 0 && (
            <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-xs font-bold text-emerald-600 dark:text-emerald-400">
              {unreadCount} new
            </span>
          )}
        </div>
        <div className="flex items-center gap-1">
          {unreadCount > 0 && (
            <button
              onClick={onMarkAllAsRead}
              className="rounded-lg px-2 py-1 text-xs font-medium text-gray-500 dark:text-white/50 transition hover:bg-gray-100 dark:hover:bg-white/10 hover:text-gray-900 dark:hover:text-white"
            >
              Mark all read
            </button>
          )}
        </div>
      </div>

      {/* Notifications List */}
      <div className="max-h-[400px] overflow-y-auto">
        {notifications.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="grid h-16 w-16 place-items-center rounded-2xl bg-gray-100 dark:bg-white/5">
              <BellOff className="h-8 w-8 text-gray-400 dark:text-white/30" />
            </div>
            <p className="mt-4 text-sm font-medium text-gray-500 dark:text-white/50">
              No notifications
            </p>
            <p className="mt-1 text-xs text-gray-400 dark:text-white/30">
              You&apos;re all caught up!
            </p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100 dark:divide-white/5">
            {notifications.map((notification) => {
              const IconComponent = notification.icon;
              return (
                <div
                  key={notification.id}
                  className={cx(
                    "group relative flex gap-3 p-4 transition hover:bg-gray-50 dark:hover:bg-white/5",
                    !notification.read && "bg-gray-50/50 dark:bg-white/[0.02]",
                  )}
                >
                  {!notification.read && (
                    <div className="absolute left-1.5 top-1/2 h-2 w-2 -translate-y-1/2 rounded-full bg-emerald-500 dark:bg-emerald-400" />
                  )}

                  <div
                    className={cx(
                      "grid h-10 w-10 shrink-0 place-items-center rounded-xl border",
                      colorMap[notification.color],
                    )}
                  >
                    <IconComponent className="h-5 w-5" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <button
                      type="button"
                      onClick={() => {
                        onMarkAsRead(notification.id);
                        onClose();
                        onOpenNotification(notification);
                      }}
                      className="block w-full text-left"
                    >
                      <p
                        className={cx(
                          "text-sm font-semibold",
                          notification.read
                            ? "text-gray-600 dark:text-white/70"
                            : "text-gray-900 dark:text-white",
                        )}
                      >
                        {notification.title}
                      </p>
                      <p className="mt-0.5 text-xs text-gray-500 dark:text-white/50 line-clamp-2">
                        {notification.message}
                      </p>
                      <p className="mt-1 text-[10px] text-gray-400 dark:text-white/30">
                        {notification.time}
                      </p>
                    </button>
                  </div>

                  <div className="flex shrink-0 flex-col gap-1 opacity-0 transition group-hover:opacity-100">
                    {!notification.read && (
                      <button
                        onClick={() => onMarkAsRead(notification.id)}
                        className="grid h-7 w-7 place-items-center rounded-lg text-gray-400 dark:text-white/40 transition hover:bg-gray-100 dark:hover:bg-white/10 hover:text-emerald-600 dark:hover:text-emerald-400"
                        title="Mark as read"
                      >
                        <Eye className="h-3.5 w-3.5" />
                      </button>
                    )}
                    <button
                      onClick={() => onDelete(notification.id)}
                      className="grid h-7 w-7 place-items-center rounded-lg text-gray-400 dark:text-white/40 transition hover:bg-gray-100 dark:hover:bg-white/10 hover:text-rose-600 dark:hover:text-rose-400"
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
      <div className="border-t border-gray-200 dark:border-white/10 p-3">
        <button
          type="button"
          onClick={() => {
            onClose();
            onOpenAll();
          }}
          className="flex items-center justify-center gap-2 rounded-xl bg-gray-100 dark:bg-white/5 py-2.5 text-sm font-medium text-gray-700 dark:text-white/70 transition hover:bg-gray-200 dark:hover:bg-white/10 hover:text-gray-900 dark:hover:text-white"
        >
          View all notifications
          <ExternalLink className="h-4 w-4" />
        </button>
      </div>
      </div>
    </>
  );
}

// ============================================================
// Wallet Panel Component
// ============================================================
function WalletPanel({
  isOpen,
  onClose,
  triggerRef,
  theme,
}: {
  isOpen: boolean;
  onClose: () => void;
  triggerRef: React.RefObject<HTMLElement | null>;
  theme: "dark" | "light";
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  const titleId = useId();

  useEffect(() => {
    if (!isOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (panelRef.current?.contains(target)) return;
      if (triggerRef.current?.contains(target)) return;
      onClose();
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    const handleTab = (e: KeyboardEvent) => {
      trapTabKey(e, panelRef.current);
    };
    const prevFocus = document.activeElement as HTMLElement | null;
    panelRef.current?.focus();
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    document.addEventListener("keydown", handleTab);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
      document.removeEventListener("keydown", handleTab);
      prevFocus?.focus();
    };
  }, [isOpen, onClose, triggerRef]);

  if (!isOpen) return null;

  return (
    <>
      <button
        type="button"
        aria-hidden="true"
        tabIndex={-1}
        onClick={onClose}
        className="fixed inset-x-0 bottom-0 top-16 z-[55] bg-black/25 backdrop-blur-sm md:hidden"
      />
      <div
        ref={panelRef}
        className="fixed inset-x-1 top-[72px] z-[60] w-[calc(100vw-16px)] max-w-[calc(100vw-16px)] sm:left-auto sm:right-auto sm:w-auto sm:max-w-[780px] md:translate-x-0 md:left-auto md:right-0 md:top-full md:mt-2 md:w-[780px] md:max-w-none overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-[0_20px_70px_rgba(0,0,0,0.15)] dark:border-white/10 dark:bg-[#0c1220] dark:shadow-[0_20px_70px_rgba(0,0,0,0.6)] animate-[dropdownIn_200ms_ease-out]"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        id="wallet-panel"
        tabIndex={-1}
      >
        <div className="flex items-center justify-between border-b border-gray-200 dark:border-white/10 px-4 py-3">
          <div className="flex items-center gap-2">
            <Wallet className="h-5 w-5 text-cyan-600 dark:text-cyan-400" />
            <span
              id={titleId}
              className="font-bold text-gray-900 dark:text-white"
            >
              Wallet
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="grid h-8 w-8 place-items-center rounded-lg border border-gray-200 bg-gray-100 text-gray-500 transition hover:bg-gray-200 hover:text-gray-900 dark:border-white/10 dark:bg-white/5 dark:text-white/50 dark:hover:bg-white/10 dark:hover:text-white"
            aria-label="Close wallet"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[calc(100vh-92px)] overflow-y-auto p-3 wallet-scroll sm:max-h-[75vh]">
          <WalletCouponPanel onCloseAction={onClose} theme={theme} />
        </div>
      </div>
    </>
  );
}

// ============================================================
// Profile Dropdown Component
// ============================================================
function ProfileDropdown({
  isOpen,
  onClose,
  onLogout,
  profile,
  onOpenProfile,
  onOpenAuthedDestination,
  triggerRef,
}: {
  isOpen: boolean;
  onClose: () => void;
  onLogout: () => void;
  profile: UserProfile;
  onOpenProfile: () => void;
  onOpenAuthedDestination: (kind: "wallet" | "settings") => void;
  triggerRef: React.RefObject<HTMLElement | null>;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  const titleId = useId();

  useEffect(() => {
    if (!isOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (panelRef.current?.contains(target)) return;
      if (triggerRef.current?.contains(target)) return;
      if (panelRef.current) {
        onClose();
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose?.();
    };
    const handleTab = (e: KeyboardEvent) => {
      trapTabKey(e, panelRef.current);
    };
    const prevFocus = document.activeElement as HTMLElement | null;
    panelRef.current?.focus();
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    document.addEventListener("keydown", handleTab);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
      document.removeEventListener("keydown", handleTab);
      prevFocus?.focus();
    };
  }, [isOpen, onClose, triggerRef]);

  if (!isOpen) return null;

  return (
    <div
      ref={panelRef}
      className="absolute right-0 top-full mt-2 w-72 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-[0_20px_70px_rgba(0,0,0,0.15)] dark:border-white/10 dark:bg-[#0c1220] dark:shadow-[0_20px_70px_rgba(0,0,0,0.6)] animate-[dropdownIn_200ms_ease-out] z-[60]"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      id="profile-menu"
    >
      <div className="border-b border-gray-200 dark:border-white/10 px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-emerald-500 to-cyan-500 text-sm font-bold text-white">
              {profile.initials}
            </div>
            {profile.verified && (
              <div className="absolute -bottom-1 -right-1 grid h-5 w-5 place-items-center rounded-full bg-white dark:bg-[#0c1220] ring-2 ring-white dark:ring-[#0c1220]">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 dark:text-emerald-400" />
              </div>
            )}
          </div>
          <div className="min-w-0">
            <button
              type="button"
              onClick={() => {
                onOpenProfile();
                onClose();
              }}
              className="truncate text-left text-sm font-semibold text-gray-900 transition hover:text-emerald-600 dark:text-white dark:hover:text-emerald-300"
              id={titleId}
            >
              {profile.name}
            </button>
            <p className="truncate text-xs text-gray-500 dark:text-white/50">
              {profile.mobile}
            </p>
          </div>
        </div>
      </div>

      <div className="p-2">
        <button
          type="button"
          onClick={() => {
            onOpenProfile();
            onClose();
          }}
          className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-100 hover:text-gray-900 dark:text-white/70 dark:hover:bg-white/10 dark:hover:text-white"
        >
          <User className="h-4 w-4 text-emerald-500" />
          Profile
        </button>
        <button
          type="button"
          onClick={() => {
            onOpenAuthedDestination("wallet");
            onClose();
          }}
          className="mt-1 flex w-full items-center justify-between rounded-xl px-3 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-100 hover:text-gray-900 dark:text-white/70 dark:hover:bg-white/10 dark:hover:text-white"
        >
          <div className="flex items-center gap-2">
            <Wallet className="h-4 w-4 text-cyan-500" />
            Wallet
          </div>
        </button>
        <button
          type="button"
          onClick={() => {
            onOpenAuthedDestination("settings");
            onClose();
          }}
          className="mt-1 flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-100 hover:text-gray-900 dark:text-white/70 dark:hover:bg-white/10 dark:hover:text-white"
        >
          <Settings className="h-4 w-4 text-violet-500" />
          Settings
        </button>
      </div>

      <div className="border-t border-gray-200 dark:border-white/10 p-2">
        <button
          onClick={() => {
            onLogout();
            onClose();
          }}
          className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-rose-600 transition hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/10"
        >
          <LogOut className="h-4 w-4" />
          Logout
        </button>
      </div>
    </div>
  );
}

// ============================================================
// Contact Modal Component
// ============================================================
function ContactModal({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  const titleId = useId();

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
    const handleTab = (e: KeyboardEvent) => {
      trapTabKey(e, panelRef.current);
    };
    const prevFocus = document.activeElement as HTMLElement | null;
    panelRef.current?.focus();
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    document.addEventListener("keydown", handleTab);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
      document.removeEventListener("keydown", handleTab);
      prevFocus?.focus();
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const modal = (
    <div className="fixed inset-0 z-[300] flex items-center justify-center px-3 py-4 sm:px-4 sm:py-6 lg:px-6 lg:py-8">
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm animate-[fadeIn_200ms_ease-out]"
        onClick={onClose}
      />
      <div
        ref={panelRef}
        className="relative w-full max-w-[520px] overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-[0_40px_120px_rgba(15,23,42,0.18)] dark:border-white/10 dark:bg-[#0b1220] dark:shadow-[0_50px_160px_rgba(0,0,0,0.7)] animate-[dropdownIn_200ms_ease-out]"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
      >
        <div className="flex items-center justify-between border-b border-slate-200/70 dark:border-white/10 px-6 py-5">
          <div>
            <p
              id={titleId}
              className="text-lg font-bold text-slate-900 dark:text-white"
            >
              Get in Touch
            </p>
            <p className="text-xs text-slate-500 dark:text-white/50">
              Choose your preferred method
            </p>
          </div>
          <button
            onClick={onClose}
            className="grid h-9 w-9 place-items-center rounded-xl text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 dark:text-white/50 dark:hover:bg-white/10 dark:hover:text-white"
            aria-label="Close contact modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-5 space-y-3">
          <a
            href="mailto:support@dealit.com"
            className="group flex items-start gap-4 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 transition hover:border-emerald-500/40 hover:bg-emerald-50 dark:border-white/10 dark:bg-white/[0.03] dark:hover:bg-emerald-500/10"
          >
            <div className="grid h-11 w-11 place-items-center rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-300">
              <Mail className="h-5 w-5" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                Email Support
              </p>
              <p className="text-xs text-slate-500 dark:text-white/50">
                support@dealit.com
              </p>
              <p className="mt-1 text-[11px] text-emerald-600 dark:text-emerald-300">
                Opens email client
              </p>
            </div>
            <ExternalLink className="h-4 w-4 text-slate-400 group-hover:text-emerald-500" />
          </a>

          <button
            type="button"
            onClick={() => {
              if (typeof window !== "undefined") {
                window.dispatchEvent(new CustomEvent("open-live-chat"));
              }
              onClose();
            }}
            className="group flex w-full items-start gap-4 rounded-2xl border border-slate-200/80 bg-white p-4 text-left transition hover:border-emerald-500/40 hover:bg-emerald-50 dark:border-white/10 dark:bg-white/[0.02] dark:hover:bg-emerald-500/10"
          >
            <div className="grid h-11 w-11 place-items-center rounded-xl bg-cyan-500/15 text-cyan-600 dark:text-cyan-300">
              <MessageCircle className="h-5 w-5" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                Live Chat
              </p>
              <p className="text-xs text-slate-500 dark:text-white/50">
                Chat with our team
              </p>
              <p className="mt-1 text-[11px] text-cyan-600 dark:text-cyan-300">
                Opens chat widget
              </p>
            </div>
            <ExternalLink className="h-4 w-4 text-slate-400 group-hover:text-cyan-500" />
          </button>

          <Link
            href="/help"
            onClick={onClose}
            className="group flex items-start gap-4 rounded-2xl border border-slate-200/80 bg-white p-4 transition hover:border-emerald-500/40 hover:bg-emerald-50 dark:border-white/10 dark:bg-white/[0.02] dark:hover:bg-emerald-500/10"
          >
            <div className="grid h-11 w-11 place-items-center rounded-xl bg-violet-500/15 text-violet-600 dark:text-violet-300">
              <BookOpen className="h-5 w-5" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                Help Center
              </p>
              <p className="text-xs text-slate-500 dark:text-white/50">
                Browse our guides
              </p>
              <p className="mt-1 text-[11px] text-violet-600 dark:text-violet-300">
                Goes to /help
              </p>
            </div>
            <ExternalLink className="h-4 w-4 text-slate-400 group-hover:text-violet-500" />
          </Link>

          <a
            href="https://wa.me/94767386690"
            target="_blank"
            rel="noreferrer"
            onClick={onClose}
            className="group flex items-start gap-4 rounded-2xl border border-slate-200/80 bg-white p-4 transition hover:border-emerald-500/40 hover:bg-emerald-50 dark:border-white/10 dark:bg-white/[0.02] dark:hover:bg-emerald-500/10"
          >
            <div className="grid h-11 w-11 place-items-center rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-300">
              <MessageSquare className="h-5 w-5" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                WhatsApp
              </p>
              <p className="text-xs text-slate-500 dark:text-white/50">
                Message us directly
              </p>
              <p className="mt-1 text-[11px] text-emerald-600 dark:text-emerald-300">
                Opens WhatsApp chat
              </p>
            </div>
            <ExternalLink className="h-4 w-4 text-slate-400 group-hover:text-emerald-500" />
          </a>

          <Link
            href="/support"
            onClick={onClose}
            className="group flex items-start gap-4 rounded-2xl border border-slate-200/80 bg-white p-4 transition hover:border-emerald-500/40 hover:bg-emerald-50 dark:border-white/10 dark:bg-white/[0.02] dark:hover:bg-emerald-500/10"
          >
            <div className="grid h-11 w-11 place-items-center rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-300">
              <Ticket className="h-5 w-5" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                Submit a Ticket
              </p>
              <p className="text-xs text-slate-500 dark:text-white/50">
                For detailed inquiries
              </p>
              <p className="mt-1 text-[11px] text-amber-600 dark:text-amber-300">
                Opens support form
              </p>
            </div>
            <ExternalLink className="h-4 w-4 text-slate-400 group-hover:text-amber-500" />
          </Link>
        </div>
      </div>
    </div>
  );

  if (typeof document === "undefined") return null;
  return createPortal(modal, document.body);
}

function SimpleModal({
  isOpen,
  title,
  subtitle,
  onClose,
  children,
  ctaLabel,
  onCtaClick,
  panelClassName,
  showCloseButton = true,
}: {
  isOpen: boolean;
  title: string;
  subtitle?: string;
  onClose?: () => void;
  children: ReactNode;
  ctaLabel?: string;
  onCtaClick?: () => void;
  panelClassName?: string;
  showCloseButton?: boolean;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  const titleId = useId();

  useEffect(() => {
    if (!isOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        onClose?.();
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose?.();
    };
    const handleTab = (e: KeyboardEvent) => {
      trapTabKey(e, panelRef.current);
    };
    const prevFocus = document.activeElement as HTMLElement | null;
    panelRef.current?.focus();
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    document.addEventListener("keydown", handleTab);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
      document.removeEventListener("keydown", handleTab);
      prevFocus?.focus();
    };
  }, [isOpen, onClose]);

  if (!isOpen || typeof document === "undefined") return null;

  return createPortal(
    <div className="fixed inset-0 z-[300] flex items-center justify-center px-4 py-8">
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm animate-[fadeIn_200ms_ease-out]"
        onClick={() => onClose?.()}
      />
      <div
        ref={panelRef}
        className={cx(
          "relative w-full max-w-[calc(100vw-1.5rem)] sm:max-w-[560px] lg:max-w-[640px] xl:max-w-[760px] overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-[0_40px_120px_rgba(15,23,42,0.18)] dark:border-white/10 dark:bg-[#0b1220] dark:shadow-[0_50px_160px_rgba(0,0,0,0.7)] animate-[dropdownIn_200ms_ease-out]",
          panelClassName,
        )}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
      >
        <div className="flex items-center justify-between border-b border-slate-200/70 dark:border-white/10 px-4 py-4 sm:px-5 sm:py-4 lg:px-6 lg:py-5">
          <div>
            <p
              id={titleId}
              className="text-lg font-bold text-slate-900 dark:text-white"
            >
              {title}
            </p>
            {subtitle && (
              <p className="text-xs text-slate-500 dark:text-white/50">
                {subtitle}
              </p>
            )}
          </div>
          {showCloseButton && onClose && (
            <button
              onClick={onClose}
              className="grid h-9 w-9 place-items-center rounded-xl text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 dark:text-white/50 dark:hover:bg-white/10 dark:hover:text-white"
              aria-label="Close modal"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        <div className="p-4 sm:p-5 lg:p-6">{children}</div>
        {ctaLabel && onCtaClick && (
          <div className="border-t border-slate-200/70 dark:border-white/10 px-4 py-4 sm:px-5 lg:px-6">
            <button
              type="button"
              onClick={onCtaClick}
              className="w-full rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 py-3 text-sm font-semibold text-white shadow-[0_12px_30px_rgba(16,185,129,0.35)] transition hover:from-emerald-400 hover:to-cyan-400"
            >
              {ctaLabel}
            </button>
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
}

function ProfileEditModal({
  isOpen,
  onClose,
  profile,
  onSaveAction,
}: {
  isOpen: boolean;
  onClose: () => void;
  profile: UserProfile;
  onSaveAction: (next: UserProfile) => void;
}) {
  const [mobile, setMobile] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [addressLine1, setAddressLine1] = useState("");
  const [addressLine2, setAddressLine2] = useState("");
  const [city, setCity] = useState("");
  const [district, setDistrict] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;
    setError("");
    const storedMobile = window.localStorage.getItem("dealit_mobile")?.trim() ?? "";

    // Prefill quickly from what we already have
    if (profile.name) {
      const parts = profile.name.trim().split(/\s+/);
      setFirstName(parts[0] ?? "");
      setLastName(parts.slice(1).join(" ") ?? "");
    } else {
      setFirstName("");
      setLastName("");
    }
    setMobile(storedMobile);
    setAddressLine1("");
    setAddressLine2("");
    setCity("");
    setDistrict("");
    setPostalCode("");

    // Then hydrate from API (authoritative)
    (async () => {
      try {
        const res = await getCurrentUser();
        const p: any = (res as any)?.payload ?? {};
        if (cancelled) return;
        setMobile(String(p.mobile ?? storedMobile ?? ""));
        setFirstName(String(p.firstName ?? firstName ?? ""));
        setLastName(String(p.lastName ?? lastName ?? ""));
        setAddressLine1(String(p.addressLine1 ?? ""));
        setAddressLine2(String(p.addressLine2 ?? ""));
        setCity(String(p.city ?? ""));
        setDistrict(String(p.district ?? ""));
        setPostalCode(String(p.postalCode ?? ""));
      } catch {
        // ignore; local fallback already set
      }
    })();

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  return (
    <SimpleModal
      isOpen={isOpen}
      onClose={onClose}
      title="Profile Customization"
      subtitle="Update your profile details"
      ctaLabel="Save Changes"
      onCtaClick={async () => {
        setSaving(true);
        setError("");
        try {
          await completeUserProfile({
            firstName: firstName.trim(),
            lastName: lastName.trim(),
            addressLine1: addressLine1.trim(),
            addressLine2: addressLine2.trim() || undefined,
            city: city.trim(),
            district: district.trim(),
            postalCode: postalCode.trim(),
          });

          await updateUserProfile({
            mobile: mobile.trim() || undefined,
            firstName: firstName.trim() || undefined,
            lastName: lastName.trim() || undefined,
            addressLine1: addressLine1.trim() || undefined,
            addressLine2: addressLine2.trim() || undefined,
            city: city.trim() || undefined,
            district: district.trim() || undefined,
            postalCode: postalCode.trim() || undefined,
          });

          const nextName = `${firstName} ${lastName}`.trim() || profile.name;
          if (typeof window !== "undefined") {
            if (mobile.trim()) window.localStorage.setItem("dealit_mobile", mobile.trim());
            if (nextName) window.localStorage.setItem("dealit_user_name", nextName);
          }

          onSaveAction({
            ...profile,
            name: nextName,
            email: profile.email,
            mobile: mobile.trim() || profile.mobile,
            initials: getInitials(nextName),
          });
          onClose();
        } catch (e) {
          setError(e instanceof Error ? e.message : "Failed to save profile.");
        } finally {
          setSaving(false);
        }
      }}
    >
      <div className="space-y-4">
        {error && (
          <div className="rounded-2xl border border-rose-500/20 bg-rose-500/10 p-4 text-xs text-rose-700 dark:border-rose-400/20 dark:text-rose-200">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="text-xs font-semibold text-slate-500 dark:text-white/50">
              Mobile *
            </label>
            <input
              value={mobile}
              onChange={(e) => setMobile(e.target.value)}
              className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm outline-none transition focus:border-emerald-400 dark:border-white/10 dark:bg-white/[0.02] dark:text-white"
              placeholder="07xxxxxxxx"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-500 dark:text-white/50">
              Postal Code *
            </label>
            <input
              value={postalCode}
              onChange={(e) => setPostalCode(e.target.value)}
              className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm outline-none transition focus:border-emerald-400 dark:border-white/10 dark:bg-white/[0.02] dark:text-white"
              placeholder="Postal code"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-500 dark:text-white/50">
              First Name *
            </label>
            <input
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm outline-none transition focus:border-emerald-400 dark:border-white/10 dark:bg-white/[0.02] dark:text-white"
              placeholder="First name"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-500 dark:text-white/50">
              Last Name *
            </label>
            <input
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm outline-none transition focus:border-emerald-400 dark:border-white/10 dark:bg-white/[0.02] dark:text-white"
              placeholder="Last name"
            />
          </div>
        </div>

        <div>
          <label className="text-xs font-semibold text-slate-500 dark:text-white/50">
            Address Line 1 *
          </label>
          <input
            value={addressLine1}
            onChange={(e) => setAddressLine1(e.target.value)}
            className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm outline-none transition focus:border-emerald-400 dark:border-white/10 dark:bg-white/[0.02] dark:text-white"
            placeholder="House no, street, area"
          />
        </div>
        <div>
          <label className="text-xs font-semibold text-slate-500 dark:text-white/50">
            Address Line 2
          </label>
          <input
            value={addressLine2}
            onChange={(e) => setAddressLine2(e.target.value)}
            className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm outline-none transition focus:border-emerald-400 dark:border-white/10 dark:bg-white/[0.02] dark:text-white"
            placeholder="Apartment, suite, etc (optional)"
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="text-xs font-semibold text-slate-500 dark:text-white/50">
              City *
            </label>
            <input
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm outline-none transition focus:border-emerald-400 dark:border-white/10 dark:bg-white/[0.02] dark:text-white"
              placeholder="City"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-500 dark:text-white/50">
              District *
            </label>
            <input
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm outline-none transition focus:border-emerald-400 dark:border-white/10 dark:bg-white/[0.02] dark:text-white"
              placeholder="District"
            />
          </div>
        </div>

        <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-4 text-xs text-emerald-700 dark:border-emerald-400/20 dark:text-emerald-300">
          {saving ? "Saving…" : "Changes will be saved to your account."}
        </div>
      </div>
    </SimpleModal>
  );
}

// ============================================================
// Main Navbar Component
// ============================================================
export default function AppNavbar() {
  const pathname = usePathname();
  const router = useRouter();
  const mobileMenuRef = useRef<HTMLElement>(null);
  const profileTriggerRef = useRef<HTMLButtonElement>(null);
  const notificationsTriggerRef = useRef<HTMLButtonElement>(null);
  const walletTriggerRef = useRef<HTMLButtonElement>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  // Start with dark to match server-rendered HTML; hydrate to user preference on mount.
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [mounted, setMounted] = useState(false);
  const [authed, setAuthed] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [walletOpen, setWalletOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);
  const [landingPopup, setLandingPopup] = useState<
    null | "settings" | "notifications"
  >(null);
  const [contactOpen, setContactOpen] = useState(false);
  const [notifications, setNotifications] = useState(initialNotifications);
  const [guestNotifications, setGuestNotifications] = useState(
    initialGuestNotifications,
  );
  const [activeNotification, setActiveNotification] = useState<NotificationType | null>(null);
  const [profile, setProfile] = useState<UserProfile>(mockUser);

  const activeNav: NavItem[] = authed ? authedNav : guestNav;
  const activeNotifications = authed ? notifications : guestNotifications;
  const setActiveNotifications: Dispatch<SetStateAction<NotificationType[]>> =
    authed ? setNotifications : setGuestNotifications;
  const [notificationPanelMode, setNotificationPanelMode] = useState<"list" | "detail">("list");
  const showSearch = true;
  const isLanding = pathname === "/landing";
  const resolveProfileFromStorage = (): UserProfile => {
    if (typeof window === "undefined") return mockUser;
    const storedName = window.localStorage.getItem("dealit_user_name")?.trim() ?? "";
    const storedMobile = window.localStorage.getItem("dealit_mobile")?.trim() ?? "";
    const storedEmail = window.localStorage.getItem("dealit_user_email")?.trim() ?? "";
    const displayName = storedName || storedMobile || mockUser.name;
    return {
      ...mockUser,
      name: displayName,
      email: storedEmail || "",
      mobile: storedMobile || "",
      initials: getInitials(displayName),
    };
  };

  const unreadCount = activeNotifications.filter((n) => !n.read).length;
  const overlayActive = walletOpen || notificationsOpen;

  useEffect(() => {
    if (typeof document === "undefined") return;
    const body = document.body;
    const html = document.documentElement;
    if (overlayActive) {
      const prevBodyOverflow = body.style.overflow;
      const prevHtmlOverflow = html.style.overflow;
      body.style.overflow = "hidden";
      html.style.overflow = "hidden";
      return () => {
        body.style.overflow = prevBodyOverflow;
        html.style.overflow = prevHtmlOverflow;
      };
    }
    return;
  }, [overlayActive]);
  const landingPopupConfig =
    landingPopup === "settings"
      ? {
          title: "Settings",
          subtitle: "Account preferences and security",
        }
      : landingPopup === "notifications"
      ? {
          title: "Notifications",
          subtitle: "All recent updates and alerts",
        }
      : null;

  // Hydrate theme from localStorage/system preference on client mount
  useEffect(() => {
    if (typeof window === "undefined") return;
    const saved = window.localStorage.getItem("theme") as
      | "dark"
      | "light"
      | null;
    const systemPrefersDark = window.matchMedia?.(
      "(prefers-color-scheme: dark)",
    ).matches;
    const initial: "dark" | "light" =
      saved ?? (systemPrefersDark ? "dark" : "light");

    // Apply the theme immediately to DOM
    if (initial === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }

    // Update state asynchronously to avoid calling setState synchronously in effect
    const id = setTimeout(() => {
      setTheme(initial);
      setMounted(true);
    }, 0);

    return () => clearTimeout(id);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    let cancelled = false;
    const sync = async () => {
      const nextAuthed = isLoggedIn();
      if (cancelled) return;
      setAuthed(nextAuthed);

      const base = resolveProfileFromStorage();
      if (cancelled) return;
      setProfile(base);

      // If the user is logged in but name isn't available locally yet,
      // hydrate it from the API so the navbar shows name instead of mobile.
      const storedName =
        window.localStorage.getItem("dealit_user_name")?.trim() ?? "";
      if (nextAuthed && !storedName) {
        try {
          const res = await getCurrentUser();
          const p: any = (res as any)?.payload ?? {};
          const apiName = `${String(p.firstName ?? "").trim()} ${String(p.lastName ?? "").trim()}`.trim();
          if (!apiName) return;
          if (cancelled) return;
          window.localStorage.setItem("dealit_user_name", apiName);
          setProfile((prev) => ({
            ...prev,
            name: apiName,
            initials: getInitials(apiName),
          }));
        } catch {
          // ignore
        }
      }
    };
    const id = setTimeout(sync, 0);
    window.addEventListener("auth-changed", sync);
    window.addEventListener("storage", sync);
    return () => {
      cancelled = true;
      clearTimeout(id);
      window.removeEventListener("auth-changed", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  useEffect(() => {
    if (authed) return;
    const id = setTimeout(() => setProfileOpen(false), 0);
    return () => clearTimeout(id);
  }, [authed]);

  // Apply theme class whenever theme state changes
  useEffect(() => {
    if (typeof window === "undefined") return;

    if (theme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }

    // Only save to localStorage after mount to avoid overwriting on initial load
    if (mounted) {
      window.localStorage.setItem("theme", theme);
    }
  }, [theme, mounted]);

  const toggleTheme = () => {
    setTheme((prev) => {
      const next = prev === "dark" ? "light" : "dark";

      // Immediately update the DOM and localStorage
      if (typeof window !== "undefined") {
        if (next === "dark") {
          document.documentElement.classList.add("dark");
        } else {
          document.documentElement.classList.remove("dark");
        }
        window.localStorage.setItem("theme", next);
      }

      return next;
    });
  };

  const openGalleryModal = () => {
    if (typeof window === "undefined") return;
    window.dispatchEvent(new CustomEvent("open-products-gallery"));
  };

  // Helper function to handle scroll to section
  const handleScrollToSection = (scrollToId: string, href: string) => {
    // If already on the page, just scroll
    if (pathname === href) {
      const el = document.getElementById(scrollToId);
      if (el) {
        const header = document.querySelector("header");
        const headerHeight = header
          ? Math.ceil(header.getBoundingClientRect().height)
          : 0;
        const extraOffset = 8;
        const targetTop =
          el.getBoundingClientRect().top +
          window.scrollY -
          headerHeight -
          extraOffset;
        const maxScroll =
          document.documentElement.scrollHeight - window.innerHeight;
        const clampedTop = Math.min(
          Math.max(targetTop, 0),
          Math.max(maxScroll, 0),
        );
        window.scrollTo({ top: clampedTop, behavior: "smooth" });
      }
    }
    // Otherwise navigate to the page (the page should handle scrolling via URL hash or useEffect)
  };

  useEffect(() => {
    const handleScroll = () => {
      const y =
        window.scrollY ||
        document.documentElement.scrollTop ||
        document.body.scrollTop ||
        0;
      setScrolled(y > 20);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const handleOpenProfile = () => {
      setProfileOpen(true);
      setNotificationsOpen(false);
    };
    window.addEventListener("open-profile-modal", handleOpenProfile);
    return () =>
      window.removeEventListener("open-profile-modal", handleOpenProfile);
  }, []);

  // WalletPanel handles outside click + escape.

  useEffect(() => {
    if (typeof window === "undefined") return;
    const handleOpenContact = () => {
      setContactOpen(true);
      setNotificationsOpen(false);
      setProfileOpen(false);
      setWalletOpen(false);
    };
    window.addEventListener("open-contact-modal", handleOpenContact);
    return () =>
      window.removeEventListener("open-contact-modal", handleOpenContact);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const handleOpenWalletPopup = () => {
      if (pathname !== "/landing") {
        router.push("/landing");
        window.setTimeout(() => setWalletOpen(true), 180);
        return;
      }
      setWalletOpen(true);
    };
    window.addEventListener("open-wallet-popup", handleOpenWalletPopup);
    return () =>
      window.removeEventListener("open-wallet-popup", handleOpenWalletPopup);
  }, [pathname, router]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const handleOpenLandingCoupons = () => {
      setLandingPopup(null);
      if (pathname !== "/landing") {
        router.push("/landing?scroll=coupon-packages");
        return;
      }
      window.setTimeout(() => {
        document.body.style.overflow = "";
        document.documentElement.style.overflow = "";
        handleScrollToSection("coupon-packages", "/landing");
      }, 80);
    };
    window.addEventListener("wallet-open-landing-coupons", handleOpenLandingCoupons);
    return () =>
      window.removeEventListener(
        "wallet-open-landing-coupons",
        handleOpenLandingCoupons,
      );
  }, [pathname, router]);

  useEffect(() => {
    // Close the mobile menu asynchronously on route change to avoid
    // calling setState directly in the effect body.
    const id = setTimeout(() => setMobileOpen(false), 0);
    return () => clearTimeout(id);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    const handleTab = (e: KeyboardEvent) => {
      trapTabKey(e, mobileMenuRef.current);
    };
    const prevFocus = document.activeElement as HTMLElement | null;
    const focusTarget =
      mobileMenuRef.current?.querySelector<HTMLElement>(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
      ) ?? mobileMenuRef.current;
    focusTarget?.focus();
    document.addEventListener("keydown", handleEscape);
    document.addEventListener("keydown", handleTab);
    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.removeEventListener("keydown", handleTab);
      prevFocus?.focus();
    };
  }, [mobileOpen]);

  useEffect(() => {
    const id = setTimeout(() => {
      if (pathname !== "/landing") {
        setLandingPopup(null);
      }
      setProfileModalOpen(false);
    }, 0);
    return () => clearTimeout(id);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  const handleMarkAsRead = (id: string) => {
    setActiveNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n)),
    );
  };

  const handleMarkAllAsRead = () => {
    setActiveNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const handleDeleteNotification = (id: string) => {
    setActiveNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  const handleLogout = () => {
    clearUserContext();
    setProfileOpen(false);
    setNotificationsOpen(false);
    setMobileOpen(false);
    setLogoutConfirmOpen(false);
  };

  const openLogoutConfirm = () => {
    setLogoutConfirmOpen(true);
    setProfileOpen(false);
    setNotificationsOpen(false);
  };

  const openAuthModal = (mode: "login" | "signup" | "quick") => {
    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("open-auth-modal", { detail: { mode } }),
      );
    }
    if (pathname !== "/landing") {
      router.push(`/landing?auth=${mode}`);
    }
  };

  const openSearch = () => {
    setSearchOpen(true);
    setNotificationsOpen(false);
    setProfileOpen(false);
  };

  const openAuthedDestination = (kind: "wallet" | "settings") => {
    if (kind === "wallet") {
      openWalletPanel();
      return;
    }
    setLandingPopup("settings");
  };
  const openWalletPanel = () => {
    setWalletOpen(true);
    setNotificationsOpen(false);
    setProfileOpen(false);
    setLandingPopup(null);
  };
  const openNotificationsPopup = () => {
    setActiveNotification(null);
    setLandingPopup("notifications");
    setNotificationsOpen(false);
    setProfileOpen(false);
  };

  const openNotificationDetails = (notification: NotificationType) => {
    setActiveNotification(notification);
    setNotificationsOpen(false);
    setNotificationsOpen(false);
    setProfileOpen(false);

    // Dispatch event to open LotDetailModal
    if (typeof window !== "undefined") {
      // Extract lot id from link, e.g., "/auctions/lot-001" -> "lot-001"
      const lotId = notification.link.split('/').pop() || '001';
      window.dispatchEvent(
        new CustomEvent("open-lot-detail-modal", { 
          detail: { 
            lotId,
            userWon: notification.type === 'win' // Assume win notifications mean user won
          } 
        }),
      );
    }
  };

  const openContact = () => {
    setContactOpen(true);
    setNotificationsOpen(false);
    setProfileOpen(false);
    setMobileOpen(false);
  };

  return (
    <>
      <div
        aria-hidden="true"
        className={cx(
          "h-16 sm:h-20 transition-all duration-300",
        )}
      />
      <header
        className={cx(
          "fixed top-0 left-0 right-0 z-[100] transition-all duration-300",
          scrolled
            ? "border-b border-slate-200/70 bg-white/65 backdrop-blur-2xl shadow-[0_8px_30px_rgba(15,23,42,0.12)] dark:border-white/10 dark:bg-[#03050a]/95 dark:shadow-[0_8px_30px_rgba(0,0,0,0.6)]"
            : "border-b border-slate-200/50 bg-white/40 backdrop-blur-xl dark:border-white/10 dark:bg-[#0b0f21]/90",
        )}
      >
        <div className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between sm:h-20">
            {/* Logo */}
            <Link
              href="/landing"
              className="group flex items-center gap-3 relative z-[110]"
            >
              <div className="relative">
                <div className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-emerald-400 via-emerald-500 to-cyan-500 font-black text-white shadow-lg shadow-emerald-500/25 transition-transform duration-300 group-hover:scale-105 group-hover:rotate-3">
                  D
                </div>
                <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-emerald-400 to-cyan-500 opacity-0 blur-xl transition-opacity duration-300 group-hover:opacity-50" />
              </div>
              <div className="hidden sm:block">
                <div className="text-base font-black tracking-wide text-slate-900 dark:text-white">
                  DEAL IT
                </div>
                <div className="text-[10px] font-medium uppercase tracking-wider text-slate-500 dark:text-white/50">
                  Premium Auctions
                </div>
              </div>
            </Link>

            {/* Desktop Nav */}
            <nav className="hidden items-center gap-1 md:flex relative z-[110]">
              {mounted ? activeNav.map((n) => {
                const active = authed ? isActive(pathname, n.href) : false;
                const IconComponent = n.icon;
                const isPrimary = "isPrimary" in n && n.isPrimary;
                const baseClass = cx(
                  "group relative flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all duration-200",
                  isPrimary &&
                    "bg-emerald-500 text-white shadow-[0_10px_30px_rgba(16,185,129,0.35)] hover:bg-emerald-400",
                  active
                    ? "bg-emerald-500/10 text-emerald-600 dark:bg-white/10 dark:text-white"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-white/60 dark:hover:bg-white/5 dark:hover:text-white",
                );
                const iconClass = cx(
                  "transition-colors",
                  isPrimary ? "text-white/90 group-hover:text-white" : "",
                  active
                    ? "text-emerald-500 dark:text-emerald-400"
                    : "text-slate-400 group-hover:text-emerald-500 dark:text-white/40 dark:group-hover:text-emerald-400",
                );

                // Handle gallery modal
                if ("opensGallery" in n && n.opensGallery) {
                  return (
                    <button
                      key={n.name}
                      type="button"
                      onClick={openGalleryModal}
                      className={baseClass}
                    >
                      <span className={iconClass}>
                        <IconComponent className="h-4 w-4" />
                      </span>
                      {n.name}
                    </button>
                  );
                }

                // Handle contact modal
                if ("opensContact" in n && n.opensContact) {
                  return (
                    <button
                      key={n.name}
                      type="button"
                      onClick={openContact}
                      className={baseClass}
                    >
                      <span className={iconClass}>
                        <IconComponent className="h-4 w-4" />
                      </span>
                      {n.name}
                    </button>
                  );
                }

                if (
                  authed &&
                  isLanding &&
                  (n.href === "/wallet" ||
                    n.href === "/settings")
                ) {
                  const kind =
                    n.href === "/wallet"
                      ? "wallet"
                      : "settings";
                  return (
                    <button
                      key={n.name}
                      type="button"
                      onClick={() =>
                        kind === "wallet"
                          ? openWalletPanel()
                          : openAuthedDestination("settings")
                      }
                      className={baseClass}
                    >
                      <span className={iconClass}>
                        <IconComponent className="h-4 w-4" />
                      </span>
                      {n.name}
                    </button>
                  );
                }

                // Handle scroll to section
                if ("scrollToId" in n && n.scrollToId) {
                  return (
                    <Link
                      key={n.name}
                      href={n.href}
                      onClick={(e) => {
                        if (pathname === n.href) {
                          e.preventDefault();
                          handleScrollToSection(n.scrollToId!, n.href);
                        }
                      }}
                      className={baseClass}
                    >
                      <span className={iconClass}>
                        <IconComponent className="h-4 w-4" />
                      </span>
                      {n.name}
                      {active && (
                        <span className="absolute bottom-0 left-1/2 h-0.5 w-8 -translate-x-1/2 rounded-full bg-gradient-to-r from-emerald-400 to-cyan-400" />
                      )}
                    </Link>
                  );
                }

                // Regular link
                return (
                  <Link key={n.name} href={n.href} className={baseClass}>
                    <span className={iconClass}>
                      <IconComponent className="h-4 w-4" />
                    </span>
                    {n.name}
                    {active && (
                      <span className="absolute bottom-0 left-1/2 h-0.5 w-8 -translate-x-1/2 rounded-full bg-gradient-to-r from-emerald-400 to-cyan-400" />
                    )}
                  </Link>
                );
              }) : null}
            </nav>

            {/* Right actions */}
            <div className="flex items-center gap-2 sm:gap-3 relative z-[110]">
              {/* Search */}
              {showSearch && (
                <button
                  type="button"
                  onClick={openSearch}
                  className="group relative hidden md:block"
                  aria-label="Open search"
                >
                  <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-emerald-500/20 to-cyan-500/20 opacity-0 blur-lg transition-opacity duration-300 group-hover:opacity-100" />
                  <div className="relative flex w-56 items-center gap-3 rounded-xl border-2 border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-500 transition-all duration-300 hover:border-slate-300 hover:bg-slate-100 dark:border-white/10 dark:bg-white/5 dark:text-white/60 dark:hover:border-white/20 dark:hover:bg-white/10">
                    <Search className="h-4 w-4 text-slate-400 dark:text-white/40" />
                    <span className="truncate">
                      Search products, auctions...
                    </span>
                  </div>
                </button>
              )}

              {/* Wallet Button — only visible for authed users */}
              {authed && (
                <div className="relative">
                  <button
                    type="button"
                    ref={walletTriggerRef}
                    aria-label="Wallet"
                    aria-haspopup="dialog"
                    aria-expanded={walletOpen}
                    aria-controls="wallet-panel"
                    onClick={() => {
                      setNotificationsOpen(false);
                      setProfileOpen(false);
                      setSearchOpen(false);
                      setWalletOpen((prev) => !prev);
                    }}
                    className={cx(
                      "group relative grid h-11 w-11 place-items-center rounded-xl border-2 transition-all",
                      "border-slate-200 bg-slate-50 text-slate-700 hover:border-cyan-400/50 hover:bg-cyan-500/10 hover:text-cyan-600 dark:border-white/10 dark:bg-white/5 dark:text-white/70 dark:hover:border-cyan-400/40 dark:hover:bg-cyan-500/10 dark:hover:text-cyan-400",
                    )}
                  >
                    <Wallet className="h-5 w-5 transition-transform group-hover:scale-110" />
                  </button>

                  <WalletPanel
                    isOpen={walletOpen}
                    onClose={() => setWalletOpen(false)}
                    triggerRef={walletTriggerRef}
                    theme={theme}
                  />
                </div>
              )}

              {/* Notifications */}
              <div className="relative">
                <button
                  ref={notificationsTriggerRef}
                  onClick={() => {
                    setNotificationsOpen(!notificationsOpen);
                    setProfileOpen(false);
                    setWalletOpen(false);
                  }}
                  aria-label="Notifications"
                  aria-haspopup="dialog"
                  aria-expanded={notificationsOpen}
                  aria-controls="notifications-panel"
                  className={cx(
                    "group relative grid h-11 w-11 place-items-center rounded-xl border-2 transition-all",
                    notificationsOpen
                      ? "border-emerald-500/50 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                      : "border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 hover:bg-slate-100 hover:text-slate-900 dark:border-white/10 dark:bg-white/5 dark:text-white/70 dark:hover:border-white/20 dark:hover:bg-white/10 dark:hover:text-white",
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
                  onOpenAll={openNotificationsPopup}
                  onOpenNotification={openNotificationDetails}
                  notifications={activeNotifications}
                  onMarkAsRead={handleMarkAsRead}
                  onMarkAllAsRead={handleMarkAllAsRead}
                  onDelete={handleDeleteNotification}
                  triggerRef={notificationsTriggerRef}
                />
              </div>

              {/* Theme toggle */}
              <button
                type="button"
                onClick={toggleTheme}
                aria-label="Toggle theme"
                className="group grid h-11 w-11 place-items-center rounded-xl border-2 border-slate-200 bg-slate-50 text-slate-700 transition-all hover:border-slate-300 hover:bg-slate-100 hover:text-slate-900 dark:border-white/10 dark:bg-white/5 dark:text-white/70 dark:hover:border-white/20 dark:hover:bg-white/10 dark:hover:text-white"
              >
                {theme === "dark" ? (
                  <Sun className="h-5 w-5 transition-transform group-hover:rotate-45 group-hover:scale-110" />
                ) : (
                  <Moon className="h-5 w-5 transition-transform group-hover:-rotate-12 group-hover:scale-110" />
                )}
              </button>

              {authed ? (
                <div className="relative hidden sm:block">
                  <button
                    ref={profileTriggerRef}
                    onClick={() => {
                      setProfileOpen(!profileOpen);
                      setNotificationsOpen(false);
                      setWalletOpen(false);
                    }}
                    className={cx(
                      "group flex items-center gap-2 rounded-xl border-2 px-3 py-2 transition-all",
                      profileOpen
                        ? "border-emerald-500/50 bg-emerald-500/10 dark:bg-emerald-500/10"
                        : "border-slate-200 bg-slate-50 hover:border-slate-300 hover:bg-slate-100 dark:border-white/10 dark:bg-white/5 dark:hover:border-white/20 dark:hover:bg-white/10",
                    )}
                    aria-haspopup="menu"
                    aria-expanded={profileOpen}
                    aria-controls="profile-menu"
                  >
                    <div className="grid h-7 w-7 place-items-center rounded-lg bg-gradient-to-br from-emerald-500 to-cyan-500 text-xs font-bold text-white">
                      {profile.initials}
                    </div>
                    <ChevronDown
                      className={cx(
                        "h-4 w-4 text-gray-500 dark:text-white/50 transition-transform",
                        profileOpen && "rotate-180",
                      )}
                    />
                  </button>

                  <ProfileDropdown
                    isOpen={profileOpen}
                    onClose={() => setProfileOpen(false)}
                    onLogout={openLogoutConfirm}
                    profile={profile}
                    onOpenProfile={() => setProfileModalOpen(true)}
                    onOpenAuthedDestination={openAuthedDestination}
                    triggerRef={profileTriggerRef}
                  />
                </div>
              ) : (
                <div className="hidden sm:flex items-center">
                  <button
                    type="button"
                    onClick={() => openAuthModal("login")}
                    className="flex items-center gap-2 rounded-xl border-2 border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-sm font-semibold text-emerald-600 transition hover:border-emerald-500/50 hover:bg-emerald-500/15 dark:border-emerald-400/30 dark:text-emerald-300"
                  >
                    <User className="h-4 w-4" />
                    Login
                  </button>
                </div>
              )}

              {/* Mobile hamburger */}
              <button
                onClick={() => setMobileOpen(true)}
                className="grid h-11 w-11 place-items-center rounded-xl border-2 border-slate-200 bg-slate-50 text-slate-700 transition-all hover:border-slate-300 hover:bg-slate-100 hover:text-slate-900 dark:border-white/10 dark:bg-white/5 dark:text-white/70 dark:hover:border-white/20 dark:hover:bg-white/10 dark:hover:text-white md:hidden"
                aria-label="Open menu"
                aria-haspopup="dialog"
                aria-expanded={mobileOpen}
                aria-controls="mobile-menu"
              >
                <Menu className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-[200] md:hidden"
          onClick={() => setMobileOpen(false)}
        >
          <div className="absolute inset-0 bg-slate-900/35 backdrop-blur-sm dark:bg-black/70 animate-[fadeIn_200ms_ease-out]" />

          <aside
            className="absolute left-3 top-3 bottom-3 w-[calc(100%-24px)] max-w-[340px] overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-[0_40px_120px_rgba(15,23,42,0.2)] dark:border-white/10 dark:bg-[#080c14] dark:shadow-[0_40px_150px_rgba(0,0,0,0.8)] animate-[slideIn_300ms_ease-out]"
            onClick={(e) => e.stopPropagation()}
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
            ref={mobileMenuRef}
            tabIndex={-1}
          >
            <div className="pointer-events-none absolute inset-0 overflow-hidden">
              <div className="absolute -left-20 -top-20 h-64 w-64 rounded-full bg-emerald-500/10 blur-[100px]" />
              <div className="absolute -right-20 top-1/3 h-64 w-64 rounded-full bg-cyan-500/10 blur-[100px]" />
              <div className="absolute -bottom-20 left-1/3 h-64 w-64 rounded-full bg-violet-500/8 blur-[100px]" />
            </div>

            <div className="relative flex h-full flex-col">
              {/* Header */}
              <div className="flex items-center justify-between border-b border-slate-200 p-4 dark:border-white/10">
                <div className="flex items-center gap-3">
                  <div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-emerald-400 to-cyan-500 font-bold text-white">
                    D
                  </div>
                  <div>
                    <div className="text-sm font-bold text-slate-900 dark:text-white">DEAL IT</div>
                    <div className="text-[10px] text-slate-500 dark:text-white/50">Menu</div>
                  </div>
                </div>
                <button
                  onClick={() => setMobileOpen(false)}
                  className="grid h-10 w-10 place-items-center rounded-xl border border-slate-200 bg-slate-100 text-slate-600 transition hover:bg-slate-200 dark:border-white/10 dark:bg-white/5 dark:text-white/70 dark:hover:bg-white/10"
                  aria-label="Close menu"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* User Profile (Mobile) */}
              <div className="border-b border-slate-200 p-4 dark:border-white/10">
                {authed ? (
                  <div>
                    <div className="flex items-center gap-3">
                      <div className="relative">
                    <div className="grid h-12 w-12 place-items-center rounded-xl bg-gradient-to-br from-emerald-500 to-cyan-500 font-bold text-white">
                          {profile.initials}
                        </div>
                        {profile.verified && (
                          <div className="absolute -bottom-1 -right-1 grid h-5 w-5 place-items-center rounded-full bg-white dark:bg-[#080c14]">
                            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                          </div>
                        )}
                      </div>
                      <div>
                        <button
                          type="button"
                          onClick={() => {
                            setMobileOpen(false);
                            setProfileModalOpen(true);
                          }}
                          className="text-left font-semibold text-slate-900 transition hover:text-emerald-600 dark:text-white dark:hover:text-emerald-200"
                        >
                          {profile.name}
                        </button>
                        <p className="text-xs text-slate-500 dark:text-white/50">
                          {profile.email}
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setMobileOpen(false);
                          openWalletPanel();
                        }}
                        className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-100/70 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-white/10 dark:bg-white/[0.02] dark:text-white/70 dark:hover:bg-white/5"
                      >
                        <Wallet className="h-4 w-4 text-cyan-400" />
                        Wallet
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setMobileOpen(false);
                          openAuthedDestination("settings");
                        }}
                        className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-100/70 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-white/10 dark:bg-white/[0.02] dark:text-white/70 dark:hover:bg-white/5"
                      >
                        <Settings className="h-4 w-4 text-violet-400" />
                        Settings
                      </button>
                      <button
                        onClick={() => {
                          setMobileOpen(false);
                          openLogoutConfirm();
                        }}
                        className="col-span-2 flex items-center gap-2 rounded-xl border border-rose-500/20 bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-300 transition hover:bg-rose-500/20"
                      >
                        <LogOut className="h-4 w-4" />
                        Logout
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setMobileOpen(false);
                        openAuthModal("login");
                      }}
                      className="flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-400/40 bg-emerald-400/10 py-3 text-sm font-semibold text-emerald-700 dark:border-emerald-400/30 dark:text-emerald-200"
                    >
                      <User className="h-4 w-4" />
                      Login
                    </button>
                  </div>
                )}
              </div>

              {/* Search */}
              {showSearch && (
                <div className="p-4">
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      openSearch();
                    }}
                    className="flex w-full items-center gap-3 rounded-xl border-2 border-slate-200 bg-slate-100/70 px-4 py-3 text-sm text-slate-700 transition hover:bg-slate-100 dark:border-white/10 dark:bg-white/5 dark:text-white/70 dark:hover:bg-white/10"
                  >
                    <Search className="h-4 w-4 text-slate-400 dark:text-white/40" />
                    <span>Search products...</span>
                  </button>
                </div>
              )}

              {/* Scrollable content */}
              <div className="flex-1 overflow-y-auto px-4 pb-4">
                {/* Main Nav */}
                <div className="mb-4">
                  <div className="mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-white/40">
                    Navigation
                  </div>
                  <nav className="space-y-1">
                    {mounted ? activeNav.map((n) => {
                      const active = authed ? isActive(pathname, n.href) : false;
                      const IconComponent = n.icon;
                      const isPrimary = "isPrimary" in n && n.isPrimary;
                      const itemClasses = cx(
                        "group flex items-center justify-between rounded-xl border-2 px-4 py-3 transition-all duration-200",
                        isPrimary &&
                          "border-emerald-400/60 bg-emerald-500/15 shadow-[0_0_24px_rgba(16,185,129,0.2)]",
                        active
                          ? "border-emerald-500/40 bg-emerald-500/10 shadow-[0_0_20px_rgba(16,185,129,0.1)]"
                          : "border-slate-200 bg-slate-100/70 hover:bg-slate-100 dark:border-transparent dark:bg-white/[0.03] dark:hover:bg-white/5",
                      );
                      const iconClass = cx(
                        "grid h-8 w-8 place-items-center rounded-lg transition-colors",
                        isPrimary && "bg-emerald-500/20 text-emerald-300",
                        active
                          ? "bg-emerald-500/20 text-emerald-400"
                          : "bg-slate-200/70 text-slate-500 group-hover:text-slate-700 dark:bg-white/10 dark:text-white/50 dark:group-hover:text-white/70",
                      );
                      const textClass = cx(
                        "text-sm font-semibold transition-colors",
                        isPrimary && "text-white",
                        active ? "text-slate-900 dark:text-white" : "text-slate-700 dark:text-white/70",
                      );
                      const chevronClass = cx(
                        "h-4 w-4 transition-all",
                        isPrimary && "text-emerald-300",
                        active
                          ? "text-emerald-400"
                          : "text-slate-400 group-hover:translate-x-1 group-hover:text-slate-600 dark:text-white/30 dark:group-hover:text-white/50",
                      );

                      if ("opensGallery" in n && n.opensGallery) {
                        return (
                          <button
                            key={n.name}
                            type="button"
                            onClick={() => {
                              setMobileOpen(false);
                              openGalleryModal();
                            }}
                            className={`${itemClasses} w-full`}
                          >
                            <div className="flex items-center gap-3">
                              <span className={iconClass}>
                                <IconComponent className="h-4 w-4" />
                              </span>
                              <span className={textClass}>{n.name}</span>
                            </div>
                            <ChevronRight className={chevronClass} />
                          </button>
                        );
                      }

                      if ("opensContact" in n && n.opensContact) {
                        return (
                          <button
                            key={n.name}
                            type="button"
                            onClick={() => {
                              setMobileOpen(false);
                              openContact();
                            }}
                            className={`${itemClasses} w-full`}
                          >
                            <div className="flex items-center gap-3">
                              <span className={iconClass}>
                                <IconComponent className="h-4 w-4" />
                              </span>
                              <span className={textClass}>{n.name}</span>
                            </div>
                            <ChevronRight className={chevronClass} />
                          </button>
                        );
                      }

                      if (
                        authed &&
                        isLanding &&
                        (n.href === "/wallet" ||
                          n.href === "/settings")
                      ) {
                        const kind =
                          n.href === "/wallet"
                            ? "wallet"
                            : "settings";
                        return (
                          <button
                            key={n.name}
                            type="button"
                            onClick={() => {
                              setMobileOpen(false);
                              if (kind === "wallet") {
                                openWalletPanel();
                              } else {
                                openAuthedDestination("settings");
                              }
                            }}
                            className={`${itemClasses} w-full`}
                          >
                            <div className="flex items-center gap-3">
                              <span className={iconClass}>
                                <IconComponent className="h-4 w-4" />
                              </span>
                              <span className={textClass}>{n.name}</span>
                            </div>
                            <ChevronRight className={chevronClass} />
                          </button>
                        );
                      }

                      if ("scrollToId" in n && n.scrollToId) {
                        return (
                          <Link
                            key={n.name}
                            href={n.href}
                            onClick={(e) => {
                              setMobileOpen(false);
                              if (pathname === n.href) {
                                e.preventDefault();
                                handleScrollToSection(n.scrollToId!, n.href);
                              }
                            }}
                            className={`${itemClasses} w-full`}
                          >
                            <div className="flex items-center gap-3">
                              <span className={iconClass}>
                                <IconComponent className="h-4 w-4" />
                              </span>
                              <span className={textClass}>{n.name}</span>
                            </div>
                            <ChevronRight className={chevronClass} />
                          </Link>
                        );
                      }

                      return (
                        <Link
                          key={n.name}
                          href={n.href}
                          className={`${itemClasses} w-full`}
                        >
                          <div className="flex items-center gap-3">
                            <span className={iconClass}>
                              <IconComponent className="h-4 w-4" />
                            </span>
                            <span className={textClass}>{n.name}</span>
                          </div>
                          <ChevronRight className={chevronClass} />
                        </Link>
                      );
                    }) : null}
                  </nav>
                </div>

                {/* Wallet (Mobile) */}
                <div className="mb-4">
                  <Link
                    href="/wallet"
                    onClick={() => setMobileOpen(false)}
                    className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-100/70 p-4 text-left transition hover:bg-slate-100 dark:border-white/10 dark:bg-white/[0.02] dark:hover:bg-white/5"
                  >
                    <div className="flex items-center gap-3">
                      <div className="grid h-10 w-10 place-items-center rounded-xl bg-slate-200/70 dark:bg-white/10">
                        <Wallet className="h-5 w-5 text-cyan-500 dark:text-cyan-400" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-slate-700 dark:text-white/70">
                          Wallet
                        </p>
                        <p className="text-xs text-slate-500 dark:text-white/40">
                          Manage your balance
                        </p>
                      </div>
                    </div>
                    <ChevronRight className="h-4 w-4 text-slate-400 dark:text-white/30" />
                  </Link>
                </div>

                {/* Notifications (Mobile) */}
                <div className="mb-4">
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      setNotificationsOpen(true);
                    }}
                    className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-100/70 p-4 text-left transition hover:bg-slate-100 dark:border-white/10 dark:bg-white/[0.02] dark:hover:bg-white/5"
                  >
                    <div className="flex items-center gap-3">
                      <div className="relative grid h-10 w-10 place-items-center rounded-xl bg-slate-200/70 dark:bg-white/10">
                        <Bell className="h-5 w-5 text-slate-500 dark:text-white/50" />
                        {unreadCount > 0 && (
                          <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-rose-500 text-[10px] font-bold text-white">
                            {unreadCount}
                          </span>
                        )}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-slate-700 dark:text-white/70">
                          Notifications
                        </p>
                        <p className="text-xs text-slate-500 dark:text-white/40">
                          {unreadCount} unread
                        </p>
                      </div>
                    </div>
                    <ChevronRight className="h-4 w-4 text-slate-400 dark:text-white/30" />
                  </button>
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
                      <div className="text-sm font-bold text-slate-900 dark:text-white">
                        12 Live Auctions
                      </div>
                      <div className="text-xs text-slate-500 dark:text-white/50">
                        Bid now before they end
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="border-t border-slate-200 p-4 space-y-2 dark:border-white/10">
                {authed ? (
                  <>
                    <Link
                      href="/settings"
                      className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-100 py-3 font-medium text-slate-700 transition hover:bg-slate-200 dark:border-white/10 dark:bg-white/5 dark:text-white/70 dark:hover:bg-white/10"
                    >
                      <Settings className="h-4 w-4" />
                      Settings
                    </Link>
                    <button
                      onClick={openLogoutConfirm}
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-rose-500/20 to-rose-500/10 py-3 font-medium text-rose-400 transition hover:from-rose-500/30 hover:to-rose-500/20"
                    >
                      <LogOut className="h-4 w-4" />
                      Sign Out
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        setMobileOpen(false);
                        openAuthModal("login");
                      }}
                      className="flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-400/40 bg-emerald-400/10 py-3 font-medium text-emerald-700 dark:border-emerald-400/30 dark:text-emerald-200"
                    >
                      <User className="h-4 w-4" />
                      Login
                    </button>
                  </>
                )}
              </div>
            </div>
          </aside>
        </div>
      )}

      {overlayActive && (
        <button
          type="button"
          aria-hidden="true"
          tabIndex={-1}
          onClick={() => {
            if (walletOpen) setWalletOpen(false);
            if (notificationsOpen) setNotificationsOpen(false);
          }}
          className="fixed inset-0 z-[50] bg-black/30 backdrop-blur-sm"
        />
      )}

      <SearchModal
        isOpen={searchOpen}
        onCloseAction={() => setSearchOpen(false)}
      />
      <ContactModal isOpen={contactOpen} onClose={() => setContactOpen(false)} />
      <ProfileEditModal
        isOpen={profileModalOpen}
        onClose={() => setProfileModalOpen(false)}
        profile={profile}
        onSaveAction={setProfile}
      />
      {landingPopupConfig && (
        <SimpleModal
          isOpen={!!landingPopup}
          onClose={() => {
            setLandingPopup(null);
            setActiveNotification(null);
          }}
          title={landingPopupConfig.title}
          subtitle={landingPopupConfig.subtitle}
        >
          {landingPopup === "notifications" ? (
            <div className="space-y-3">
              {activeNotification ? (
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 dark:border-white/10 dark:bg-white/[0.03]">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                        {activeNotification.title}
                      </h3>
                      <p className="mt-1 text-xs text-slate-500 dark:text-white/50">
                        {activeNotification.time}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveNotification(null)}
                      className="rounded-md px-2 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-100 dark:text-white/70 dark:hover:bg-white/10"
                    >
                      Back
                    </button>
                  </div>
                  <p className="mt-3 text-sm text-slate-700 dark:text-white/70">
                    {activeNotification.message}
                  </p>
                  {activeNotification.link && (
                    <p className="mt-3 text-xs text-slate-500 dark:text-white/50">
                      Action: {activeNotification.link}
                    </p>
                  )}
                </div>
              ) : activeNotifications.length === 0 ? (
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700 dark:border-white/10 dark:bg-white/[0.03] dark:text-white/70">
                  No notifications yet.
                </div>
              ) : (
                <div className="divide-y divide-slate-200 dark:divide-white/10 rounded-2xl border border-slate-200 dark:border-white/10 overflow-hidden">
                  {activeNotifications.map((n) => {
                    const IconComponent = n.icon;
                    return (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => openNotificationDetails(n)}
                        className="flex w-full gap-3 p-4 text-left bg-white/80 dark:bg-white/[0.02] hover:bg-slate-100 dark:hover:bg-white/5"
                      >
                        <div
                          className={cx(
                            "grid h-10 w-10 shrink-0 place-items-center rounded-xl border",
                            colorMap[n.color],
                          )}
                        >
                          <IconComponent className="h-5 w-5" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold text-slate-900 dark:text-white">
                            {n.title}
                          </p>
                          <p className="mt-0.5 text-xs text-slate-600 dark:text-white/60">
                            {n.message}
                          </p>
                          <p className="mt-1 text-[10px] text-slate-400 dark:text-white/35">
                            {n.time}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700 dark:border-white/10 dark:bg-white/[0.03] dark:text-white/70">
                This section is available in a popup on the landing page.
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/10 p-4 text-xs text-emerald-700 dark:text-emerald-300">
                  Live updates available
                </div>
                <div className="rounded-2xl border border-cyan-500/20 bg-cyan-500/10 p-4 text-xs text-cyan-700 dark:text-cyan-300">
                  Secure account access
                </div>
              </div>
            </div>
          )}
        </SimpleModal>
      )}
      <SimpleModal
        isOpen={logoutConfirmOpen}
        onClose={() => setLogoutConfirmOpen(false)}
        title="Log out?"
        showCloseButton={false}
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-700 dark:text-white/70">
            Your current session will end. Any unsaved changes may be lost.
          </p>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-xl border border-[#D63B3B] bg-transparent py-3 text-sm font-semibold text-[#D63B3B] transition hover:bg-[#D63B3B]/10 dark:border-[#D63B3B] dark:text-[#D63B3B] dark:hover:bg-[#D63B3B]/20"
            >
              Log Out
            </button>
            <button
              type="button"
              onClick={() => setLogoutConfirmOpen(false)}
              className="rounded-xl bg-slate-900 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100"
              autoFocus
            >
              Cancel
            </button>
          </div>
        </div>
      </SimpleModal>

      {activeNotification && (
        <SimpleModal
          isOpen={!!activeNotification}
          onClose={() => setActiveNotification(null)}
          title={activeNotification.title}
        >
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <div
                className={cx(
                  "grid h-12 w-12 shrink-0 place-items-center rounded-xl border",
                  colorMap[activeNotification.color],
                )}
              >
                <activeNotification.icon className="h-6 w-6" />
              </div>
              <div className="flex-1">
                <p className="text-sm text-slate-700 dark:text-white/70">
                  {activeNotification.message}
                </p>
                <p className="mt-2 text-xs text-slate-500 dark:text-white/50">
                  {activeNotification.time}
                </p>
              </div>
            </div>
            {activeNotification.link && (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-white/10 dark:bg-white/[0.02]">
                <p className="text-xs font-medium text-slate-600 dark:text-white/60">
                  Related Link
                </p>
                <Link
                  href={activeNotification.link}
                  className="mt-1 block text-sm text-emerald-600 hover:text-emerald-700 dark:text-emerald-400 dark:hover:text-emerald-300"
                >
                  {activeNotification.link}
                </Link>
              </div>
            )}
          </div>
        </SimpleModal>
      )}

      <style jsx global>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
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
        @keyframes dropdownIn {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .wallet-scroll {
          scrollbar-width: thin;
          scrollbar-color: #0f828c40 transparent;
        }
        .wallet-scroll::-webkit-scrollbar {
          width: 6px;
        }
        .wallet-scroll::-webkit-scrollbar-track {
          background: transparent;
        }
        .wallet-scroll::-webkit-scrollbar-thumb {
          background: linear-gradient(180deg, #0f828c80, #78b9b580);
          border-radius: 999px;
        }
        .wallet-scroll::-webkit-scrollbar-thumb:hover {
          background: linear-gradient(180deg, #0f828c, #78b9b5);
        }

        .dark .wallet-scroll {
          scrollbar-color: #78b9b540 transparent;
        }
        .dark .wallet-scroll::-webkit-scrollbar-thumb {
          background: linear-gradient(180deg, #0f828c60, #78b9b560);
        }
        .dark .wallet-scroll::-webkit-scrollbar-thumb:hover {
          background: linear-gradient(180deg, #0f828c, #78b9b5);
        }
      `}</style>
    </>
  );
}
