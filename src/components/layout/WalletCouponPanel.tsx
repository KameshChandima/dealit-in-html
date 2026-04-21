"use client";

import {
  CSSProperties,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
} from "react";

// ── Types ──────────────────────────────────────────────────────────────────

type WalletTab = "coupons" | "history";
type CouponTone = "bronze" | "silver" | "gold" | "diamond";
type CouponStatus = "Active" | "Used" | "Gifted";
type TxKind = "purchase" | "redeem" | "debit" | "credit" | "transfer" | "gift";
type CouponAction = "redeem" | "gift" | null;
type ToastKind = "success" | "error";

interface Coupon {
  id: string;
  code: string;
  packageName: string;
  prefix: string;
  tone: CouponTone;
  lkr: number;
  tokens: number;
  status: CouponStatus;
  createdAt: string;
  redeemedAt?: string;
  giftedAt?: string;
  giftedTo?: string;
}

interface Tx {
  id: string;
  label: string;
  kind: TxKind;
  at: string;
  tokenChange: number;
  lkrAmount?: number;
}

interface User {
  phoneNumber: string;
  name: string;
  tokenBalance: number;
}

interface Toast {
  kind: ToastKind;
  message: string;
}

type UserAction = { type: "CREDIT_TOKENS"; userPhone: string; amount: number };

// ── Constants ──────────────────────────────────────────────────────────────

const CURRENT_USER_PHONE = "+94771234567";
const TOKEN_RATE_LKR = 1000;
const TOKEN_RATE_TOKENS = 300;

const PRELOADED_COUPONS: Coupon[] = [
  {
    id: "c-1",
    code: "SLV-AB9Q-L2M7",
    packageName: "Silver Plus",
    prefix: "SLV",
    tone: "silver",
    lkr: 2500,
    tokens: 800,
    status: "Active",
    createdAt: "2026-02-20T09:10:00.000Z",
  },
  {
    id: "c-2",
    code: "GLD-P7KD-1N4X",
    packageName: "Gold Pro",
    prefix: "GLD",
    tone: "gold",
    lkr: 5000,
    tokens: 1800,
    status: "Used",
    createdAt: "2026-02-17T08:30:00.000Z",
    redeemedAt: "2026-02-17T08:45:00.000Z",
  },
  {
    id: "c-3",
    code: "BRZ-X7TQ-9P2K",
    packageName: "Bronze Starter",
    prefix: "BRZ",
    tone: "bronze",
    lkr: 1000,
    tokens: 300,
    status: "Active",
    createdAt: "2026-03-01T11:00:00.000Z",
  },
  {
    id: "c-4",
    code: "DMD-KQ8R-3NV1",
    packageName: "Diamond Elite",
    prefix: "DMD",
    tone: "diamond",
    lkr: 12000,
    tokens: 4500,
    status: "Active",
    createdAt: "2026-03-10T08:00:00.000Z",
  },
];

const PRELOADED_HISTORY: Tx[] = [
  {
    id: "t-1",
    label: "Coupon Purchase · Silver Plus",
    kind: "purchase",
    at: "2026-02-20T09:10:00.000Z",
    tokenChange: 0,
    lkrAmount: 2500,
  },
  {
    id: "t-2",
    label: "Coupon Redeemed · Gold Pro",
    kind: "redeem",
    at: "2026-02-17T08:45:00.000Z",
    tokenChange: 1800,
    lkrAmount: 5000,
  },
  {
    id: "t-3",
    label: "Auction Listing Fee",
    kind: "debit",
    at: "2026-02-22T14:05:00.000Z",
    tokenChange: -120,
  },
  {
    id: "t-4",
    label: "Bid Placement Fee",
    kind: "debit",
    at: "2026-02-23T10:34:00.000Z",
    tokenChange: -65,
  },
];

const INITIAL_USERS: User[] = [
  { phoneNumber: "+94771234567", name: "Asel Perera", tokenBalance: 1915 },
  { phoneNumber: "+94779876543", name: "Kasun P.", tokenBalance: 3200 },
  { phoneNumber: "+94712345678", name: "Nimal S.", tokenBalance: 800 },
  { phoneNumber: "+94756789012", name: "Dilani R.", tokenBalance: 5000 },
];

// ── Tone / Kind config ─────────────────────────────────────────────────────

interface ToneConfig {
  badge: string;
  glow: string;
  label: string;
  gradient: string;
  badgeDark: string;
  glowDark: string;
  gradientDark: string;
}

const TONE_CONFIG: Record<CouponTone, ToneConfig> = {
  bronze: {
    badge: "#cd7f32",
    glow: "rgba(205,127,50,0.25)",
    label: "Bronze",
    gradient: "linear-gradient(135deg, #fff2df, #f4dfc5)",
    badgeDark: "#d4a574",
    glowDark: "rgba(212,165,116,0.3)",
    gradientDark: "linear-gradient(135deg, #4a3520, #2a1c10)",
  },
  silver: {
    badge: "#a8b8c8",
    glow: "rgba(168,184,200,0.2)",
    label: "Silver",
    gradient: "linear-gradient(135deg, #f8fbff, #e7eef6)",
    badgeDark: "#c0d1e0",
    glowDark: "rgba(192,209,224,0.25)",
    gradientDark: "linear-gradient(135deg, #2a3440, #1a2330)",
  },
  gold: {
    badge: "#f0c040",
    glow: "rgba(240,192,64,0.25)",
    label: "Gold",
    gradient: "linear-gradient(135deg, #fff7dd, #f9ebbb)",
    badgeDark: "#ffd700",
    glowDark: "rgba(255,215,0,0.3)",
    gradientDark: "linear-gradient(135deg, #4a3c18, #2c2514)",
  },
  diamond: {
    badge: "#60c8f0",
    glow: "rgba(96,200,240,0.25)",
    label: "Diamond",
    gradient: "linear-gradient(135deg, #eaf8ff, #d7eefb)",
    badgeDark: "#87ceeb",
    glowDark: "rgba(135,206,235,0.3)",
    gradientDark: "linear-gradient(135deg, #1a2e40, #0c1e28)",
  },
};

interface KindMeta {
  color: string;
  bg: string;
  symbol: string;
}

const KIND_META: Record<TxKind, KindMeta> = {
  purchase: { color: "#a78bfa", bg: "rgba(167,139,250,0.12)", symbol: "↓" },
  redeem: { color: "#34d399", bg: "rgba(52,211,153,0.12)", symbol: "+" },
  debit: { color: "#f87171", bg: "rgba(248,113,113,0.12)", symbol: "−" },
  credit: { color: "#34d399", bg: "rgba(52,211,153,0.12)", symbol: "+" },
  transfer: { color: "#60a5fa", bg: "rgba(96,165,250,0.12)", symbol: "→" },
  gift: { color: "#f472b6", bg: "rgba(244,114,182,0.12)", symbol: "♡" },
};

// ── Helpers ────────────────────────────────────────────────────────────────

function formatLkr(v: number): string {
  return `LKR ${v.toLocaleString("en-US")}`;
}

function tokenToLkr(t: number): number {
  return Math.round((t / TOKEN_RATE_TOKENS) * TOKEN_RATE_LKR);
}

function makeId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
}

function formatDateTime(v: string): { date: string; time: string } {
  const d = new Date(v);
  const fmt = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
  const parts = fmt.formatToParts(d);
  const get = (type: Intl.DateTimeFormatPartTypes): string =>
    parts.find((p) => p.type === type)?.value ?? "";
  return {
    date: `${get("month")} ${get("day")}, ${get("year")}`,
    time: `${get("hour")}:${get("minute")} ${get("dayPeriod")}`,
  };
}

function normalizePhone(value: string): string {
  let v = value.trim().replace(/\s+/g, "");
  if (!v) return "";
  if (!v.startsWith("+")) {
    if (v.startsWith("94")) v = `+${v}`;
    else if (v.startsWith("0")) v = `+94${v.slice(1)}`;
    else v = `+94${v}`;
  }
  return v;
}

// ── Reducer ────────────────────────────────────────────────────────────────

function usersReducer(state: User[], action: UserAction): User[] {
  switch (action.type) {
    case "CREDIT_TOKENS":
      return state.map((u) =>
        u.phoneNumber === action.userPhone
          ? { ...u, tokenBalance: u.tokenBalance + action.amount }
          : u,
      );
    default:
      return state;
  }
}

// ── Icon Components ────────────────────────────────────────────────────────

interface IconProps {
  size?: number;
}

function TicketIcon({ size = 16 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z" />
      <line x1="9" x2="15" y1="12" y2="12" />
    </svg>
  );
}

function GiftIcon({ size = 16 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="3" y="8" width="18" height="4" rx="1" />
      <path d="M12 8v13" />
      <path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7" />
      <path d="M7.5 8a2.5 2.5 0 0 1 0-5A4.8 8 0 0 1 12 8a4.8 8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5" />
    </svg>
  );
}

function TagIcon({ size = 16 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42Z" />
      <circle cx="7.5" cy="7.5" r=".5" fill="currentColor" />
    </svg>
  );
}

function HistoryIcon({ size = 16 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
      <path d="M3 3v5h5" />
      <path d="M12 7v5l4 2" />
    </svg>
  );
}

function CheckCircleIcon({ size = 16 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
      <polyline points="22 4 12 14.01 9 11.01" />
    </svg>
  );
}

// ── CSS custom-property helper ─────────────────────────────────────────────
// Allows passing arbitrary CSS vars through inline style without TS errors.
type CSSVars = Record<`--${string}`, string>;

// ── Props ──────────────────────────────────────────────────────────────────

interface WalletCouponPanelProps {
  onCloseAction?: () => void;
  theme?: "dark" | "light";
}

// ── Main Component ──────────────────────────────────────────────────────────

export default function WalletCouponPanel({
  onCloseAction,
  theme,
}: WalletCouponPanelProps) {
  const [activeTab, setActiveTab] = useState<WalletTab>("coupons");
  const [users, dispatch] = useReducer(usersReducer, INITIAL_USERS);
  const [coupons, setCoupons] = useState<Coupon[]>(PRELOADED_COUPONS);
  const [history, setHistory] = useState<Tx[]>(PRELOADED_HISTORY);

  const [actionCoupon, setActionCoupon] = useState<Coupon | null>(null);
  const [couponAction, setCouponAction] = useState<CouponAction>(null);
  const [giftPhone, setGiftPhone] = useState<string>("");
  const [giftNote, setGiftNote] = useState<string>("");
  const [giftSuccess, setGiftSuccess] = useState<boolean>(false);
  const [giftError, setGiftError] = useState<string | null>(null);
  const [toast, setToast] = useState<Toast | null>(null);

  // ── Dark mode detection ────────────────────────────────────────────────
  const [domIsDark, setDomIsDark] = useState<boolean>(() => {
    return (
      typeof window !== "undefined" &&
      document.documentElement.classList.contains("dark")
    );
  });
  const isDark = theme ? theme === "dark" : domIsDark;

  useEffect(() => {
    if (theme) return;
    const check = () =>
      setDomIsDark(document.documentElement.classList.contains("dark"));
    check();
    const obs = new MutationObserver(check);
    obs.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
    return () => obs.disconnect();
  }, [theme]);

  // ── Derived state ──────────────────────────────────────────────────────
  const currentUser = useMemo<User>(
    () => users.find((u) => u.phoneNumber === CURRENT_USER_PHONE) ?? users[0],
    [users],
  );

  // ── Animated balance counter ───────────────────────────────────────────
  const [displayBalance, setDisplayBalance] = useState<number>(
    currentUser.tokenBalance,
  );
  const prevBalRef = useRef<number>(currentUser.tokenBalance);

  useEffect(() => {
    const start = prevBalRef.current;
    const end = currentUser.tokenBalance;
    if (start === end) return;
    let t0 = 0;
    const raf = (ts: number): void => {
      if (!t0) t0 = ts;
      const p = Math.min((ts - t0) / 600, 1);
      const ease = p < 0.5 ? 2 * p * p : -1 + (4 - 2 * p) * p;
      setDisplayBalance(Math.round(start + (end - start) * ease));
      if (p < 1) requestAnimationFrame(raf);
      else prevBalRef.current = end;
    };
    requestAnimationFrame(raf);
  }, [currentUser.tokenBalance]);

  // ── Toast auto-dismiss ─────────────────────────────────────────────────
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(t);
  }, [toast]);

  // ── Gift success auto-close — capture ID to avoid stale closure ────────
  useEffect(() => {
    if (!giftSuccess) return;
    const capturedId = actionCoupon?.id;
    const t = setTimeout(() => {
      setGiftSuccess(false);
      setCouponAction(null);
      setActionCoupon((prev) => (prev?.id === capturedId ? null : prev));
    }, 3000);
    return () => clearTimeout(t);
  }, [giftSuccess]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Sorted coupon lists ────────────────────────────────────────────────
  const sortedCoupons = useMemo<Coupon[]>(
    () =>
      [...coupons].sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      ),
    [coupons],
  );
  const activeCoupons = sortedCoupons.filter((c) => c.status === "Active");
  const usedCoupons = sortedCoupons.filter((c) => c.status !== "Active");

  const nGift = normalizePhone(giftPhone);
  const resolvedGift: User | undefined = users.find(
    (u) => u.phoneNumber === nGift && u.phoneNumber !== CURRENT_USER_PHONE,
  );

  // ── Handlers ──────────────────────────────────────────────────────────
  function addTx(tx: Tx): void {
    setHistory((prev) => [tx, ...prev]);
  }

  function handleRedeem(c: Coupon): void {
    if (c.status !== "Active") {
      setToast({ kind: "error", message: "Coupon is not active." });
      return;
    }
    const now = new Date().toISOString();
    setCoupons((prev) =>
      prev.map((x) =>
        x.id === c.id
          ? { ...x, status: "Used" as CouponStatus, redeemedAt: now }
          : x,
      ),
    );
    dispatch({
      type: "CREDIT_TOKENS",
      userPhone: currentUser.phoneNumber,
      amount: c.tokens,
    });
    addTx({
      id: makeId("t"),
      label: `Redeemed · ${c.packageName}`,
      kind: "redeem",
      at: now,
      tokenChange: c.tokens,
      lkrAmount: c.lkr,
    });
    setToast({
      kind: "success",
      message: `+${c.tokens.toLocaleString()} tokens credited`,
    });
    setCouponAction(null);
    setActionCoupon(null);
  }

  function handleGift(): void {
    setGiftError(null);
    if (!nGift) {
      setGiftError("Enter a recipient phone number.");
      return;
    }
    if (nGift === CURRENT_USER_PHONE) {
      setGiftError("Can't gift to yourself.");
      return;
    }
    if (!resolvedGift) {
      setGiftError("No user found with this number.");
      return;
    }
    if (!actionCoupon) return;
    const now = new Date().toISOString();
    setCoupons((prev) =>
      prev.map((c) =>
        c.id === actionCoupon.id
          ? {
              ...c,
              status: "Gifted" as CouponStatus,
              giftedAt: now,
              giftedTo: nGift,
            }
          : c,
      ),
    );
    addTx({
      id: makeId("t"),
      label: `Coupon Gifted · ${actionCoupon.packageName} → ${resolvedGift.name}`,
      kind: "gift",
      at: now,
      tokenChange: 0,
      lkrAmount: actionCoupon.lkr,
    });
    setGiftSuccess(true);
    setGiftPhone("");
    setGiftNote("");
  }

  function openAction(c: Coupon, action: CouponAction): void {
    setActionCoupon(c);
    setCouponAction(action);
    setGiftPhone("");
    setGiftNote("");
    setGiftError(null);
    setGiftSuccess(false);
  }

  function closeAction(): void {
    setCouponAction(null);
    setActionCoupon(null);
    setGiftSuccess(false);
  }

  // Shorthand for the active overlay coupon's tone config
  const tc: ToneConfig | null = actionCoupon
    ? TONE_CONFIG[actionCoupon.tone]
    : null;

  // ── Render ─────────────────────────────────────────────────────────────
  return (
    <>
      {/* ── PANEL ── */}
      <div className={`wp-shell ${isDark ? "dark" : "light"}`}>
      <div className="wp-root">
        {/* HERO */}
        <div className="wp-hero">
          <div className="wp-hero-left">
            <div className="wp-hero-avatar">{currentUser.name.charAt(0)}</div>
            <div>
              <p className="wp-hero-name">{currentUser.name}</p>
              <p className="wp-hero-phone">{currentUser.phoneNumber}</p>
            </div>
          </div>

          <div className="wp-hero-stats">
            <div className="wp-stat">
              <p className="wp-stat-label">Token Balance</p>
              <p className="wp-stat-value">
                {displayBalance.toLocaleString()}{" "}
                <span className="wp-stat-unit">TKN</span>
              </p>
              <p className="wp-stat-sub">
                {formatLkr(tokenToLkr(currentUser.tokenBalance))}
              </p>
            </div>
            <div className="wp-stat-div" aria-hidden="true" />
            <div className="wp-stat">
              <p className="wp-stat-label">Active Coupons</p>
              <p className="wp-stat-value">
                {activeCoupons.length}{" "}
                <span className="wp-stat-unit">of {coupons.length}</span>
              </p>
              <p className="wp-stat-sub">
                {formatLkr(activeCoupons.reduce((s, c) => s + c.lkr, 0))} value
              </p>
            </div>
            <div className="wp-stat-div" aria-hidden="true" />
            <div className="wp-stat">
              <p className="wp-stat-label">Packages</p>
              <p className="wp-stat-value">
                4 <span className="wp-stat-unit">available</span>
              </p>
              <p className="wp-stat-sub">From LKR 1,000</p>
            </div>
            <button
              className="wp-hero-buy"
              type="button"
              onClick={() => {
                onCloseAction?.();
                if (typeof window !== "undefined")
                  window.dispatchEvent(
                    new CustomEvent("wallet-open-landing-coupons"),
                  );
              }}
            >
              ＋ Buy Tokens
            </button>
          </div>
        </div>

        {/* TABS */}
        <div className="wp-tabbar-wrap">
          <div className="wp-tabs" role="tablist">
            {(["coupons", "history"] as WalletTab[]).map((tab) => (
              <button
                key={tab}
                role="tab"
                aria-selected={activeTab === tab}
                aria-controls={`wp-panel-${tab}`}
                className={`wp-tab${activeTab === tab ? " active" : ""}`}
                type="button"
                onClick={() => setActiveTab(tab)}
              >
                {tab === "coupons" ? (
                  <>
                    <TicketIcon size={14} /> My Coupons
                  </>
                ) : (
                  <>
                    <HistoryIcon size={14} /> History
                  </>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* BODY */}
        <div className="wp-body">
          {/* ── COUPONS TAB ── */}
          {activeTab === "coupons" && (
            <div id="wp-panel-coupons" role="tabpanel" className="wp-fade">
              {/* Active coupons */}
              <div className="wp-section">
                <div className="wp-sec-head">
                  <span className="wp-sec-title">Active Coupons</span>
                  <span className="wp-badge green">
                    {activeCoupons.length} available
                  </span>
                </div>

                {activeCoupons.length === 0 ? (
                  <div className="wp-empty">
                    <TicketIcon size={26} />
                    <p>No active coupons.</p>
                    <button
                      className="wp-buy-link"
                      type="button"
                      onClick={() => {
                        onCloseAction?.();
                        if (typeof window !== "undefined")
                          window.dispatchEvent(
                            new CustomEvent("wallet-open-landing-coupons"),
                          );
                      }}
                    >
                      Buy coupons →
                    </button>
                  </div>
                ) : (
                  <div className="wp-grid">
                    {activeCoupons.map((c) => {
                      const t = TONE_CONFIG[c.tone];
                      return (
                        <div
                          key={c.id}
                          className="wp-card"
                          style={
                            {
                              "--tc-grad": isDark ? t.gradientDark : t.gradient,
                              "--tc-badge": isDark ? t.badgeDark : t.badge,
                              "--tc-glow": isDark ? t.glowDark : t.glow,
                            } as CSSProperties & CSSVars
                          }
                        >
                          <div className="wp-card-top">
                            <div className="wp-card-tier-row">
                              <span
                                className="wp-card-tier"
                                style={{
                                  color: isDark ? t.badgeDark : t.badge,
                                }}
                              >
                                {t.label}
                              </span>
                              <span className="wp-card-active-dot" />
                            </div>
                            <p className="wp-card-name">{c.packageName}</p>
                            <p className="wp-card-code">{c.code}</p>
                          </div>
                          <div className="wp-card-div" />
                          <div className="wp-card-bot">
                            <div>
                              <p
                                className="wp-card-tokens"
                                style={{
                                  color: isDark ? t.badgeDark : t.badge,
                                }}
                              >
                                {c.tokens.toLocaleString()}{" "}
                                <span className="wp-card-tkn-unit">TKN</span>
                              </p>
                              <p className="wp-card-lkr">{formatLkr(c.lkr)}</p>
                            </div>
                            <div className="wp-card-btns">
                              <button
                                className="wp-cb redeem"
                                type="button"
                                onClick={() => openAction(c, "redeem")}
                              >
                                <TagIcon size={11} /> Use
                              </button>
                              <button
                                className="wp-cb gift"
                                type="button"
                                onClick={() => openAction(c, "gift")}
                              >
                                <GiftIcon size={11} /> Gift
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Used / Gifted */}
              {usedCoupons.length > 0 && (
                <div className="wp-section">
                  <div className="wp-sec-head">
                    <span className="wp-sec-title">Used &amp; Gifted</span>
                    <span className="wp-badge grey">
                      {usedCoupons.length} coupons
                    </span>
                  </div>
                  <div className="wp-used-list">
                    {usedCoupons.map((c) => {
                      const t = TONE_CONFIG[c.tone];
                      const dt = formatDateTime(
                        c.status === "Used"
                          ? c.redeemedAt ?? c.createdAt
                          : c.giftedAt ?? c.createdAt,
                      );
                      return (
                        <div key={c.id} className="wp-used">
                          <span
                            className="wp-used-dot"
                            style={{
                              background: isDark ? t.badgeDark : t.badge,
                            }}
                          />
                          <div className="wp-used-info">
                            <p className="wp-used-name">{c.packageName}</p>
                            <p className="wp-used-code">{c.code}</p>
                          </div>
                          <div className="wp-used-right">
                            <span
                              className={`wp-used-tag ${
                                c.status === "Used" ? "used" : "gifted"
                              }`}
                            >
                              {c.status}
                            </span>
                            <p className="wp-used-date">{dt.date}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ── HISTORY TAB ── */}
          {activeTab === "history" && (
            <div id="wp-panel-history" role="tabpanel" className="wp-fade">
              <div className="wp-section">
                <div className="wp-sec-head">
                  <span className="wp-sec-title">Transaction History</span>
                  <span className="wp-badge grey">
                    {history.length} entries
                  </span>
                </div>
                {history.length === 0 ? (
                  <div className="wp-empty">
                    <HistoryIcon size={26} />
                    <p>No transactions yet.</p>
                  </div>
                ) : (
                  <div className="wp-tx-list">
                    {history.map((tx) => {
                      const dt = formatDateTime(tx.at);
                      const km = KIND_META[tx.kind];
                      const signed =
                        tx.tokenChange > 0
                          ? `+${tx.tokenChange.toLocaleString()}`
                          : tx.tokenChange < 0
                          ? tx.tokenChange.toLocaleString()
                          : null;
                      return (
                        <div key={tx.id} className="wp-tx">
                          <div
                            className="wp-tx-icon"
                            style={{
                              background: km.bg,
                              color: km.color,
                            }}
                          >
                            {km.symbol}
                          </div>
                          <div className="wp-tx-info">
                            <p className="wp-tx-name">{tx.label}</p>
                            <p className="wp-tx-when">
                              {dt.date} · {dt.time}
                            </p>
                          </div>
                          <div className="wp-tx-amt">
                            {signed !== null && (
                              <p
                                className="wp-tx-tok"
                                style={{ color: km.color }}
                              >
                                {signed} TKN
                              </p>
                            )}
                            {tx.lkrAmount != null && (
                              <p className="wp-tx-lkr">
                                {formatLkr(tx.lkrAmount)}
                              </p>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── OVERLAYS (outside .wp-root to avoid stacking-context/overflow trapping) ── */}

      {/* REDEEM MODAL */}
      {couponAction === "redeem" && actionCoupon !== null && tc !== null && (
        <div
          className="wp-overlay"
          role="dialog"
          aria-modal="true"
          aria-label="Confirm Redeem"
        >
          <div className="wp-modal" tabIndex={-1}>
            <div className="wp-modal-preview">
              <div
                className="wp-modal-preview-icon"
                style={{
                  background: isDark ? tc.glowDark : tc.glow,
                  color: isDark ? tc.badgeDark : tc.badge,
                }}
              >
                <TicketIcon size={24} />
              </div>
              <div className="wp-modal-preview-text">
                <p className="wp-modal-preview-name">
                  {actionCoupon.packageName}
                </p>
                <p className="wp-modal-preview-code">{actionCoupon.code}</p>
              </div>
            </div>
            <p className="wp-modal-info">
              Redeeming will instantly credit{" "}
              <strong>{actionCoupon.tokens.toLocaleString()} TKN</strong> (={" "}
              <strong>{formatLkr(actionCoupon.lkr)}</strong>) to your wallet.
              This action cannot be undone.
            </p>
            <div className="wp-modal-actions">
              <button
                className="wp-btn-confirm"
                type="button"
                onClick={() => handleRedeem(actionCoupon)}
              >
                <TagIcon size={13} /> Confirm Use
              </button>
              <button
                className="wp-btn-ghost"
                type="button"
                onClick={closeAction}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* GIFT DRAWER */}
      {couponAction === "gift" && actionCoupon !== null && tc !== null && (
        <div
          className="wp-overlay gift-overlay"
          role="dialog"
          aria-modal="true"
          aria-label="Gift Coupon"
        >
          <div className="wp-drawer">
            <div className="wp-drawer-head">
              <span className="wp-drawer-title">
                <GiftIcon size={14} /> Gift Coupon
              </span>
              <button
                className="wp-drawer-close"
                type="button"
                onClick={closeAction}
                aria-label="Close"
              >
                ✕
              </button>
            </div>

            {/* Mini coupon preview strip */}
            <div
              className="wp-dp"
              style={
                {
                  "--tc-grad": isDark ? tc.gradientDark : tc.gradient,
                  "--tc-badge": isDark ? tc.badgeDark : tc.badge,
                } as CSSProperties & CSSVars
              }
            >
              <div>
                <p
                  className="wp-dp-tier"
                  style={{ color: isDark ? tc.badgeDark : tc.badge }}
                >
                  {tc.label}
                </p>
                <p className="wp-dp-name">{actionCoupon.packageName}</p>
                <p className="wp-dp-code">{actionCoupon.code}</p>
              </div>
              <div className="wp-dp-right">
                <span
                  className="wp-dp-tokens"
                  style={{ color: isDark ? tc.badgeDark : tc.badge }}
                >
                  {actionCoupon.tokens.toLocaleString()}
                </span>
                <span className="wp-dp-unit">TKN</span>
                <span className="wp-dp-lkr">{formatLkr(actionCoupon.lkr)}</span>
              </div>
            </div>

            <div className="wp-drawer-body">
              {giftSuccess ? (
                <div className="wp-success">
                  <CheckCircleIcon size={18} /> Coupon gifted — recipient will
                  be notified.
                </div>
              ) : (
                <>
                  <div className="wp-fg">
                    <label className="wp-label" htmlFor="gift-phone">
                      Recipient phone number
                    </label>
                    <div className="wp-phone-row">
                      {/* FIX: static display instead of misleading single-option <select> */}
                      <div className="wp-country-prefix">🇱🇰 +94</div>
                      <input
                        id="gift-phone"
                        className="wp-input"
                        value={giftPhone}
                        onChange={(e) => setGiftPhone(e.target.value)}
                        placeholder="77 123 4567"
                        autoComplete="tel"
                      />
                    </div>
                    {giftPhone && (
                      <p
                        className={`wp-resolve ${resolvedGift ? "ok" : "bad"}`}
                      >
                        {resolvedGift
                          ? `✓  ${resolvedGift.name}`
                          : nGift === CURRENT_USER_PHONE
                          ? "Can't gift to yourself"
                          : "No user found"}
                      </p>
                    )}
                  </div>

                  <div className="wp-fg">
                    <label className="wp-label" htmlFor="gift-note">
                      Note <span className="wp-label-hint">· optional</span>
                    </label>
                    <input
                      id="gift-note"
                      className="wp-input"
                      value={giftNote}
                      onChange={(e) => setGiftNote(e.target.value)}
                      placeholder="e.g. Happy Birthday!"
                    />
                  </div>

                  {giftError !== null && <p className="wp-err">{giftError}</p>}

                  <div className="wp-drawer-row">
                    <button
                      className="wp-btn-confirm gift"
                      type="button"
                      onClick={handleGift}
                    >
                      <GiftIcon size={13} /> Send Gift
                    </button>
                    <button
                      className="wp-btn-ghost"
                      type="button"
                      onClick={closeAction}
                    >
                      Cancel
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TOAST */}
      {toast !== null && (
        <div
          className={`wp-toast ${toast.kind}`}
          role="status"
          aria-live="polite"
        >
          {toast.kind === "success" && <CheckCircleIcon size={14} />}
          {toast.message}
        </div>
      )}
      </div>

      <style>{`
        .wp-shell {
          --wp-bg: #f6f7fb;
          --wp-hero-bg: linear-gradient(155deg, #ffffff 0%, #f1f5f9 100%);
          --wp-surface: rgba(15,23,42,0.04);
          --wp-surface-2: rgba(15,23,42,0.06);
          --wp-surface-3: rgba(15,23,42,0.09);
          --wp-border: rgba(15,23,42,0.12);
          --wp-border-soft: rgba(15,23,42,0.08);
          --wp-border-strong: rgba(15,23,42,0.2);
          --wp-line: rgba(15,23,42,0.08);
          --wp-text: #0f172a;
          --wp-text-strong: #0b1220;
          --wp-text-muted: #64748b;
          --wp-text-subtle: #94a3b8;
          --wp-text-dim: #475569;
          --wp-tab-bg: #e9edf3;
          --wp-tab-active-bg: #ffffff;
          --wp-empty: #64748b;
          --wp-input-bg: #ffffff;
          --wp-toast-bg: #ffffff;
          --wp-panel-bg: #ffffff;
        }

        .wp-root {
          font-family: inherit;
          background: var(--wp-bg);
          border-radius: 20px;
          border: 1px solid var(--wp-border);
          box-shadow: 0 24px 80px rgba(15,23,42,0.12), inset 0 1px 0 rgba(255,255,255,0.5);
          color: var(--wp-text);
          max-width: 960px;
          width: 100%;
          margin: 0 auto;
          position: relative;
          /* FIX: single overflow-y rule — no conflicting overflow:hidden */
          max-height: calc(100vh - 92px);
          overflow-y: auto;
        }

        .wp-shell.dark {
          --wp-bg: #0d0f12;
          --wp-hero-bg: linear-gradient(155deg, #151a22 0%, #0d0f12 100%);
          --wp-surface: rgba(255,255,255,0.03);
          --wp-surface-2: rgba(255,255,255,0.05);
          --wp-surface-3: rgba(255,255,255,0.1);
          --wp-border: rgba(255,255,255,0.07);
          --wp-border-soft: rgba(255,255,255,0.06);
          --wp-border-strong: rgba(255,255,255,0.15);
          --wp-line: rgba(255,255,255,0.07);
          --wp-text: #e8eaed;
          --wp-text-strong: #f0f2f5;
          --wp-text-muted: #6b7280;
          --wp-text-subtle: #9ca3af;
          --wp-text-dim: #4b5563;
          --wp-tab-bg: #181c24;
          --wp-tab-active-bg: #0d0f12;
          --wp-empty: #374151;
          --wp-input-bg: rgba(255,255,255,0.04);
          --wp-toast-bg: #13171f;
          --wp-panel-bg: #13171f;
        }

        .wp-shell.dark .wp-root {
          box-shadow: 0 24px 80px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.06);
        }

        /* ── HERO ── */
        .wp-hero {
          display: flex; align-items: center; justify-content: space-between;
          gap: 20px; padding: 26px 32px 22px;
          background: var(--wp-hero-bg);
          border-bottom: 1px solid var(--wp-line);
          flex-wrap: wrap;
        }
        .wp-hero-left { display: flex; align-items: center; gap: 14px; flex-shrink: 0; }
        .wp-hero-avatar {
          width: 46px; height: 46px; border-radius: 13px;
          background: linear-gradient(135deg, #d4a853, #a07020);
          color: #fff; font-size: 1.25rem; font-weight: 900;
          display: grid; place-items: center;
          box-shadow: 0 4px 16px rgba(212,168,83,0.35); flex-shrink: 0;
        }
        .wp-hero-name { margin: 0; font-size: 0.95rem; font-weight: 700; color: var(--wp-text-strong); letter-spacing: -0.01em; }
        .wp-hero-phone { margin: 3px 0 0; font-size: 0.7rem; color: var(--wp-text-muted); font-family: monospace; }

        /* FIX: stats row — no wrapping, so dividers always sit between items */
        .wp-hero-stats {
          display: flex; align-items: center;
          background: var(--wp-surface); border: 1px solid var(--wp-border);
          border-radius: 14px; padding: 0 4px;
          flex-wrap: nowrap; overflow-x: auto;
        }
        .wp-stat { padding: 13px 20px; text-align: center; flex-shrink: 0; }
        .wp-stat-label { margin: 0; font-size: 0.6rem; font-weight: 600; letter-spacing: 0.12em; text-transform: uppercase; color: var(--wp-text-muted); }
        .wp-stat-value { margin: 4px 0 0; font-size: 1.45rem; font-weight: 900; color: var(--wp-text-strong); letter-spacing: -0.03em; line-height: 1; }
        .wp-stat-unit { font-size: 0.67rem; font-weight: 500; color: var(--wp-text-subtle); }
        .wp-stat-sub { margin: 4px 0 0; font-size: 0.65rem; color: var(--wp-text-muted); font-family: monospace; }
        /* FIX: dividers are safe because the row no longer wraps */
        .wp-stat-div { width: 1px; height: 42px; background: var(--wp-line); flex-shrink: 0; }

        .wp-hero-buy {
          margin: 8px; padding: 10px 18px; border-radius: 10px;
          background: linear-gradient(135deg, #d4a853, #a07020);
          color: #fff; border: none; font-size: 0.78rem; font-weight: 700;
          cursor: pointer; white-space: nowrap;
          box-shadow: 0 4px 14px rgba(212,168,83,0.3);
          transition: opacity 0.18s, transform 0.15s; flex-shrink: 0;
        }
        .wp-hero-buy:hover { opacity: 0.85; transform: translateY(-1px); }

        /* ── TABS ── */
        .wp-tabbar-wrap { background: var(--wp-bg); padding: 18px 32px 0; }
        .wp-tabs { display: inline-flex; background: var(--wp-tab-bg); border-radius: 16px 16px 0 0; padding: 6px 6px 0; gap: 3px; }
        .wp-tab {
          display: flex; align-items: center; gap: 7px;
          padding: 11px 26px 14px; border: none; background: transparent;
          color: var(--wp-text-dim); font-size: 0.8rem; font-weight: 600;
          cursor: pointer; border-radius: 10px 10px 0 0;
          transition: color 0.18s, background 0.18s;
          white-space: nowrap; letter-spacing: 0.01em; position: relative;
        }
        .wp-tab:hover:not(.active) { color: var(--wp-text-subtle); background: var(--wp-surface-2); }
        .wp-tab.active { background: var(--wp-tab-active-bg); color: #f0c040; }
        /* FIX: notch uses CSS var so it adapts in both light and dark modes */
        .wp-tab.active::before,
        .wp-tab.active::after {
          content: ""; position: absolute; bottom: 0; width: 14px; height: 14px;
        }
        .wp-tab.active::before { left: -14px; box-shadow: 5px 0 0 0 var(--wp-tab-active-bg); border-radius: 0 0 8px 0; }
        .wp-tab.active::after  { right: -14px; box-shadow: -5px 0 0 0 var(--wp-tab-active-bg); border-radius: 0 0 0 8px; }

        /* ── BODY ── */
        .wp-body { background: var(--wp-bg); padding: 24px 32px 32px; min-height: 380px; }
        /* FIX: was 400px — corrected to 40px */
        .wp-fade { animation: fIn 0.22s ease; padding-bottom: 40px; }
        @keyframes fIn { from { opacity: 0; transform: translateY(5px); } to { opacity: 1; transform: translateY(0); } }

        /* ── SECTIONS ── */
        .wp-section { margin-bottom: 28px; }
        .wp-sec-head { display: flex; align-items: center; gap: 10px; margin-bottom: 14px; }
        .wp-sec-title { font-size: 0.67rem; font-weight: 700; letter-spacing: 0.14em; text-transform: uppercase; color: var(--wp-text-muted); }
        .wp-badge { padding: 2px 9px; border-radius: 99px; font-size: 0.62rem; font-weight: 700; }
        .wp-badge.green { background: rgba(52,211,153,0.1); color: #34d399; }
        .wp-badge.grey { background: var(--wp-surface-2); color: var(--wp-text-dim); }
        .wp-empty { display: flex; flex-direction: column; align-items: center; gap: 10px; padding: 44px 0; color: var(--wp-empty); text-align: center; }
        .wp-empty p { margin: 0; font-size: 0.85rem; }
        .wp-buy-link { background: none; border: none; color: #f0c040; font-size: 0.8rem; font-weight: 700; cursor: pointer; padding: 0; }

        /* ── COUPON GRID ── */
        .wp-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(255px, 1fr)); gap: 12px; }
        .wp-card {
          background: var(--tc-grad, linear-gradient(135deg, #1e2530, #111820));
          border: 1px solid var(--wp-border-soft);
          border-radius: 14px; overflow: hidden;
          transition: transform 0.18s, box-shadow 0.18s; position: relative;
        }
        .wp-card::before {
          content: ""; position: absolute; inset: 0; border-radius: 14px;
          box-shadow: inset 0 0 0 1px var(--tc-badge, #a8b8c8);
          opacity: 0.14; pointer-events: none;
        }
        .wp-card:hover { transform: translateY(-2px); box-shadow: 0 10px 36px var(--tc-glow, rgba(168,184,200,0.15)); }
        .wp-card-top { padding: 16px 18px 12px; }
        .wp-card-tier-row { display: flex; align-items: center; justify-content: space-between; margin-bottom: 6px; }
        .wp-card-tier { font-size: 0.62rem; font-weight: 800; letter-spacing: 0.15em; text-transform: uppercase; }
        .wp-card-active-dot { width: 7px; height: 7px; border-radius: 50%; background: #34d399; box-shadow: 0 0 6px rgba(52,211,153,0.6); }
        .wp-card-name { margin: 0 0 4px; font-size: 1rem; font-weight: 700; color: var(--wp-text-strong); letter-spacing: -0.01em; }
        .wp-card-code { margin: 0; font-size: 0.68rem; color: var(--wp-text-dim); font-family: monospace; letter-spacing: 0.1em; }
        .wp-card-div { height: 1px; background: var(--wp-line); margin: 0 18px; }
        .wp-card-bot { padding: 11px 18px 14px; display: flex; align-items: center; justify-content: space-between; gap: 8px; }
        .wp-card-tokens { margin: 0; font-family: monospace; font-size: 1rem; font-weight: 600; line-height: 1; }
        .wp-card-tkn-unit { font-size: 0.65rem; color: var(--wp-text-muted); }
        .wp-card-lkr { margin: 3px 0 0; font-size: 0.65rem; color: var(--wp-text-dim); font-family: monospace; }
        .wp-card-btns { display: flex; gap: 6px; }
        .wp-cb {
          display: flex; align-items: center; gap: 5px;
          padding: 6px 11px; border-radius: 8px;
          font-size: 0.7rem; font-weight: 700; cursor: pointer; border: none;
          transition: opacity 0.15s, transform 0.12s;
        }
        .wp-cb:hover { opacity: 0.82; transform: translateY(-1px); }
        .wp-cb.redeem { background: rgba(240,192,64,0.13); color: #f0c040; border: 1px solid rgba(240,192,64,0.18); }
        .wp-cb.gift   { background: rgba(244,114,182,0.1); color: #f472b6; border: 1px solid rgba(244,114,182,0.18); }

        /* ── USED LIST ── */
        .wp-used-list { display: flex; flex-direction: column; gap: 4px; }
        .wp-used { display: flex; align-items: center; gap: 12px; background: var(--wp-surface); border: 1px solid var(--wp-border-soft); border-radius: 10px; padding: 11px 16px; }
        .wp-used-dot { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; opacity: 0.45; }
        .wp-used-info { flex: 1; min-width: 0; }
        .wp-used-name { margin: 0; font-size: 0.8rem; font-weight: 600; color: var(--wp-text-dim); }
        .wp-used-code { margin: 2px 0 0; font-size: 0.65rem; color: var(--wp-text-dim); font-family: monospace; letter-spacing: 0.08em; }
        .wp-used-right { text-align: right; flex-shrink: 0; }
        .wp-used-tag { padding: 2px 8px; border-radius: 99px; font-size: 0.58rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; }
        .wp-used-tag.used   { background: var(--wp-surface-2); color: var(--wp-text-muted); }
        .wp-used-tag.gifted { background: rgba(244,114,182,0.1); color: #f472b6; }
        .wp-used-date { margin: 3px 0 0; font-size: 0.62rem; color: var(--wp-text-dim); font-family: monospace; }

        /* ── HISTORY ── */
        .wp-tx-list { display: flex; flex-direction: column; gap: 4px; }
        .wp-tx { display: flex; align-items: center; gap: 14px; background: var(--wp-surface); border: 1px solid var(--wp-border-soft); border-radius: 10px; padding: 13px 16px; transition: border-color 0.15s; }
        .wp-tx:hover { border-color: var(--wp-border-strong); }
        .wp-tx-icon { width: 35px; height: 35px; border-radius: 9px; display: grid; place-items: center; font-size: 0.95rem; font-weight: 700; flex-shrink: 0; }
        .wp-tx-info { flex: 1; min-width: 0; }
        .wp-tx-name { margin: 0; font-size: 0.83rem; font-weight: 600; color: var(--wp-text); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .wp-tx-when { margin: 3px 0 0; font-size: 0.65rem; color: var(--wp-text-dim); font-family: monospace; }
        .wp-tx-amt { text-align: right; flex-shrink: 0; }
        .wp-tx-tok { margin: 0; font-size: 0.85rem; font-weight: 700; font-family: monospace; }
        .wp-tx-lkr { margin: 2px 0 0; font-size: 0.65rem; color: var(--wp-text-dim); font-family: monospace; }

        /* ── OVERLAYS ──
           FIX: rendered outside .wp-root as siblings in the React tree.
           position:fixed now works correctly — no overflow or stacking-context trapping. */
        .wp-overlay {
          position: fixed; top: 0; left: 0; right: 0; bottom: 0;
          background: rgba(15,23,42,0.6); backdrop-filter: blur(4px);
          display: flex; align-items: center; justify-content: center;
          /* FIX: unified z-index above toast so overlays always sit on top */
          z-index: 10000;
          animation: fIn 0.2s ease;
        }
        .wp-overlay.gift-overlay { align-items: flex-end; }

        /* ── MODAL ── */
        .wp-modal {
          background: var(--wp-panel-bg); border: 1px solid var(--wp-border);
          border-radius: 20px; padding: 24px; max-width: 420px; width: 90%;
          box-shadow: 0 24px 80px rgba(15,23,42,0.24);
          animation: mIn 0.3s cubic-bezier(0.16,1,0.3,1);
        }
        @keyframes mIn { from { opacity: 0; transform: scale(0.9); } to { opacity: 1; transform: scale(1); } }
        .wp-modal-preview { display: flex; align-items: center; gap: 16px; margin-bottom: 20px; padding: 14px; background: var(--wp-surface); border-radius: 12px; }
        .wp-modal-preview-icon { width: 48px; height: 48px; border-radius: 12px; display: flex; align-items: center; justify-content: center; }
        .wp-modal-preview-text { flex: 1; }
        .wp-modal-preview-name { font-size: 0.875rem; font-weight: 600; color: var(--wp-text); margin: 0; }
        .wp-modal-preview-code { font-size: 0.8rem; color: var(--wp-text-muted); margin: 4px 0 0; font-family: monospace; }
        .wp-modal-info { font-size: 0.9rem; color: var(--wp-text); line-height: 1.5; margin-bottom: 20px; }
        .wp-modal-info strong { color: var(--wp-text-strong); font-weight: 700; }
        .wp-modal-actions { display: flex; gap: 10px; }

        /* ── GIFT DRAWER ── */
        .wp-drawer {
          background: var(--wp-panel-bg); border: 1px solid var(--wp-border);
          border-top-left-radius: 20px; border-top-right-radius: 20px;
          border-bottom-left-radius: 0; border-bottom-right-radius: 0;
          width: 100%; max-width: 960px;
          /* FIX: slides in from bottom */
          animation: drawerUp 0.3s cubic-bezier(0.16,1,0.3,1);
        }
        @keyframes drawerUp { from { transform: translateY(100%); } to { transform: translateY(0); } }
        .wp-drawer-head { display: flex; align-items: center; justify-content: space-between; padding: 13px 18px; border-bottom: 1px solid var(--wp-line); }
        .wp-drawer-title { display: flex; align-items: center; gap: 8px; font-size: 0.82rem; font-weight: 700; color: var(--wp-text); }
        .wp-drawer-close { background: var(--wp-surface-2); border: none; color: var(--wp-text-muted); width: 25px; height: 25px; border-radius: 7px; display: grid; place-items: center; cursor: pointer; font-size: 0.72rem; transition: background 0.15s; }
        .wp-drawer-close:hover { background: var(--wp-surface-3); }
        .wp-dp {
          display: flex; align-items: center; justify-content: space-between;
          padding: 14px 18px;
          background: var(--tc-grad, linear-gradient(135deg, #1e2530, #111820));
          border-bottom: 1px solid var(--wp-line);
        }
        .wp-dp-tier { margin: 0; font-size: 0.58rem; font-weight: 800; letter-spacing: 0.15em; text-transform: uppercase; }
        .wp-dp-name { margin: 4px 0 3px; font-size: 0.92rem; font-weight: 700; color: var(--wp-text-strong); }
        .wp-dp-code { margin: 0; font-size: 0.65rem; color: var(--wp-text-muted); font-family: monospace; letter-spacing: 0.1em; }
        .wp-dp-right { display: flex; flex-direction: column; align-items: flex-end; gap: 2px; }
        .wp-dp-tokens { font-size: 1.7rem; font-weight: 900; line-height: 1; letter-spacing: -0.03em; }
        .wp-dp-unit { font-size: 0.62rem; font-weight: 600; color: var(--wp-text-muted); }
        .wp-dp-lkr { font-size: 0.65rem; color: var(--wp-text-dim); font-family: monospace; }
        .wp-drawer-body { padding: 16px 18px 24px; display: flex; flex-direction: column; gap: 14px; }
        .wp-drawer-row { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }

        /* ── BUTTONS ── */
        .wp-btn-confirm {
          display: inline-flex; align-items: center; gap: 7px;
          background: rgba(240,192,64,0.13); color: #f0c040;
          border: 1px solid rgba(240,192,64,0.22);
          padding: 9px 18px; border-radius: 9px;
          font-size: 0.8rem; font-weight: 700;
          cursor: pointer; transition: all 0.15s;
        }
        .wp-btn-confirm:hover { background: rgba(240,192,64,0.2); }
        .wp-btn-confirm.gift { background: rgba(244,114,182,0.1); color: #f472b6; border-color: rgba(244,114,182,0.22); }
        .wp-btn-confirm.gift:hover { background: rgba(244,114,182,0.18); }
        .wp-btn-ghost {
          background: transparent; border: 1px solid var(--wp-border);
          color: var(--wp-text-dim); padding: 9px 14px; border-radius: 9px;
          font-size: 0.8rem; font-weight: 600; cursor: pointer;
          transition: border-color 0.15s, color 0.15s;
        }
        .wp-btn-ghost:hover { border-color: var(--wp-border-strong); color: var(--wp-text-subtle); }

        /* ── FORM ── */
        .wp-fg { display: flex; flex-direction: column; gap: 6px; }
        .wp-label { font-size: 0.72rem; font-weight: 600; color: var(--wp-text-muted); }
        .wp-label-hint { font-weight: 400; color: var(--wp-text-dim); }
        .wp-phone-row { display: grid; grid-template-columns: 96px 1fr; gap: 8px; }
        /* FIX: static display instead of misleading single-option <select> */
        .wp-country-prefix {
          background: var(--wp-surface-2); border: 1px solid var(--wp-border);
          color: var(--wp-text-dim); border-radius: 9px; padding: 9px 13px;
          font-size: 0.83rem; display: flex; align-items: center;
          white-space: nowrap; user-select: none;
        }
        .wp-input {
          background: var(--wp-input-bg); border: 1px solid var(--wp-border);
          color: var(--wp-text); border-radius: 9px; padding: 9px 13px;
          font-size: 0.83rem; outline: none; width: 100%;
          transition: border-color 0.15s, box-shadow 0.15s;
        }
        .wp-input:focus { border-color: rgba(240,192,64,0.45); box-shadow: 0 0 0 3px rgba(240,192,64,0.07); }
        .wp-resolve { margin: 0; font-size: 0.7rem; font-weight: 600; }
        .wp-resolve.ok  { color: #34d399; }
        .wp-resolve.bad { color: #f87171; }
        .wp-err { margin: 0; font-size: 0.75rem; color: #f87171; font-weight: 600; }
        .wp-success { display: flex; align-items: center; gap: 10px; padding: 12px 14px; border-radius: 9px; background: rgba(52,211,153,0.07); border: 1px solid rgba(52,211,153,0.18); color: #34d399; font-size: 0.8rem; font-weight: 600; animation: fIn 0.25s ease; }

        /* ── TOAST ──
           FIX: z-index 9999 — below overlays (10000) but above everything else */
        .wp-toast {
          position: fixed; bottom: 24px; left: 50%; transform: translateX(-50%);
          display: inline-flex; align-items: center; gap: 8px;
          padding: 10px 18px; border-radius: 9px;
          font-size: 0.78rem; font-weight: 600; z-index: 9999;
          white-space: nowrap; animation: slideUp 0.22s ease;
          box-shadow: 0 8px 32px rgba(0,0,0,0.5);
        }
        .wp-toast.success { background: var(--wp-toast-bg); border: 1px solid rgba(52,211,153,0.28); color: #34d399; }
        .wp-toast.error   { background: var(--wp-toast-bg); border: 1px solid rgba(248,113,113,0.28); color: #f87171; }
        @keyframes slideUp {
          from { opacity: 0; transform: translateX(-50%) translateY(8px); }
          to   { opacity: 1; transform: translateX(-50%) translateY(0); }
        }

        /* ── MOBILE ── */
        @media (max-width: 640px) {
          .wp-hero { padding: 16px; flex-direction: column; align-items: flex-start; gap: 14px; }
          .wp-hero-stats { width: 100%; overflow-x: auto; }
          .wp-stat { padding: 8px 12px; }
          .wp-stat-value { font-size: 1.1rem; }
          .wp-stat-sub { font-size: 0.55rem; }
          .wp-hero-buy { width: 100%; margin: 0; padding: 8px 16px; font-size: 0.75rem; }
          .wp-tabbar-wrap { padding: 12px 16px 0; }
          .wp-tabs { padding: 4px 4px 0; }
          .wp-tab { padding: 9px 20px 12px; font-size: 0.75rem; }
          .wp-body { padding: 16px; }
          .wp-grid { grid-template-columns: 1fr; gap: 10px; }
          .wp-root { max-height: calc(100vh - 80px); }
          .wp-drawer { max-width: 100%; }
        }
      `}</style>
    </>
  );
}
