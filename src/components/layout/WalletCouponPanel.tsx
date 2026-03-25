"use client";

import { COUPON_PACKAGES, type CouponTone } from "@/data/couponPackages";
import { CheckCircle2, Gift, History, Tag, Ticket } from "lucide-react";
import {
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
  type CSSProperties,
} from "react";

type WalletTab = "coupons" | "history";
type CouponAction = "redeem" | "gift" | null;
type Coupon = {
  id: string;
  code: string;
  packageName: string;
  prefix: string;
  tone: CouponTone;
  lkr: number;
  tokens: number;
  status: "Active" | "Used" | "Gifted";
  createdAt: string;
  redeemedAt?: string;
  giftedAt?: string;
  giftedTo?: string;
};
type Tx = {
  id: string;
  label: string;
  kind: "purchase" | "redeem" | "debit" | "credit" | "transfer" | "gift";
  at: string;
  tokenChange: number;
  lkrAmount?: number;
};
type User = { phoneNumber: string; name: string; tokenBalance: number };
type UserAction = { type: "CREDIT_TOKENS"; userPhone: string; amount: number };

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

function formatLkr(v: number) {
  return `LKR ${v.toLocaleString("en-US")}`;
}
function formatDateTime(v: string) {
  const d = new Date(v);
  return {
    date: new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "2-digit",
      year: "numeric",
    }).format(d),
    time: new Intl.DateTimeFormat("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    }).format(d),
  };
}
function tokenToLkr(t: number) {
  return Math.round((t / TOKEN_RATE_TOKENS) * TOKEN_RATE_LKR);
}
function makeId(p: string) {
  return `${p}-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
}
function normalizePhone(value: string) {
  let v = value.trim().replace(/\s+/g, "");
  if (!v) return "";
  if (!v.startsWith("+")) {
    if (v.startsWith("94")) v = `+${v}`;
    else if (v.startsWith("0")) v = `+94${v.slice(1)}`;
    else v = `+94${v}`;
  }
  return v;
}

function usersReducer(state: User[], action: UserAction): User[] {
  const upd = (phone: string, fn: (u: User) => User) =>
    state.map((u) => (u.phoneNumber === phone ? fn(u) : u));
  switch (action.type) {
    case "CREDIT_TOKENS":
      return upd(action.userPhone, (u) => ({
        ...u,
        tokenBalance: u.tokenBalance + action.amount,
      }));
    default:
      return state;
  }
}

const TONE_CONFIG: Record<
  string,
  {
    badge: string;
    glow: string;
    label: string;
    gradient: string;
    badgeDark: string;
    glowDark: string;
    gradientDark: string;
  }
> = {
  bronze: {
    badge: "#cd7f32",
    glow: "rgba(205,127,50,0.25)",
    label: "Bronze",
    gradient: "linear-gradient(135deg, #3d2a10, #1e1407)",
    badgeDark: "#d4a574",
    glowDark: "rgba(212,165,116,0.3)",
    gradientDark: "linear-gradient(135deg, #4a3520, #2a1c10)",
  },
  silver: {
    badge: "#a8b8c8",
    glow: "rgba(168,184,200,0.2)",
    label: "Silver",
    gradient: "linear-gradient(135deg, #1e2530, #111820)",
    badgeDark: "#c0d1e0",
    glowDark: "rgba(192,209,224,0.25)",
    gradientDark: "linear-gradient(135deg, #2a3440, #1a2330)",
  },
  gold: {
    badge: "#f0c040",
    glow: "rgba(240,192,64,0.25)",
    label: "Gold",
    gradient: "linear-gradient(135deg, #3a2c08, #1c1504)",
    badgeDark: "#ffd700",
    glowDark: "rgba(255,215,0,0.3)",
    gradientDark: "linear-gradient(135deg, #4a3c18, #2c2514)",
  },
  diamond: {
    badge: "#60c8f0",
    glow: "rgba(96,200,240,0.25)",
    label: "Diamond",
    gradient: "linear-gradient(135deg, #0a1e30, #040e18)",
    badgeDark: "#87ceeb",
    glowDark: "rgba(135,206,235,0.3)",
    gradientDark: "linear-gradient(135deg, #1a2e40, #0c1e28)",
  },
};

const KIND_META: Record<string, { color: string; bg: string; symbol: string }> =
  {
    purchase: { color: "#a78bfa", bg: "rgba(167,139,250,0.12)", symbol: "↓" },
    redeem: { color: "#34d399", bg: "rgba(52,211,153,0.12)", symbol: "+" },
    debit: { color: "#f87171", bg: "rgba(248,113,113,0.12)", symbol: "−" },
    credit: { color: "#34d399", bg: "rgba(52,211,153,0.12)", symbol: "+" },
    transfer: { color: "#60a5fa", bg: "rgba(96,165,250,0.12)", symbol: "→" },
    gift: { color: "#f472b6", bg: "rgba(244,114,182,0.12)", symbol: "🎁" },
  };

export default function WalletCouponPanel({
  onCloseAction,
}: {
  onCloseAction?: () => void;
}) {
  const [activeTab, setActiveTab] = useState<WalletTab>("coupons");
  const [users, dispatch] = useReducer(usersReducer, INITIAL_USERS);
  const [coupons, setCoupons] = useState<Coupon[]>(PRELOADED_COUPONS);
  const [history, setHistory] = useState<Tx[]>(PRELOADED_HISTORY);

  const [actionCoupon, setActionCoupon] = useState<Coupon | null>(null);
  const [couponAction, setCouponAction] = useState<CouponAction>(null);
  const [giftPhone, setGiftPhone] = useState("");
  const [giftNote, setGiftNote] = useState("");
  const [giftSuccess, setGiftSuccess] = useState(false);
  const [giftError, setGiftError] = useState<string | null>(null);
  const [toast, setToast] = useState<{
    kind: "success" | "error";
    message: string;
  } | null>(null);

  // Theme detection
  const [isDark, setIsDark] = useState(true);
  useEffect(() => {
    const checkTheme = () => {
      setIsDark(document.documentElement.classList.contains("dark"));
    };
    checkTheme();
    const observer = new MutationObserver(checkTheme);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
    return () => observer.disconnect();
  }, []);

  const currentUser = useMemo(
    () => users.find((u) => u.phoneNumber === CURRENT_USER_PHONE) ?? users[0],
    [users],
  );
  const [displayBalance, setDisplayBalance] = useState(
    currentUser.tokenBalance,
  );
  const balRef = useRef(displayBalance);
  useEffect(() => {
    balRef.current = displayBalance;
  }, [displayBalance]);
  useEffect(() => {
    const s = balRef.current,
      e = currentUser.tokenBalance;
    if (s === e) return;
    let t0 = 0;
    const step = (ts: number) => {
      if (!t0) t0 = ts;
      const p = Math.min((ts - t0) / 600, 1);
      setDisplayBalance(
        Math.round(s + (e - s) * (p < 0.5 ? 2 * p * p : -1 + (4 - 2 * p) * p)),
      );
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [currentUser.tokenBalance]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(t);
  }, [toast]);
  useEffect(() => {
    if (!giftSuccess) return;
    const t = setTimeout(() => {
      setGiftSuccess(false);
      setCouponAction(null);
      setActionCoupon(null);
    }, 3000);
    return () => clearTimeout(t);
  }, [giftSuccess]);

  const sortedCoupons = useMemo(
    () =>
      [...coupons].sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      ),
    [coupons],
  );
  const activeCoupons = sortedCoupons.filter((c) => c.status === "Active");
  const usedCoupons = sortedCoupons.filter((c) => c.status !== "Active");
  const packageCount = COUPON_PACKAGES.length;

  const nGift = normalizePhone(giftPhone);
  const resolvedGift = users.find(
    (u) => u.phoneNumber === nGift && u.phoneNumber !== CURRENT_USER_PHONE,
  );

  function addTx(tx: Tx) {
    setHistory((p) => [tx, ...p]);
  }

  function handleRedeem(c: Coupon) {
    if (c.status !== "Active") {
      setToast({ kind: "error", message: "Coupon is not active." });
      return;
    }
    const now = new Date().toISOString();
    setCoupons((p) =>
      p.map((x) =>
        x.id === c.id ? { ...x, status: "Used", redeemedAt: now } : x,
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

  function handleGift() {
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
    setCoupons((p) =>
      p.map((c) =>
        c.id === actionCoupon.id
          ? { ...c, status: "Gifted", giftedAt: now, giftedTo: nGift }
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

  function openAction(c: Coupon, action: CouponAction) {
    setActionCoupon(c);
    setCouponAction(action);
    setGiftPhone("");
    setGiftNote("");
    setGiftError(null);
  }

  return (
    <div className="wp-root">
      {/* ── HERO BAR ── */}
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
          <div className="wp-stat-div" />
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
          <div className="wp-stat-div" />
          <div className="wp-stat">
            <p className="wp-stat-label">Packages</p>
            <p className="wp-stat-value">
              {packageCount} <span className="wp-stat-unit">available</span>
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

      {/* ── TAB BAR ── */}
      <div className="wp-tabbar-wrap">
        <div className="wp-tabs">
          {(["coupons", "history"] as WalletTab[]).map((tab) => (
            <button
              key={tab}
              className={`wp-tab${activeTab === tab ? " active" : ""}`}
              type="button"
              onClick={() => setActiveTab(tab)}
            >
              {tab === "coupons" ? (
                <>
                  <Ticket size={14} /> My Coupons
                </>
              ) : (
                <>
                  <History size={14} /> History
                </>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* ── BODY ── */}
      <div className="wp-body">
        {/* COUPONS TAB */}
        {activeTab === "coupons" && (
          <div className="wp-fade">
            {/* Action drawer */}
            {couponAction && actionCoupon && (
              <div className="wp-drawer">
                <div className="wp-drawer-head">
                  <span className="wp-drawer-title">
                    {couponAction === "redeem" ? (
                      <>
                        <Tag size={14} /> Redeem Coupon
                      </>
                    ) : (
                      <>
                        <Gift size={14} /> Gift Coupon
                      </>
                    )}
                  </span>
                  <button
                    className="wp-drawer-close"
                    type="button"
                    onClick={() => {
                      setCouponAction(null);
                      setActionCoupon(null);
                    }}
                  >
                    ✕
                  </button>
                </div>
                {/* coupon mini preview */}
                <div
                  className="wp-dp"
                  style={
                    {
                      "--tc-grad": isDark
                        ? (TONE_CONFIG[actionCoupon.tone]?.gradientDark ??
                          TONE_CONFIG.silver.gradientDark)
                        : (TONE_CONFIG[actionCoupon.tone]?.gradient ??
                          TONE_CONFIG.silver.gradient),
                      "--tc-badge": isDark
                        ? (TONE_CONFIG[actionCoupon.tone]?.badgeDark ??
                          TONE_CONFIG.silver.badgeDark)
                        : (TONE_CONFIG[actionCoupon.tone]?.badge ??
                          TONE_CONFIG.silver.badge),
                    } as CSSProperties
                  }
                >
                  <div>
                    <p
                      className="wp-dp-tier"
                      style={{
                        color: isDark
                          ? (TONE_CONFIG[actionCoupon.tone]?.badgeDark ??
                            TONE_CONFIG.silver.badgeDark)
                          : (TONE_CONFIG[actionCoupon.tone]?.badge ??
                            TONE_CONFIG.silver.badge),
                      }}
                    >
                      {TONE_CONFIG[actionCoupon.tone]?.label}
                    </p>
                    <p className="wp-dp-name">{actionCoupon.packageName}</p>
                    <p className="wp-dp-code">{actionCoupon.code}</p>
                  </div>
                  <div className="wp-dp-right">
                    <span
                      className="wp-dp-tokens"
                      style={{
                        color: isDark
                          ? (TONE_CONFIG[actionCoupon.tone]?.badgeDark ??
                            TONE_CONFIG.silver.badgeDark)
                          : (TONE_CONFIG[actionCoupon.tone]?.badge ??
                            TONE_CONFIG.silver.badge),
                      }}
                    >
                      {actionCoupon.tokens.toLocaleString()}
                    </span>
                    <span className="wp-dp-unit">TKN</span>
                    <span className="wp-dp-lkr">
                      {formatLkr(actionCoupon.lkr)}
                    </span>
                  </div>
                </div>

                <div className="wp-drawer-body">
                  {couponAction === "redeem" && (
                    <>
                      <p className="wp-drawer-info">
                        Redeeming will instantly credit{" "}
                        <strong>
                          {actionCoupon.tokens.toLocaleString()} TKN
                        </strong>{" "}
                        to your wallet. This action cannot be undone.
                      </p>
                      <div className="wp-drawer-row">
                        <button
                          className="wp-btn-confirm"
                          type="button"
                          onClick={() => handleRedeem(actionCoupon)}
                        >
                          <Tag size={13} /> Confirm Redeem
                        </button>
                        <button
                          className="wp-btn-ghost"
                          type="button"
                          onClick={() => {
                            setCouponAction(null);
                            setActionCoupon(null);
                          }}
                        >
                          Cancel
                        </button>
                      </div>
                    </>
                  )}
                  {couponAction === "gift" &&
                    (giftSuccess ? (
                      <div className="wp-success">
                        <CheckCircle2 size={18} /> Coupon gifted — recipient
                        will be notified.
                      </div>
                    ) : (
                      <>
                        <div className="wp-fg">
                          <label className="wp-label">
                            Recipient phone number
                          </label>
                          <div className="wp-phone-row">
                            <select className="wp-select">
                              <option value="+94">🇱🇰 +94</option>
                            </select>
                            <input
                              className="wp-input"
                              value={giftPhone}
                              onChange={(e) => setGiftPhone(e.target.value)}
                              placeholder="77 123 4567"
                            />
                          </div>
                          {giftPhone && (
                            <p
                              className={`wp-resolve ${
                                resolvedGift ? "ok" : "bad"
                              }`}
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
                          <label className="wp-label">
                            Note{" "}
                            <span className="wp-label-hint">· optional</span>
                          </label>
                          <input
                            className="wp-input"
                            value={giftNote}
                            onChange={(e) => setGiftNote(e.target.value)}
                            placeholder="e.g. Happy Birthday! 🎉"
                          />
                        </div>
                        {giftError && <p className="wp-err">{giftError}</p>}
                        <div className="wp-drawer-row">
                          <button
                            className="wp-btn-confirm gift"
                            type="button"
                            onClick={handleGift}
                          >
                            <Gift size={13} /> Send Gift
                          </button>
                          <button
                            className="wp-btn-ghost"
                            type="button"
                            onClick={() => {
                              setCouponAction(null);
                              setActionCoupon(null);
                            }}
                          >
                            Cancel
                          </button>
                        </div>
                      </>
                    ))}
                </div>
              </div>
            )}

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
                  <Ticket size={26} />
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
                    const tc = TONE_CONFIG[c.tone] ?? TONE_CONFIG.silver;
                    return (
                      <div
                        key={c.id}
                        className="wp-card"
                        style={
                          {
                            "--tc-grad": isDark ? tc.gradientDark : tc.gradient,
                            "--tc-badge": isDark ? tc.badgeDark : tc.badge,
                            "--tc-glow": isDark ? tc.glowDark : tc.glow,
                          } as CSSProperties
                        }
                      >
                        <div className="wp-card-top">
                          <div className="wp-card-tier-row">
                            <span
                              className="wp-card-tier"
                              style={{ color: isDark ? tc.badgeDark : tc.badge }}
                            >
                              {tc.label}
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
                              style={{ color: isDark ? tc.badgeDark : tc.badge }}
                            >
                              {c.tokens.toLocaleString()}{" "}
                              <span
                                style={{
                                  fontSize: "0.65rem",
                                  color: "var(--wp-text-muted)",
                                  fontFamily: "Sora, sans-serif",
                                }}
                              >
                                TKN
                              </span>
                            </p>
                            <p className="wp-card-lkr">{formatLkr(c.lkr)}</p>
                          </div>
                          <div className="wp-card-btns">
                            <button
                              className="wp-cb redeem"
                              type="button"
                              onClick={() => openAction(c, "redeem")}
                            >
                              <Tag size={11} /> Redeem
                            </button>
                            <button
                              className="wp-cb gift"
                              type="button"
                              onClick={() => openAction(c, "gift")}
                            >
                              <Gift size={11} /> Gift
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
                    const tc = TONE_CONFIG[c.tone] ?? TONE_CONFIG.silver;
                    const dt = formatDateTime(
                      c.status === "Used"
                        ? c.redeemedAt ?? c.createdAt
                        : c.giftedAt ?? c.createdAt,
                    );
                    return (
                      <div key={c.id} className="wp-used">
                        <span
                          className="wp-used-dot"
                          style={{ background: isDark ? tc.badgeDark : tc.badge }}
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

        {/* HISTORY TAB */}
        {activeTab === "history" && (
          <div className="wp-fade">
            <div className="wp-section">
              <div className="wp-sec-head">
                <span className="wp-sec-title">Transaction History</span>
                <span className="wp-badge grey">{history.length} entries</span>
              </div>
              {history.length === 0 ? (
                <div className="wp-empty">
                  <History size={26} />
                  <p>No transactions yet.</p>
                </div>
              ) : (
                <div className="wp-tx-list">
                  {history.map((tx) => {
                    const dt = formatDateTime(tx.at);
                    const km = KIND_META[tx.kind] ?? KIND_META.credit;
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
                          style={{ background: km.bg, color: km.color }}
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
                          {signed && (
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

      {/* Toast */}
      {toast && (
        <div className={`wp-toast ${toast.kind}`}>
          {toast.kind === "success" && <CheckCircle2 size={14} />}
          {toast.message}
        </div>
      )}

      <style jsx>{`
        @import url("https://fonts.googleapis.com/css2?family=Sora:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&family=Playfair+Display:ital,wght@0,700;0,900;1,700&display=swap");

        .wp-root {
          --wp-bg: #f6f7fb;
          --wp-hero-bg: linear-gradient(155deg, #ffffff 0%, #f1f5f9 100%);
          --wp-hero-glow: radial-gradient(
            ellipse 55% 90% at 80% -10%,
            rgba(240, 192, 64, 0.18) 0%,
            transparent 65%
          );
          --wp-surface: rgba(15, 23, 42, 0.04);
          --wp-surface-2: rgba(15, 23, 42, 0.06);
          --wp-surface-3: rgba(15, 23, 42, 0.09);
          --wp-border: rgba(15, 23, 42, 0.12);
          --wp-border-soft: rgba(15, 23, 42, 0.08);
          --wp-border-strong: rgba(15, 23, 42, 0.2);
          --wp-line: rgba(15, 23, 42, 0.08);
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
          font-family: "Sora", sans-serif;
          background: var(--wp-bg);
          border-radius: 20px;
          overflow: hidden;
          border: 1px solid var(--wp-border);
          box-shadow: 0 24px 80px rgba(15, 23, 42, 0.12),
            inset 0 1px 0 rgba(255, 255, 255, 0.5);
          color: var(--wp-text);
          max-width: 960px;
          width: 100%;
          margin: 0 auto;
          position: relative;
          max-height: calc(100vh - 92px);
          overflow-y: auto;
        }

        @media (max-width: 640px) {
          .wp-root {
            max-height: calc(100vh - 72px);
          }
        }

        :global(.dark) .wp-root {
          --wp-bg: #0d0f12;
          --wp-hero-bg: linear-gradient(155deg, #151a22 0%, #0d0f12 100%);
          --wp-hero-glow: radial-gradient(
            ellipse 55% 90% at 80% -10%,
            rgba(240, 192, 64, 0.07) 0%,
            transparent 65%
          );
          --wp-surface: rgba(255, 255, 255, 0.03);
          --wp-surface-2: rgba(255, 255, 255, 0.05);
          --wp-surface-3: rgba(255, 255, 255, 0.1);
          --wp-border: rgba(255, 255, 255, 0.07);
          --wp-border-soft: rgba(255, 255, 255, 0.06);
          --wp-border-strong: rgba(255, 255, 255, 0.15);
          --wp-line: rgba(255, 255, 255, 0.07);
          --wp-text: #e8eaed;
          --wp-text-strong: #f0f2f5;
          --wp-text-muted: #6b7280;
          --wp-text-subtle: #9ca3af;
          --wp-text-dim: #4b5563;
          --wp-tab-bg: #181c24;
          --wp-tab-active-bg: #0d0f12;
          --wp-empty: #374151;
          --wp-input-bg: rgba(255, 255, 255, 0.04);
          --wp-toast-bg: #13171f;
          --wp-panel-bg: #13171f;
          box-shadow: 0 24px 80px rgba(0, 0, 0, 0.6),
            inset 0 1px 0 rgba(255, 255, 255, 0.06);
        }

        /* ── HERO ── */
        .wp-hero {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
          padding: 26px 32px 22px;
          background: var(--wp-hero-bg);
          border-bottom: 1px solid var(--wp-line);
          position: relative;
          overflow: hidden;
          flex-wrap: wrap;
        }
        .wp-hero::before {
          content: "";
          position: absolute;
          inset: 0;
          background: var(--wp-hero-glow);
          pointer-events: none;
        }
        .wp-hero-left {
          display: flex;
          align-items: center;
          gap: 14px;
          flex-shrink: 0;
        }
        .wp-hero-avatar {
          width: 46px;
          height: 46px;
          border-radius: 13px;
          background: linear-gradient(135deg, #d4a853, #a07020);
          color: #fff;
          font-family: "Playfair Display", serif;
          font-size: 1.25rem;
          font-weight: 900;
          display: grid;
          place-items: center;
          box-shadow: 0 4px 16px rgba(212, 168, 83, 0.35);
          flex-shrink: 0;
        }
        .wp-hero-name {
          margin: 0;
          font-size: 0.95rem;
          font-weight: 700;
          color: var(--wp-text-strong);
          letter-spacing: -0.01em;
        }
        .wp-hero-phone {
          margin: 3px 0 0;
          font-size: 0.7rem;
          color: var(--wp-text-muted);
          font-family: "JetBrains Mono", monospace;
        }

        .wp-hero-stats {
          display: flex;
          align-items: center;
          gap: 0;
          background: var(--wp-surface);
          border: 1px solid var(--wp-border);
          border-radius: 14px;
          padding: 0 4px;
          flex-wrap: wrap;
        }
        .wp-stat {
          padding: 13px 20px;
          text-align: center;
        }
        .wp-stat-label {
          margin: 0;
          font-size: 0.6rem;
          font-weight: 600;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          color: var(--wp-text-muted);
        }
        .wp-stat-value {
          margin: 4px 0 0;
          font-family: "Playfair Display", serif;
          font-size: 1.45rem;
          font-weight: 900;
          color: var(--wp-text-strong);
          letter-spacing: -0.03em;
          line-height: 1;
        }
        .wp-stat-unit {
          font-family: "Sora", sans-serif;
          font-size: 0.67rem;
          font-weight: 500;
          color: var(--wp-text-subtle);
          letter-spacing: 0;
        }
        .wp-stat-sub {
          margin: 4px 0 0;
          font-size: 0.65rem;
          color: var(--wp-text-muted);
          font-family: "JetBrains Mono", monospace;
        }
        .wp-stat-div {
          width: 1px;
          height: 42px;
          background: var(--wp-line);
          flex-shrink: 0;
        }
        .wp-hero-buy {
          margin: 8px;
          padding: 10px 18px;
          border-radius: 10px;
          background: linear-gradient(135deg, #d4a853, #a07020);
          color: #fff;
          border: none;
          font-family: "Sora", sans-serif;
          font-size: 0.78rem;
          font-weight: 700;
          cursor: pointer;
          white-space: nowrap;
          box-shadow: 0 4px 14px rgba(212, 168, 83, 0.3);
          transition: opacity 0.18s, transform 0.15s;
          flex-shrink: 0;
        }
        .wp-hero-buy:hover {
          opacity: 0.85;
          transform: translateY(-1px);
        }

        /* ── TAB BAR (reference design) ── */
        .wp-tabbar-wrap {
          background: var(--wp-bg);
          padding: 18px 32px 0;
        }
        .wp-tabs {
          display: inline-flex;
          background: var(--wp-tab-bg);
          border-radius: 16px 16px 0 0;
          padding: 6px 6px 0;
          gap: 3px;
        }
        .wp-tab {
          display: flex;
          align-items: center;
          gap: 7px;
          padding: 11px 26px 14px;
          border: none;
          background: transparent;
          color: var(--wp-text-dim);
          font-family: "Sora", sans-serif;
          font-size: 0.8rem;
          font-weight: 600;
          cursor: pointer;
          border-radius: 10px 10px 0 0;
          transition: color 0.18s, background 0.18s;
          white-space: nowrap;
          letter-spacing: 0.01em;
          position: relative;
        }
        .wp-tab:hover:not(.active) {
          color: var(--wp-text-subtle);
          background: var(--wp-surface-2);
        }
        .wp-tab.active {
          background: var(--wp-tab-active-bg);
          color: #f0c040;
          box-shadow: 0 -3px 14px rgba(0, 0, 0, 0.4),
            inset 0 1px 0 rgba(240, 192, 64, 0.12);
        }
        /* Corner notches on active tab */
        .wp-tab.active::before,
        .wp-tab.active::after {
          content: "";
          position: absolute;
          bottom: 0;
          width: 14px;
          height: 14px;
        }
        .wp-tab.active::before {
          left: -14px;
          box-shadow: 5px 0 0 0 var(--wp-tab-active-bg);
          border-radius: 0 0 8px 0;
        }
        .wp-tab.active::after {
          right: -14px;
          box-shadow: -5px 0 0 0 var(--wp-tab-active-bg);
          border-radius: 0 0 0 8px;
        }

        /* ── BODY ── */
        .wp-body {
          background: var(--wp-bg);
          padding: 24px 32px 32px;
          min-height: 380px;
        }
        .wp-fade {
          animation: fIn 0.22s ease;
        }
        @keyframes fIn {
          from {
            opacity: 0;
            transform: translateY(5px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        /* ── SECTIONS ── */
        .wp-section {
          margin-bottom: 28px;
        }
        .wp-sec-head {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 14px;
        }
        .wp-sec-title {
          font-size: 0.67rem;
          font-weight: 700;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          color: var(--wp-text-muted);
        }
        .wp-badge {
          padding: 2px 9px;
          border-radius: 99px;
          font-size: 0.62rem;
          font-weight: 700;
        }
        .wp-badge.green {
          background: rgba(52, 211, 153, 0.1);
          color: #34d399;
        }
        .wp-badge.grey {
          background: var(--wp-surface-2);
          color: var(--wp-text-dim);
        }
        .wp-empty {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 10px;
          padding: 44px 0;
          color: var(--wp-empty);
          text-align: center;
        }
        .wp-empty p {
          margin: 0;
          font-size: 0.85rem;
        }
        .wp-buy-link {
          background: none;
          border: none;
          color: #f0c040;
          font-family: inherit;
          font-size: 0.8rem;
          font-weight: 700;
          cursor: pointer;
          padding: 0;
        }

        /* ── COUPON GRID ── */
        .wp-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(255px, 1fr));
          gap: 12px;
        }
        .wp-card {
          background: var(--tc-grad, linear-gradient(135deg, #1e2530, #111820));
          border: 1px solid var(--wp-border-soft);
          border-radius: 14px;
          overflow: hidden;
          transition: transform 0.18s, box-shadow 0.18s;
          position: relative;
        }
        .wp-card::before {
          content: "";
          position: absolute;
          inset: 0;
          border-radius: 14px;
          box-shadow: inset 0 0 0 1px var(--tc-badge, #a8b8c8);
          opacity: 0.14;
          pointer-events: none;
        }
        .wp-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 10px 36px var(--tc-glow, rgba(168, 184, 200, 0.15));
        }
        .wp-card-top {
          padding: 16px 18px 12px;
        }
        .wp-card-tier-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 6px;
        }
        .wp-card-tier {
          font-size: 0.62rem;
          font-weight: 800;
          letter-spacing: 0.15em;
          text-transform: uppercase;
        }
        .wp-card-active-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #34d399;
          box-shadow: 0 0 6px rgba(52, 211, 153, 0.6);
        }
        .wp-card-name {
          margin: 0 0 4px;
          font-size: 1rem;
          font-weight: 700;
          color: var(--wp-text-strong);
          letter-spacing: -0.01em;
        }
        .wp-card-code {
          margin: 0;
          font-size: 0.68rem;
          color: var(--wp-text-dim);
          font-family: "JetBrains Mono", monospace;
          letter-spacing: 0.1em;
        }
        .wp-card-div {
          height: 1px;
          background: var(--wp-line);
          margin: 0 18px;
        }
        .wp-card-bot {
          padding: 11px 18px 14px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
        }
        .wp-card-tokens {
          margin: 0;
          font-family: "JetBrains Mono", monospace;
          font-size: 1rem;
          font-weight: 600;
          line-height: 1;
        }
        .wp-card-lkr {
          margin: 3px 0 0;
          font-size: 0.65rem;
          color: var(--wp-text-dim);
          font-family: "JetBrains Mono", monospace;
        }
        .wp-card-btns {
          display: flex;
          gap: 6px;
        }
        .wp-cb {
          display: flex;
          align-items: center;
          gap: 5px;
          padding: 6px 11px;
          border-radius: 8px;
          font-family: "Sora", sans-serif;
          font-size: 0.7rem;
          font-weight: 700;
          cursor: pointer;
          border: none;
          transition: opacity 0.15s, transform 0.12s;
        }
        .wp-cb:hover {
          opacity: 0.82;
          transform: translateY(-1px);
        }
        .wp-cb.redeem {
          background: rgba(240, 192, 64, 0.13);
          color: #f0c040;
          border: 1px solid rgba(240, 192, 64, 0.18);
        }
        .wp-cb.gift {
          background: rgba(244, 114, 182, 0.1);
          color: #f472b6;
          border: 1px solid rgba(244, 114, 182, 0.18);
        }

        /* ── USED LIST ── */
        .wp-used-list {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }
        .wp-used {
          display: flex;
          align-items: center;
          gap: 12px;
          background: var(--wp-surface);
          border: 1px solid var(--wp-border-soft);
          border-radius: 10px;
          padding: 11px 16px;
        }
        .wp-used-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          flex-shrink: 0;
          opacity: 0.45;
        }
        .wp-used-info {
          flex: 1;
          min-width: 0;
        }
        .wp-used-name {
          margin: 0;
          font-size: 0.8rem;
          font-weight: 600;
          color: var(--wp-text-dim);
        }
        .wp-used-code {
          margin: 2px 0 0;
          font-size: 0.65rem;
          color: var(--wp-text-dim);
          font-family: "JetBrains Mono", monospace;
          letter-spacing: 0.08em;
        }
        .wp-used-right {
          text-align: right;
          flex-shrink: 0;
        }
        .wp-used-tag {
          padding: 2px 8px;
          border-radius: 99px;
          font-size: 0.58rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.08em;
        }
        .wp-used-tag.used {
          background: var(--wp-surface-2);
          color: var(--wp-text-muted);
        }
        .wp-used-tag.gifted {
          background: rgba(244, 114, 182, 0.1);
          color: #f472b6;
        }
        .wp-used-date {
          margin: 3px 0 0;
          font-size: 0.62rem;
          color: var(--wp-text-dim);
          font-family: "JetBrains Mono", monospace;
        }

        /* ── DRAWER ── */
        .wp-drawer {
          background: var(--wp-panel-bg);
          border: 1px solid var(--wp-border);
          border-radius: 16px;
          margin-bottom: 24px;
          overflow: hidden;
          animation: fIn 0.2s ease;
        }
        .wp-drawer-head {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 13px 18px;
          border-bottom: 1px solid var(--wp-line);
        }
        .wp-drawer-title {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 0.82rem;
          font-weight: 700;
          color: var(--wp-text);
        }
        .wp-drawer-close {
          background: var(--wp-surface-2);
          border: none;
          color: var(--wp-text-muted);
          width: 25px;
          height: 25px;
          border-radius: 7px;
          display: grid;
          place-items: center;
          cursor: pointer;
          font-size: 0.72rem;
          transition: background 0.15s;
        }
        .wp-drawer-close:hover {
          background: var(--wp-surface-3);
        }

        .wp-dp {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 14px 18px;
          background: var(--tc-grad, linear-gradient(135deg, #1e2530, #111820));
          border-bottom: 1px solid var(--wp-line);
        }
        .wp-dp-tier {
          margin: 0;
          font-size: 0.58rem;
          font-weight: 800;
          letter-spacing: 0.15em;
          text-transform: uppercase;
        }
        .wp-dp-name {
          margin: 4px 0 3px;
          font-size: 0.92rem;
          font-weight: 700;
          color: var(--wp-text-strong);
        }
        .wp-dp-code {
          margin: 0;
          font-size: 0.65rem;
          color: var(--wp-text-muted);
          font-family: "JetBrains Mono", monospace;
          letter-spacing: 0.1em;
        }
        .wp-dp-right {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          gap: 2px;
        }
        .wp-dp-tokens {
          font-family: "Playfair Display", serif;
          font-size: 1.7rem;
          font-weight: 900;
          line-height: 1;
          letter-spacing: -0.03em;
        }
        .wp-dp-unit {
          font-size: 0.62rem;
          font-weight: 600;
          color: var(--wp-text-muted);
        }
        .wp-dp-lkr {
          font-size: 0.65rem;
          color: var(--wp-text-dim);
          font-family: "JetBrains Mono", monospace;
        }

        .wp-drawer-body {
          padding: 16px 18px 18px;
          display: flex;
          flex-direction: column;
          gap: 14px;
        }
        .wp-drawer-info {
          margin: 0;
          font-size: 0.8rem;
          color: var(--wp-text-subtle);
          line-height: 1.55;
        }
        .wp-drawer-info strong {
          color: var(--wp-text-strong);
        }
        .wp-drawer-row {
          display: flex;
          align-items: center;
          gap: 10px;
          flex-wrap: wrap;
        }

        .wp-btn-confirm {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          background: rgba(240, 192, 64, 0.13);
          color: #f0c040;
          border: 1px solid rgba(240, 192, 64, 0.22);
          padding: 9px 18px;
          border-radius: 9px;
          font-family: "Sora", sans-serif;
          font-size: 0.8rem;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.15s;
        }
        .wp-btn-confirm:hover {
          background: rgba(240, 192, 64, 0.2);
        }
        .wp-btn-confirm.gift {
          background: rgba(244, 114, 182, 0.1);
          color: #f472b6;
          border-color: rgba(244, 114, 182, 0.22);
        }
        .wp-btn-confirm.gift:hover {
          background: rgba(244, 114, 182, 0.18);
        }
        .wp-btn-ghost {
          background: transparent;
          border: 1px solid var(--wp-border);
          color: var(--wp-text-dim);
          padding: 9px 14px;
          border-radius: 9px;
          font-family: "Sora", sans-serif;
          font-size: 0.8rem;
          font-weight: 600;
          cursor: pointer;
          transition: border-color 0.15s, color 0.15s;
        }
        .wp-btn-ghost:hover {
          border-color: var(--wp-border-strong);
          color: var(--wp-text-subtle);
        }

        /* FORM */
        .wp-fg {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .wp-label {
          font-size: 0.72rem;
          font-weight: 600;
          color: var(--wp-text-muted);
        }
        .wp-label-hint {
          font-weight: 400;
          color: var(--wp-text-dim);
        }
        .wp-phone-row {
          display: grid;
          grid-template-columns: 96px 1fr;
          gap: 8px;
        }
        .wp-select,
        .wp-input {
          background: var(--wp-input-bg);
          border: 1px solid var(--wp-border);
          color: var(--wp-text);
          border-radius: 9px;
          padding: 9px 13px;
          font-family: "Sora", sans-serif;
          font-size: 0.83rem;
          outline: none;
          width: 100%;
          transition: border-color 0.15s, box-shadow 0.15s;
        }
        .wp-select:focus,
        .wp-input:focus {
          border-color: rgba(240, 192, 64, 0.45);
          box-shadow: 0 0 0 3px rgba(240, 192, 64, 0.07);
        }
        .wp-resolve {
          margin: 0;
          font-size: 0.7rem;
          font-weight: 600;
        }
        .wp-resolve.ok {
          color: #34d399;
        }
        .wp-resolve.bad {
          color: #f87171;
        }
        .wp-err {
          margin: 0;
          font-size: 0.75rem;
          color: #f87171;
          font-weight: 600;
        }
        .wp-success {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 12px 14px;
          border-radius: 9px;
          background: rgba(52, 211, 153, 0.07);
          border: 1px solid rgba(52, 211, 153, 0.18);
          color: #34d399;
          font-size: 0.8rem;
          font-weight: 600;
          animation: fIn 0.25s ease;
        }

        /* HISTORY */
        .wp-tx-list {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }
        .wp-tx {
          display: flex;
          align-items: center;
          gap: 14px;
          background: var(--wp-surface);
          border: 1px solid var(--wp-border-soft);
          border-radius: 10px;
          padding: 13px 16px;
          transition: border-color 0.15s;
        }
        .wp-tx:hover {
          border-color: var(--wp-border-strong);
        }
        .wp-tx-icon {
          width: 35px;
          height: 35px;
          border-radius: 9px;
          display: grid;
          place-items: center;
          font-size: 0.95rem;
          font-weight: 700;
          flex-shrink: 0;
        }
        .wp-tx-info {
          flex: 1;
          min-width: 0;
        }
        .wp-tx-name {
          margin: 0;
          font-size: 0.83rem;
          font-weight: 600;
          color: var(--wp-text);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .wp-tx-when {
          margin: 3px 0 0;
          font-size: 0.65rem;
          color: var(--wp-text-dim);
          font-family: "JetBrains Mono", monospace;
        }
        .wp-tx-amt {
          text-align: right;
          flex-shrink: 0;
        }
        .wp-tx-tok {
          margin: 0;
          font-size: 0.85rem;
          font-weight: 700;
          font-family: "JetBrains Mono", monospace;
        }
        .wp-tx-lkr {
          margin: 2px 0 0;
          font-size: 0.65rem;
          color: var(--wp-text-dim);
          font-family: "JetBrains Mono", monospace;
        }

        /* TOAST */
        .wp-toast {
          position: fixed;
          bottom: 24px;
          left: 50%;
          transform: translateX(-50%);
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 10px 18px;
          border-radius: 9px;
          font-size: 0.78rem;
          font-weight: 600;
          z-index: 9999;
          white-space: nowrap;
          animation: slideUp 0.22s ease;
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.5);
          font-family: "Sora", sans-serif;
        }
        .wp-toast.success {
          background: var(--wp-toast-bg);
          border: 1px solid rgba(52, 211, 153, 0.28);
          color: #34d399;
        }
        .wp-toast.error {
          background: var(--wp-toast-bg);
          border: 1px solid rgba(248, 113, 113, 0.28);
          color: #f87171;
        }
        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateX(-50%) translateY(8px);
          }
          to {
            opacity: 1;
            transform: translateX(-50%) translateY(0);
          }
        }

        @media (max-width: 640px) {
          .wp-hero {
            padding: 16px;
            flex-direction: column;
            align-items: flex-start;
            gap: 14px;
          }
          .wp-hero-stats {
            width: 100%;
            flex-wrap: wrap;
            gap: 8px;
          }
          .wp-stat {
            padding: 8px 10px;
            flex: 1;
            min-width: 0;
          }
          .wp-stat-value {
            font-size: 1.1rem;
          }
          .wp-stat-unit {
            font-size: 0.6rem;
          }
          .wp-stat-sub {
            font-size: 0.55rem;
          }
          .wp-hero-buy {
            width: 100%;
            justify-content: center;
            margin: 0;
            padding: 8px 16px;
            font-size: 0.75rem;
          }
          .wp-tabbar-wrap {
            padding: 12px 16px 0;
          }
          .wp-tabs {
            padding: 4px 4px 0;
          }
          .wp-tab {
            padding: 9px 20px 12px;
            font-size: 0.75rem;
          }
          .wp-body {
            padding: 16px;
          }
          .wp-grid {
            grid-template-columns: 1fr;
            gap: 10px;
          }
          .wp-root {
            max-width: none;
            max-height: calc(100vh - 80px);
          }
        }
      `}</style>
    </div>
  );
}
